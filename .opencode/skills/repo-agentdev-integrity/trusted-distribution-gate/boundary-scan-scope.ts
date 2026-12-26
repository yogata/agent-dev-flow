// Boundary scan-target scope and path comparison primitives.
//
// Mirrors the exclusion rule owned by the distribution boundary Design
// (配布依存境界 Design「配布テキスト成果物の対象モデル」節):
//   - tests/ arrangements under every canonical original area
//     (detection-stimulus sample strings live in tests. The Design wording
//     is 全ての原本領域で tests/ 配下を検査対象外; the canonical-tree
//     reading covers src/common/**, src/opencode/**, src/senpi/**,
//     src/codex/** and src/antigravity/** — plugin and host-connection
//     tests are detection-stimulus tests too and are not distribution
//     contract violations)
// are NOT distribution text artifacts for the boundary detector and are
// excluded from the boundary scan target in every projection.
//
// The exclusion applies ONLY to the boundary scan target of canonical-tree
// paths. The link projection (.opencode/**, .agents/**) enumerates placed
// copies, not canonical-tree paths, so a violation placed under a
// tests-named arrangement inside the placed tree is NOT exempted — the
// exclusion decision runs on the canonical source path (junction-resolved
// for placed entries) before the placement mapping, and placements without
// a canonical tests counterpart carry no exemption.
//
// The exclusion applies ONLY to the boundary scan target. Manifest
// membership is unaffected: tests entries stay in the audit expectation
// manifests (manifest.ts keeps "none excluded" semantics).
//
// The path normalization primitives below implement the Design comparison
// rule for the --root value and scanned real paths: both sides are
// resolved to absolute real paths by the caller (junction resolution),
// separators are unified, "." / ".." segments are resolved, trailing
// separators are absorbed, and on Windows every component is compared
// case-insensitively (drive letter included) while POSIX keeps case.
// Pure functions: no I/O, no fs calls.
//
// Side-effect-free: pure path predicates, no I/O.

/**
 * Canonical comparison form for absolute paths. The caller resolves both
 * sides to absolute real paths BEFORE this function (Design normalization
 * rule). Case-folded on Windows across all components; case preserved on
 * POSIX. UNC prefixes are kept.
 */
export function normalizePathForComparison(absolutePath: string): string {
  const unified = absolutePath.replace(/\\/g, "/");
  const unc = unified.startsWith("//");
  const posixAbs = unified.startsWith("/");
  const raw = unified.split("/");
  const segs: string[] = [];
  for (const seg of raw) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      const top = segs[segs.length - 1];
      if (top !== undefined && !isVolumeRootSegment(top)) segs.pop();
      continue;
    }
    segs.push(seg);
  }
  const joined = segs.join("/");
  const cased = process.platform === "win32" ? joined.toLowerCase() : joined;
  if (unc) return "//" + cased;
  return (posixAbs ? "/" : "") + cased;
}

function isVolumeRootSegment(seg: string): boolean {
  return /^[A-Za-z]:$/.test(seg);
}

/**
 * True when both absolute paths denote the same location under the
 * Design comparison rule (junction-resolved, separator-unified,
 * case-insensitive on Windows).
 */
export function sameNormalizedPath(a: string, b: string): boolean {
  return normalizePathForComparison(a) === normalizePathForComparison(b);
}

/**
 * Strip the root prefix from an absolute path and return the repo-relative
 * remainder with original casing (only separators are unified). Falls back
 * to the forward-slashed absolute path when the path is outside the root.
 */
export function toRepoRelativePath(absolutePath: string, rootAbsolute: string): string {
  const unified = absolutePath.replace(/\\/g, "/");
  const fileNorm = normalizePathForComparison(unified);
  const rootNorm = normalizePathForComparison(rootAbsolute);
  if (fileNorm === rootNorm) return "";
  const relLen = fileNorm.length - rootNorm.length - 1;
  if (fileNorm.startsWith(rootNorm + "/") && relLen > 0) {
    // Case folding preserves length, so slicing the unified original by the
    // normalized lengths keeps the remainder's original casing.
    return unified.slice(unified.length - relLen);
  }
  return unified;
}

/**
 * Original-area roots of the Design area table (repo-relative). Used to
 * judge whether a link-placement junction resolves back into a canonical
 * original area. Slash-terminated entries match the exact dir and its
 * descendants; open prefixes (agentdev-*) match descendants only.
 */
const ORIGINAL_AREA_MEMBERSHIP: readonly (readonly [prefix: string, exactDir: boolean])[] = [
  ["src/common/commands/agentdev", true],
  ["src/common/skills/agentdev-", false],
  ["src/common/tools/agentdev-", false],
  ["src/common/guards", true],
  ["src/opencode/plugins/agentdev-", false],
  ["src/senpi", true],
  ["src/codex", true],
  ["src/antigravity", true],
];

/**
 * True when a junction-resolved absolute path lands inside one of the
 * Design area-table original areas (relative to the given root).
 */
export function resolvesIntoOriginalArea(realAbsolutePath: string, rootAbsolute: string): boolean {
  const rel = toRepoRelativePath(realAbsolutePath, rootAbsolute);
  if (rel.length === 0) return false;
  for (const [prefix, exactDir] of ORIGINAL_AREA_MEMBERSHIP) {
    if (exactDir) {
      if (rel === prefix || rel.startsWith(prefix + "/")) return true;
    } else if (rel.startsWith(prefix)) {
      return true;
    }
  }
  return false;
}

/**
 * Decide whether a candidate-tree canonical source path is a boundary scan
 * target. Returns false for paths inside the Design-owned exclusion region
 * (tests/ arrangements under any canonical original area).
 * Backslashes are normalized to forward slashes first (Windows tolerance).
 */
export function isBoundaryScanTarget(sourcePath: string): boolean {
  const norm = sourcePath.replace(/\\/g, "/");
  const seg = norm.split("/");
  if (seg[0] !== "src") return true;
  return !seg.includes("tests");
}
