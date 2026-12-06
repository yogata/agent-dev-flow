// Boundary scan-target scope: 検査対象の除外領域.
//
// Mirrors the exclusion canon owned by the distribution boundary Design
// (docs/designs/integrity/distribution-boundary.md「配布テキスト成果物の
// 対象モデル」検査対象の除外領域):
//   - 原本側 tests/ 配下 (detection-stimulus sample strings in tests. The
//     Design wording is 共通原本側 tests/; the canonical-tree reading covers
//     both src/common/**/tests/ and src/opencode/**/tests/ — plugin tests
//     are detection-stimulus tests too and are not distribution contract
//     violations, Issue #2480)
//   - tools/<name>/local/ 配下 (Local implementation region excluded from
//     consumer sync/install distribution)
// are NOT distribution text artifacts for the boundary detector and are
// excluded from the boundary scan target in every projection.
//
// The exclusion applies ONLY to the boundary scan target of canonical-tree
// paths. The link projection (.opencode/**) enumerates placed copies, not
// canonical-tree paths, so a violation placed under a tests-named or
// Local-named arrangement inside the placed tree is NOT exempted — the
// exclusion decision runs on the canonical source path before the
// .opencode mapping, and placements without a canonical tests counterpart
// carry no exemption.
//
// The exclusion applies ONLY to the boundary scan target. Manifest
// membership is unaffected: tests and local/ entries stay in the audit
// expectation manifests (manifest.ts keeps "none excluded" semantics).
//
// Side-effect-free: pure path predicate, no I/O.

/**
 * Decide whether a candidate-tree canonical source path is a boundary scan
 * target. Returns false for paths inside the Design-owned exclusion
 * regions (canonical-tree tests/ arrangements and the Local region).
 * Backslashes are normalized to forward slashes first (Windows tolerance).
 */
export function isBoundaryScanTarget(sourcePath: string): boolean {
  const norm = sourcePath.replace(/\\/g, "/");
  const seg = norm.split("/");
  if (seg[0] !== "src") return true;
  if (seg[1] === "common") {
    if (seg.includes("tests")) return false;
    if (seg.length > 4 && seg[2] === "tools" && seg[4] === "local") return false;
    return true;
  }
  if (seg[1] === "opencode" && seg[2] === "plugins") {
    return !seg.includes("tests");
  }
  return true;
}
