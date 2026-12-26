// Filesystem helpers for the distribution boundary adapter.
//
// Strict byte-level reading: artifacts are read as raw bytes and classified
// via the lib text/binary classifier so invalid UTF-8 / NUL is reported as
// an adapter failure instead of being silently replaced with U+FFFD by
// Node's `readFileSync(p, "utf-8")` (the false-clean vector PR #2092 closes).
//
// Unknown extension fail-closed: `listTextArtifacts` partitions directory
// entries into text/binary/unknown via `classifyByExtension`. Unknown-ext
// files are surfaced via the `unknownFiles` bucket so the orchestrator can
// emit adapter-failure Detections rather than silently skipping or scanning
// them as text.
//
// Enumeration semantics (source / link) per the distribution boundary Design
// 「配布テキスト成果物の対象モデル」領域表 and 「候補抽出から決定までの
// パイプライン」走査契約:
//
//   source — canonical original areas of the area table:
//     src/common/commands/agentdev/, src/common/skills/agentdev-*/,
//     src/common/tools/agentdev-*/, src/common/guards/,
//     src/opencode/plugins/agentdev-*/, src/senpi/, src/codex/,
//     src/antigravity/, plus the public entry files (scripts/install.ps1,
//     its runtime dependency scripts under scripts/consumer/, and
//     src/common/VERSION).
//   link   — the placed copies of the area table, in the self-hosting
//     repository only: .opencode/commands/agentdev/,
//     .agents/skills/agentdev-*/, .opencode/tools/agentdev-*/,
//     .opencode/plugins/agentdev-*/, and under .agents/agentdev/common/
//     the commands/agentdev, skills/agentdev-*/, tools/agentdev-*/ and
//     guards placements, plus the host connection placements
//     .agents/agentdev/{senpi,codex,antigravity}/. Placements whose
//     junction is absent are skipped silently: the checker does not know
//     the host selection and the link profile claims no placement
//     completeness.
//
// Every original area excludes tests/ arrangements from the boundary scan
// target (see boundary-scan-scope). The exclusion decision runs on
// canonical-tree paths; for placed entries it resolves each file to its
// canonical real path first.
//
// Adapter-failure records produced while enumerating (placement junctions
// resolving outside the original areas, junctions whose target is missing
// or unreadable, directories that cannot be listed) travel back to the
// orchestrator via enumerationFailures so the scan can never silently drop
// them (Design「最終 gate の契約」節).

import * as path from "path";
import * as fs from "fs";
import {
  classifyByExtension,
  classifyBytes,
  type ByteSource,
  type Projection,
} from "./distribution-boundary.ts";
import type { BoundaryFailure } from "./distribution-boundary-types.ts";
import {
  resolvesIntoOriginalArea,
  toRepoRelativePath,
} from "./boundary-scan-scope.ts";

export const PUBLIC_COMMAND_DIR = "src/common/commands/agentdev";
export const PUBLIC_SKILLS_PARENT = "src/common/skills";
export const PUBLIC_TOOLS_PARENT = "src/common/tools";
export const PUBLIC_PLUGINS_PARENT = "src/opencode/plugins";
export const PUBLIC_GUARDS_DIR = "src/common/guards";
// Host connection original areas of the area table: enumerated by the
// source projection only.
export const PUBLIC_HOST_CONNECTION_DIRS: readonly string[] = [
  "src/senpi",
  "src/codex",
  "src/antigravity",
];
// Public entry (bootstrap) files of the area table's 公開入口 row: the
// install entry, its runtime dependency modules, and the distribution
// version marker the entry reads at runtime.
export const PUBLIC_ENTRY_FILES: readonly string[] = [
  "scripts/install.ps1",
  "scripts/consumer/common.ps1",
  "scripts/consumer/install-sync-common.ps1",
  "scripts/consumer/distribution-exclusion.ps1",
  "src/common/VERSION",
];

// Area-table row identifiers used by the source projection's
// missing-original-area adapter-failure records.
const SOURCE_AREA_IDS: readonly string[] = [
  "bootstrap",
  "commands",
  "skills",
  "tools",
  "guards",
  "plugins",
  "senpi",
  "codex",
  "antigravity",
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
 * Resolve a path to its canonical real path. Returns null when realpath
 * fails (missing target / unreadable), so callers can distinguish a broken
 * junction from an unresolvable one instead of guessing from the input.
 */
export function strictRealpath(p: string): string | null {
  try {
    return fs.realpathSync(p);
  } catch {
    return null;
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
  return strictRealpath(p) ?? p;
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
  /**
   * adapter-failure records produced while enumerating (placement
   * junctions out of area / broken, directories that cannot be listed).
   * The orchestrator merges them into its failures so an enumeration
   * condition that invalidates the scan is never silently dropped.
   */
  readonly enumerationFailures: readonly BoundaryFailure[];
  /**
   * Per-area-table-row file counts for the source projection (text +
   * binary + unknown). The orchestrator derives the missing-original-area
   * records from these. Link enumeration yields an empty record
   * (missing-original-area is source-only).
   */
  readonly areaFileCounts: Readonly<Record<string, number>>;
}

interface ListingAccumulator {
  textFiles: string[];
  binaryFiles: string[];
  unknownFiles: string[];
  failures: BoundaryFailure[];
  areaCounts: Map<string, number>;
}

function newAccumulator(): ListingAccumulator {
  return { textFiles: [], binaryFiles: [], unknownFiles: [], failures: [], areaCounts: new Map() };
}

function bumpArea(acc: ListingAccumulator, area: string, n: number): void {
  acc.areaCounts.set(area, (acc.areaCounts.get(area) ?? 0) + n);
}

function mergeAccumulator(into: ListingAccumulator, from: ListingAccumulator, area: string | null): void {
  into.textFiles.push(...from.textFiles);
  into.binaryFiles.push(...from.binaryFiles);
  into.unknownFiles.push(...from.unknownFiles);
  into.failures.push(...from.failures);
  if (area !== null) bumpArea(into, area, from.textFiles.length + from.binaryFiles.length + from.unknownFiles.length);
}

function toListing(acc: ListingAccumulator): ArtifactListing {
  const counts: Record<string, number> = {};
  for (const id of SOURCE_AREA_IDS) counts[id] = acc.areaCounts.get(id) ?? 0;
  return {
    textFiles: acc.textFiles,
    binaryFiles: acc.binaryFiles,
    unknownFiles: acc.unknownFiles,
    enumerationFailures: acc.failures,
    areaFileCounts: counts,
  };
}

/**
 * Recursively list the artifacts of one directory. Directory entries that
 * cannot be listed are recorded as unreadable-directory adapter-failures
 * (never silently skipped). Cycle prevention tracks visited real paths so
 * junction / symlink loops terminate.
 */
function listArtifactsRec(dirPath: string, failures: BoundaryFailure[]): ListingAccumulator {
  const acc = newAccumulator();
  if (!dirExists(dirPath)) {
    return acc;
  }
  const visited = new Set<string>([safeRealpath(dirPath)]);
  const stack: string[] = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === undefined) break;
    let entries: Array<fs.Dirent>;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true }) as Array<fs.Dirent>;
    } catch {
      failures.push({
        category: "adapter-failure",
        file: current.replace(/\\/g, "/"),
        line: 0,
        snippet: "directory cannot be listed during the boundary scan",
        matched: `unreadable-directory:${current.replace(/\\/g, "/")}`,
      });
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
          acc.textFiles.push(normalized);
        } else if (cls.kind === "binary") {
          acc.binaryFiles.push(normalized);
        } else {
          acc.unknownFiles.push(normalized);
        }
      }
    }
  }
  return acc;
}

/** Classification buckets for one enumerated file. */
function accumulateFile(acc: ListingAccumulator, full: string): void {
  const cls = classifyByExtension(path.basename(full));
  const normalized = full.replace(/\\/g, "/");
  if (cls.kind === "text") {
    acc.textFiles.push(normalized);
  } else if (cls.kind === "binary") {
    acc.binaryFiles.push(normalized);
  } else {
    acc.unknownFiles.push(normalized);
  }
}

// ---------------------------------------------------------------------------
// source projection: canonical original areas of the area table
// ---------------------------------------------------------------------------

function collectSourceTargets(repoRoot: string): ArtifactListing {
  const acc = newAccumulator();

  // 公開入口 row: the entry files are enumerated individually.
  for (const rel of PUBLIC_ENTRY_FILES) {
    const full = path.join(repoRoot, rel);
    try {
      if (!fs.statSync(full).isFile()) continue;
    } catch {
      continue;
    }
    const bucket = newAccumulator();
    accumulateFile(bucket, full);
    mergeAccumulator(acc, bucket, "bootstrap");
  }

  // Area rows enumerated as whole directories.
  const wholeAreaDirs: Array<[rel: string, area: string]> = [
    [PUBLIC_COMMAND_DIR, "commands"],
    [PUBLIC_GUARDS_DIR, "guards"],
    ...PUBLIC_HOST_CONNECTION_DIRS.map((rel) => [rel, rel.split("/")[1]!] as [string, string]),
  ];
  for (const [rel, area] of wholeAreaDirs) {
    mergeAccumulator(acc, listArtifactsRec(path.join(repoRoot, rel), acc.failures), area);
  }

  // Area rows enumerated per accepted entry under a parent directory.
  const entryAreaParents: Array<[rel: string, area: string, accept: (name: string) => boolean]> = [
    [PUBLIC_SKILLS_PARENT, "skills", (name) => name.startsWith("agentdev-")],
    [PUBLIC_TOOLS_PARENT, "tools", (name) => name.startsWith("agentdev-")],
    [PUBLIC_PLUGINS_PARENT, "plugins", (name) => name.startsWith("agentdev-")],
  ];
  for (const [rel, area, accept] of entryAreaParents) {
    collectAcceptedEntries(repoRoot, rel, accept, acc, area);
  }

  return toListing(acc);
}

/**
 * Enumerate the accepted child directories of one parent as part of an area
 * row. Only distribution-named entries count toward the row; other entries
 * under the parent are repo-local and ignored.
 */
function collectAcceptedEntries(
  repoRoot: string,
  parentRel: string,
  accept: (name: string) => boolean,
  acc: ListingAccumulator,
  area: string,
): void {
  const parent = path.join(repoRoot, parentRel);
  if (!dirExists(parent)) return;
  let entries: Array<fs.Dirent>;
  try {
    entries = fs.readdirSync(parent, { withFileTypes: true }) as Array<fs.Dirent>;
  } catch {
    acc.failures.push({
      category: "adapter-failure",
      file: parent.replace(/\\/g, "/"),
      line: 0,
      snippet: "directory cannot be listed during the boundary scan",
      matched: `unreadable-directory:${parent.replace(/\\/g, "/")}`,
    });
    return;
  }
  for (const ent of entries) {
    if (!accept(ent.name)) continue;
    const full = path.join(parent, ent.name);
    if (!direntPointsToDirectory(ent, full)) continue;
    mergeAccumulator(acc, listArtifactsRec(full, acc.failures), area);
  }
}

// ---------------------------------------------------------------------------
// link projection: placed copies of the area table (self-hosting root only)
// ---------------------------------------------------------------------------

/**
 * Whole-directory placements of the link enumeration. Placement paths are
 * repo-relative with forward slashes; each is judged as one placement
 * (Design: the out-of-area judgment unit is the resolved real path of each
 * placed placement, and the whole-tree connection .agents/agentdev/common/
 * is judged through its enumerated child placements only).
 */
const LINK_WHOLE_DIR_PLACEMENTS: readonly string[] = [
  ".opencode/commands/agentdev",
  ".agents/agentdev/common/commands/agentdev",
  ".agents/agentdev/common/guards",
  ".agents/agentdev/senpi",
  ".agents/agentdev/codex",
  ".agents/agentdev/antigravity",
];

/** Parent directories whose accepted child entries are individual placements. */
const LINK_ENTRY_PARENT_PLACEMENTS: ReadonlyArray<readonly [string, (name: string) => boolean]> = [
  [".agents/skills", (name) => name.startsWith("agentdev-")],
  [".opencode/tools", (name) => name.startsWith("agentdev-")],
  [".opencode/plugins", (name) => name.startsWith("agentdev-")],
  [".agents/agentdev/common/skills", (name) => name.startsWith("agentdev-")],
  [".agents/agentdev/common/tools", (name) => name.startsWith("agentdev-")],
];

function collectLinkTargets(repoRoot: string): ArtifactListing {
  const acc = newAccumulator();
  const rootReal = strictRealpath(repoRoot) ?? path.resolve(repoRoot);

  const judgeAndScan = (placementAbs: string, placementRel: string): void => {
    const real = strictRealpath(placementAbs);
    if (real === null) {
      acc.failures.push({
        category: "adapter-failure",
        file: placementAbs.replace(/\\/g, "/"),
        line: 0,
        snippet: "placement junction target is missing or cannot be resolved",
        matched: `broken-junction:${placementRel}`,
      });
      return;
    }
    if (!resolvesIntoOriginalArea(real, rootReal)) {
      acc.failures.push({
        category: "adapter-failure",
        file: placementAbs.replace(/\\/g, "/"),
        line: 0,
        snippet: "placement junction resolves outside the original areas of the area table",
        matched: `out-of-area-junction:${placementRel}`,
      });
      return;
    }
    mergeAccumulator(acc, listArtifactsRec(placementAbs, acc.failures), null);
  };

  for (const rel of LINK_WHOLE_DIR_PLACEMENTS) {
    const abs = path.join(repoRoot, ...rel.split("/"));
    if (!dirExists(abs)) continue;
    judgeAndScan(abs, rel);
  }

  for (const [parentRel, accept] of LINK_ENTRY_PARENT_PLACEMENTS) {
    const parent = path.join(repoRoot, ...parentRel.split("/"));
    if (!dirExists(parent)) continue;
    let entries: Array<fs.Dirent>;
    try {
      entries = fs.readdirSync(parent, { withFileTypes: true }) as Array<fs.Dirent>;
    } catch {
      acc.failures.push({
        category: "adapter-failure",
        file: parent.replace(/\\/g, "/"),
        line: 0,
        snippet: "directory cannot be listed during the boundary scan",
        matched: `unreadable-directory:${parent.replace(/\\/g, "/")}`,
      });
      continue;
    }
    for (const ent of entries) {
      if (!accept(ent.name)) continue;
      const full = path.join(parent, ent.name);
      const placementRel = `${parentRel}/${ent.name}`;
      if (ent.isDirectory()) {
        judgeAndScan(full, placementRel);
        continue;
      }
      if (!ent.isSymbolicLink()) continue;
      // Junction / symlink placement: the judgment unit is the placement's
      // resolved real path. A target that is missing or not a directory
      // makes the placement broken (走査せず) — never silently skipped.
      let targetIsDir = false;
      try {
        targetIsDir = fs.statSync(full).isDirectory();
      } catch {
        targetIsDir = false;
      }
      if (!targetIsDir) {
        acc.failures.push({
          category: "adapter-failure",
          file: full.replace(/\\/g, "/"),
          line: 0,
          snippet: "placement junction target is missing or cannot be resolved",
          matched: `broken-junction:${placementRel}`,
        });
        continue;
      }
      judgeAndScan(full, placementRel);
    }
  }

  return toListing(acc);
}

// ---------------------------------------------------------------------------
// public entry point
// ---------------------------------------------------------------------------

/**
 * Enumerate scan targets for a projection. Returns the text/binary/unknown
 * partition plus the enumeration adapter-failure records and the source
 * area-row file counts, so the orchestrator can apply projection-specific
 * semantics (binary skipped, unknown fail-closed, missing rows reported,
 * enumeration conditions surfaced).
 */
export function collectTargets(repoRoot: string, projection: Projection): ArtifactListing {
  if (projection === "link") {
    return collectLinkTargets(repoRoot);
  }
  return collectSourceTargets(repoRoot);
}

export function normalizeFileForBaseline(file: string, repoRoot: string): string {
  return toRepoRelativePath(file, repoRoot);
}
