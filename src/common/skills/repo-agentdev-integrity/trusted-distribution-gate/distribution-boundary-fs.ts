// Filesystem helpers for the distribution boundary adapter.
//
// Strict byte-level reading: artifacts are read as raw bytes and classified
// via the lib text/binary classifier so invalid UTF-8 / NUL is reported as
// an adapter failure instead of being silently replaced with U+FFFD by
// Node's `readFileSync(p, "utf-8")` (the false-clean vector PR #2092 closes).
//
// Unknown extension fail-closed: `listTextArtifacts` partitions directory
// entries into text/binary/unknown via `classifyByExtension`. Unknown-ext
// files are surfaced via the `unknownExtensionFiles` out-parameter so the
// orchestrator can emit adapter-failure Detections rather than silently
// skipping or scanning them as text.
//
// Projection semantics (source / link) per the distribution boundary Design
// "projection の分離":
//   - source -> src/common/{commands,skills,tools}/** +
//               src/opencode/plugins/** + src/codex/**, src/antigravity/**
//   - link   -> .opencode/** + .agents/skills/**
// The canonical content lives under src/common/ (host-agnostic canonical
// tree, DEC-049); host-specific plugin/hook sources stay in their host
// connection area (src/opencode/plugins). Both collections enumerate the
// same logical content (consumer install copies the canonical tree and the
// host connection area into .opencode/**); the directory choice reflects
// where the scanner must look for that collection.
// The limited-distribution host connection areas (src/codex, src/antigravity;
// DEC-069) are canonical-tree roots: the source collection enumerates them.
// The link collection additionally enumerates the installed Senpi entry
// projection (.senpi/skills/, the canonical agentdev-* skills) and the
// installed connection copies (.agents/agentdev/common|senpi|codex|
// antigravity), alongside the shared entry projection
// (.agents/skills/agentdev-*, projected from the canonical skills).

import * as path from "path";
import * as fs from "fs";
import {
  classifyByExtension,
  classifyBytes,
  type ByteSource,
  type Projection,
} from "./distribution-boundary.ts";
import type { BoundaryFailure } from "./distribution-boundary-types.ts";

export const PUBLIC_COMMAND_DIR = "src/common/commands/agentdev";
export const PUBLIC_SKILLS_PARENT = "src/common/skills";
export const PUBLIC_TOOLS_PARENT = "src/common/tools";
export const PUBLIC_PLUGINS_PARENT = "src/opencode/plugins";
// Limited-distribution host connection areas (DEC-069): canonical-tree
// roots enumerated by the source/archive projection only.
export const PUBLIC_HOST_CONNECTION_DIRS: readonly string[] = [
  "src/codex",
  "src/antigravity",
];

// ADF-COVERS(implementation): REQ-052-006, REQ-052-007, REQ-029-006, REQ-099-029

export type FailureCategory = BoundaryFailure["category"];

export function dirExists(p: string): boolean {
  try {
    return fs.existsSync(p) && fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Resolve a path to its canonical real path. Returns the input unchanged
 * when realpath fails (deleted/mid-scan race). Traversal dedup stays
 * best-effort and never blocks the scan; exclusion decisions reuse this
 * helper so an unresolvable entry falls back to its placed path (which
 * cannot match a canonical-tree prefix) and is never excluded from the
 * scan — fail-closed.
 */
export function safeRealpath(p: string): string {
  try {
    return fs.realpathSync(p);
  } catch {
    return p;
  }
}

/**
 * Dirent directory test that also treats directory symlinks / junctions as
 * directories (Windows junctions report isSymbolicLink() === true and
 * isDirectory() === false from lstat-based readdirSync entries, so
 * isDirectory() alone silently skips them and the link projection scan
 * misses the projection entirely).
 * A symlink is followed via statSync only to confirm it targets a directory;
 * file symlinks fall through to the regular file branch.
 */
function direntPointsToDirectory(ent: fs.Dirent, full: string): boolean {
  if (ent.isDirectory()) return true;
  if (!ent.isSymbolicLink()) return false;
  try {
    return fs.statSync(full).isDirectory();
  } catch {
    // Broken symlink: treat as traversal failure target-free, skip it.
    return false;
  }
}

export type ReadArtifactResult =
  | { ok: true; text: string }
  | { ok: false; reason: "read-failure" | "invalid-utf8"; detail: string };

/**
 * Read a distribution artifact as raw bytes and classify via strict UTF-8.
 * Returns `invalid-utf8` (covering both NUL and any non-strict-UTF-8 byte
 * sequence) so the orchestrator emits a single adapter-failure Detection
 * rather than scanning replaced-charset text.
 */
export function readArtifactBytes(p: string): ReadArtifactResult {
  let bytes: ByteSource;
  try {
    bytes = fs.readFileSync(p);
  } catch {
    return { ok: false, reason: "read-failure", detail: p };
  }
  const cls = classifyBytes(bytes);
  if (cls.kind === "binary") {
    return { ok: false, reason: "invalid-utf8", detail: cls.reason ?? "binary" };
  }
  // classifyBytes returns text only when bytes are strict-UTF-8 clean.
  return { ok: true, text: cls.text ?? "" };
}

export interface ArtifactListing {
  /** Text-extension files to be scanned. */
  readonly textFiles: readonly string[];
  /** Binary-extension files to be skipped (tracked for stats). */
  readonly binaryFiles: readonly string[];
  /** Unknown-extension files to fail-closed at the orchestrator. */
  readonly unknownFiles: readonly string[];
}

function listArtifactsRec(dirPath: string): ArtifactListing {
  const textFiles: string[] = [];
  const binaryFiles: string[] = [];
  const unknownFiles: string[] = [];
  if (!dirExists(dirPath)) {
    return { textFiles, binaryFiles, unknownFiles };
  }
  // Cycle prevention: track visited real paths so junction / symlink loops
  // (e.g. a symlink pointing back to an ancestor) terminate instead of
  // looping forever.
  const visited = new Set<string>([safeRealpath(dirPath)]);
  const stack: string[] = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined) break;
    let entries: Array<fs.Dirent>;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true }) as Array<fs.Dirent>;
    } catch {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(current, ent.name);
      if (direntPointsToDirectory(ent, full)) {
        if (ent.name === "node_modules") continue;
        // vendor dependency output is git-untracked and regenerated per
        // host; it is not a distribution text artifact.
        if (ent.name === "vendor") continue;
        const real = safeRealpath(full);
        if (visited.has(real)) continue;
        visited.add(real);
        stack.push(full);
      } else if (ent.isFile() || ent.isSymbolicLink()) {
        const cls = classifyByExtension(ent.name);
        const normalized = full.replace(/\\/g, "/");
        if (cls.kind === "text") {
          textFiles.push(normalized);
        } else if (cls.kind === "binary") {
          binaryFiles.push(normalized);
        } else {
          unknownFiles.push(normalized);
        }
      }
    }
  }
  return { textFiles, binaryFiles, unknownFiles };
}

/**
 * Enumerate scan targets for a projection. Returns text/binary/unknown
 * partition so the orchestrator can apply projection-specific semantics
 * (binary skipped, unknown fail-closed).
 */
export function collectTargets(repoRoot: string, projection: Projection): ArtifactListing {
  const isInstalledProjection = projection === "link";
  const commandRel = isInstalledProjection
    ? path.join(".opencode", "commands", "agentdev")
    : PUBLIC_COMMAND_DIR;
  const skillsRel = isInstalledProjection
    ? path.join(".opencode", "skills")
    : PUBLIC_SKILLS_PARENT;

  let merged: ArtifactListing = listArtifactsRec(path.join(repoRoot, commandRel));

  // Host connection areas are absent from trees without them (installed
  // projections, staged release archives); listArtifactsRec then returns an
  // empty listing and those projections are unaffected.
  if (!isInstalledProjection) {
    for (const rel of PUBLIC_HOST_CONNECTION_DIRS) {
      merged = appendListing(
        merged,
        listArtifactsRec(path.join(repoRoot, rel)),
      );
    }
  }

  // agentdev-* and japanese-tech-writing both ship in archive; others ignored.
  const shippableSkills = (name: string): boolean =>
    name.startsWith("agentdev-") || name === "japanese-tech-writing";
  // Custom Tools and Plugins/Hooks ship under agentdev-* distribution names
  // (REQ-052); other entries under these parents are repo-local and ignored.
  const shippableDistribution = (name: string): boolean => name.startsWith("agentdev-");

  // Shared entry projection (Codex / Antigravity entry root, DEC-069):
  // installed projections only. The installer places agentdev-* skills at
  // .agents/skills/ (junctions at checkout install, real copies at archive
  // install); the shippable filter matches the skills parents above so the
  // entry projection is scanned with the same semantics.
  const scanParents: Array<[string, (name: string) => boolean]> = [
    [skillsRel, shippableSkills],
    [isInstalledProjection ? path.join(".opencode", "tools") : PUBLIC_TOOLS_PARENT, shippableDistribution],
    [isInstalledProjection ? path.join(".opencode", "plugins") : PUBLIC_PLUGINS_PARENT, shippableDistribution],
  ];
  if (isInstalledProjection) {
    scanParents.push([path.join(".agents", "skills"), shippableSkills]);
    // Senpi entry projection (.senpi/skills/): the canonical agentdev-*
    // skills (junctions at checkout install, real copies at archive
    // install), so the shippable skills filter applies.
    scanParents.push([path.join(".senpi", "skills"), shippableSkills]);
    // Installed connection copies (.agents/agentdev/<area>): the archive
    // edition places real-file copies of src/common, src/senpi, src/codex
    // and src/antigravity under these fixed area names.
    scanParents.push([
      path.join(".agents", "agentdev"),
      (name: string) => name === "senpi" || name === "codex" || name === "antigravity",
    ]);
    // The `common` copy mirrors the canonical tree, so it is enumerated by
    // the source distribution collection rather than as a whole area.
    scanParents.push(
      [path.join(".agents", "agentdev", "common", "commands"), (name: string) => name === "agentdev"],
      [path.join(".agents", "agentdev", "common", "skills"), shippableSkills],
      [path.join(".agents", "agentdev", "common", "tools"), shippableDistribution],
    );
  }
  for (const [rel, accept] of scanParents) {
    const parent = path.join(repoRoot, rel);
    if (!dirExists(parent)) continue;
    let entries: Array<fs.Dirent>;
    try {
      entries = fs.readdirSync(parent, { withFileTypes: true }) as Array<fs.Dirent>;
    } catch {
      continue;
    }
    for (const ent of entries) {
      const full = path.join(parent, ent.name);
      // Junction / symlink skill entries count as directories (link
      // projection traversal).
      if (!direntPointsToDirectory(ent, full)) continue;
      if (!accept(ent.name)) continue;
      merged = appendListing(
        merged,
        listArtifactsRec(full),
      );
    }
  }
  return merged;
}

function appendListing(into: ArtifactListing, from: ArtifactListing): ArtifactListing {
  return {
    textFiles: [...into.textFiles, ...from.textFiles],
    binaryFiles: [...into.binaryFiles, ...from.binaryFiles],
    unknownFiles: [...into.unknownFiles, ...from.unknownFiles],
  };
}

export function normalizeFileForBaseline(file: string, repoRoot: string): string {
  const norm = file.replace(/\\/g, "/");
  const root = repoRoot.replace(/\\/g, "/");
  if (norm.startsWith(root + "/")) {
    return norm.slice(root.length + 1);
  }
  return norm;
}
