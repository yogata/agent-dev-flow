// Canonical manifest builder for the accepted package contract.
//
// Two canonical projections per the distribution boundary Design
// "projection の分離" (source / link / release):
//
//   source           — every tracked regular file under the audit
//                      expectation prefixes below, i.e. the area-table
//                      original areas (配布依存境界 Design「配布テキスト成果物
//                      の対象モデル」節: 共通 command、共通 skill (agentdev-*)、
//                      共通 tool、guard、OpenCode 接続 plugin、ホスト接続領域
//                      src/senpi・src/codex・src/antigravity)
//                      (including tests, fixtures, README, package.json,
//                      tsconfig, lockfiles, and metadata — none excluded)
//                      PLUS the trusted consumer bootstrap entry
//                      scripts/install.ps1, its runtime dependency modules
//                      under scripts/consumer/, and the distribution version
//                      marker src/common/VERSION (the public entry and its
//                      execution dependency set must be fully represented
//                      in the manifest).
//
//   link             — deterministic placement mapping of source-runtime
//                      onto the area table's placement paths with identical
//                      blob digests.
//
// The release projection is the publicized tag/commit Git tree; the trusted
// gate inspects it directly from the candidate OID. The producer generates
// and manages no distribution archive.
//
// Runtime and bootstrap are internal source subsets (SourceSubset), not
// public projection labels. They exist only so the manifest builder can
// route paths into the correct projection (e.g. bootstrap is in `source`
// but excluded from `link`).
//
// The builder is pure: it does not read git, the filesystem, or the network.
// The launcher feeds it the candidate tree's git entries plus their
// digests.

// ADF-COVERS(implementation): REQ-050-011
// ADF-COVERS(verification): REQ-050-011
// ADF-COVERS(implementation): REQ-052-006, REQ-052-007

import type { ManifestEntry, ManifestSet, Projection, SourceSubset } from "./types.ts";

export interface ManifestEntryInput {
  readonly path: string;
  readonly sha256: string;
  readonly size: number;
}

// ---------------------------------------------------------------------------
// Source path predicates (internal subsets)
//
// AUDIT EXPECTATION INDEPENDENCE (I-004 reservation): the lists below are
// the audit side's INDEPENDENTLY DEFINED distribution expectations. They are
// deliberately NOT derived from the distribution exclusion canon
// (scripts/consumer/distribution-exclusion.ps1) or from any installer
// enumeration, and the canon must never be derived from them. Deriving the
// audit expectation from the same definition that drives actual distribution
// would let a wrongly canonicalized set be rubber-stamped by its own check.
// Three distinct concerns are kept separate:
//   - what the installers actually distribute (the installer entries + canon)
//   - what SHOULD be distributed (this manifest's independent audit lists)
//   - what must be protected against tampering (protected-paths.ts)
// ---------------------------------------------------------------------------

export const RUNTIME_PREFIXES: readonly string[] = [
  "src/common/commands/agentdev/",
  "src/common/skills/agentdev-",
  "src/common/tools/agentdev-",
  "src/common/guards/",
  "src/opencode/plugins/agentdev-",
  "src/senpi/",
  "src/codex/",
  "src/antigravity/",
];

const BOOTSTRAP_PATHS: readonly string[] = [
  "scripts/install.ps1",
  "scripts/consumer/common.ps1",
  // Runtime dependency modules of the checkout consumer entry
  // (the entry's execution dependency set must be fully represented).
  // Independently maintained audit expectation - the shared
  // judgment module and the distribution exclusion canon.
  "scripts/consumer/install-sync-common.ps1",
  "scripts/consumer/distribution-exclusion.ps1",
  // Distribution version marker the public entry reads at runtime
  // (part of the entry's execution dependency set).
  "src/common/VERSION",
];

export function isRequiredRuntimePath(path: string): boolean {
  return RUNTIME_PREFIXES.some((p) => path.startsWith(p));
}

export function isRequiredBootstrapPath(path: string): boolean {
  return BOOTSTRAP_PATHS.includes(path);
}

export function classifySourceSubset(path: string): SourceSubset | null {
  if (isRequiredRuntimePath(path)) return "runtime";
  if (isRequiredBootstrapPath(path)) return "bootstrap";
  return null;
}

// ---------------------------------------------------------------------------
// SHA-256 validation
// ---------------------------------------------------------------------------

const SHA256_PATTERN = /^[0-9a-f]{64}$/;

function assertValidEntry(entry: ManifestEntryInput, projection: Projection): void {
  if (!SHA256_PATTERN.test(entry.sha256)) {
    throw new ManifestError(
      projection,
      `invalid sha256 for ${entry.path}: ${entry.sha256}`,
    );
  }
  if (!Number.isInteger(entry.size) || entry.size < 0) {
    throw new ManifestError(
      projection,
      `invalid size for ${entry.path}: ${entry.size}`,
    );
  }
}

export class ManifestError extends Error {
  constructor(public readonly projection: Projection, message: string) {
    super(message);
    this.name = "ManifestError";
  }
}

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

function toManifestEntry(input: ManifestEntryInput): ManifestEntry {
  return {
    path: input.path,
    sha256: input.sha256,
    size: input.size,
  };
}

function dedupeAndSort(
  projection: Projection,
  entries: readonly ManifestEntry[],
): readonly ManifestEntry[] {
  const seen = new Set<string>();
  for (const e of entries) {
    if (seen.has(e.path)) {
      throw new ManifestError(projection, `duplicate path: ${e.path}`);
    }
    seen.add(e.path);
  }
  return [...entries].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * Build the canonical `source` projection. Source includes runtime (the
 * area-table original areas) AND bootstrap artifacts (scripts/install.ps1,
 * its runtime dependency scripts, and src/common/VERSION).
 * Both are producer-authored text shipped to the consumer.
 */
export function buildSourceManifest(
  inputs: readonly ManifestEntryInput[],
): ManifestSet {
  const filtered = inputs.filter(
    (i) => isRequiredRuntimePath(i.path) || isRequiredBootstrapPath(i.path),
  );
  if (filtered.length === 0) {
    throw new ManifestError("source", "zero target entries");
  }
  for (const required of BOOTSTRAP_PATHS) {
    if (!filtered.some((f) => f.path === required)) {
      throw new ManifestError("source", `missing required bootstrap path: ${required}`);
    }
  }
  for (const e of filtered) assertValidEntry(e, "source");
  const entries = dedupeAndSort("source", filtered.map(toManifestEntry));
  return { projection: "source", entries };
}

// Canonical runtime sources map to their area-table placement paths by
// dropping the canonical root segment: the audit-side 配置写像 (placement
// mapping) of the current placements — 共通 command to
// .opencode/commands/agentdev/, 共通 tool to .opencode/tools/, OpenCode
// 接続 plugin to .opencode/plugins/, 共通 skill to .agents/skills/, guard
// to .agents/agentdev/common/guards/, and each host connection area to
// .agents/agentdev/<host>/ (配布依存境界 Design「配布テキスト成果物の対象
// モデル」節の配置先)。The mapping below is the audit side's independently
// maintained placement-mapping expectation: it is not derived from any
// installer enumeration and the installers must not derive their
// enumeration from it. Prefix order matters: longer canonical roots first
// so a guards / host path never falls through to a generic prefix.
const RUNTIME_LINK_PREFIXES: ReadonlyArray<readonly [string, string]> = [
  ["src/common/commands/agentdev/", ".opencode/commands/agentdev/"],
  ["src/common/skills/", ".agents/skills/"],
  ["src/common/tools/", ".opencode/tools/"],
  ["src/common/guards/", ".agents/agentdev/common/guards/"],
  ["src/opencode/plugins/", ".opencode/plugins/"],
  ["src/senpi/", ".agents/agentdev/senpi/"],
  ["src/codex/", ".agents/agentdev/codex/"],
  ["src/antigravity/", ".agents/agentdev/antigravity/"],
];

/**
 * Map a source-runtime path to its .opencode/** link path. Throws if the
 * input is not a runtime path (defensive — the caller filters upstream).
 */
export function mapRuntimeToLinkPath(runtimePath: string): string {
  for (const [sourcePrefix, linkPrefix] of RUNTIME_LINK_PREFIXES) {
    if (runtimePath.startsWith(sourcePrefix)) {
      return linkPrefix + runtimePath.substring(sourcePrefix.length);
    }
  }
  throw new ManifestError("link", `not a runtime path: ${runtimePath}`);
}

export function buildLinkManifest(
  runtimeInputs: readonly ManifestEntryInput[],
): ManifestSet {
  if (runtimeInputs.length === 0) {
    throw new ManifestError("link", "zero target entries");
  }
  const mapped: ManifestEntry[] = runtimeInputs.map((i) => {
    assertValidEntry(i, "link");
    return { path: mapRuntimeToLinkPath(i.path), sha256: i.sha256, size: i.size };
  });
  return { projection: "link", entries: dedupeAndSort("link", mapped) };
}

// ---------------------------------------------------------------------------
// Equality / diff — delegated to manifest-diff.ts (split for LOC ceiling)
// ---------------------------------------------------------------------------

export { manifestEntryEquals, diffManifests } from "./manifest-diff.ts";
export type { ManifestDiff } from "./manifest-diff.ts";
