// ADF-COVERS(verification): REQ-001-031
// ADF-COVERS(verification): REQ-002-011, REQ-002-027
// ADF-COVERS(verification): REQ-009-012
// ADF-COVERS(implementation): REQ-010-060, REQ-029-010
// ADF-COVERS(verification): REQ-010-001
// ADF-COVERS(verification): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-004, REQ-029-005, REQ-029-006, REQ-029-007, REQ-029-008
// ADF-COVERS(implementation): REQ-018-004
// Distribution reference boundary checker (adapter).
//
// This file is the adapter over the canonical side-effect-free detector at
// ./distribution-boundary.ts. Per the distribution boundary Design (stable
// implementation contract) the canonical detector owns classification and
// the shared multi-file gate (decideProjection) owns the gate decision, so
// this adapter's judgments agree with the trusted release-tree gate by
// construction; the adapter adds filesystem scanning, the
// repo-self-hosting-specific IR-047/048 rules, and the CLI.
//
// Detection behaviour (patterns, template allowance, producer-metadata
// enforcement) is owned by the shared detector. This adapter translates
// gate Detection records into the BoundaryFailure shape, applies the
// Design-owned scan-target scope (src/common tests/ and tools/<name>/local/
// exclusions, before any .opencode/** mapping), and fails closed on
// unknown extensions, invalid UTF-8 / NUL, an empty producer pin, and a
// post-exclusion zero-target listing.
//
// Exit codes: 0 ok, 1 violation, 2 error.

import {
  DEFAULT_DETECTOR_CONFIG,
  type DetectorConfig,
  type Detection,
  type Projection,
} from "./distribution-boundary.ts";
import { containsAdfCoversMarker } from "./distribution-boundary-patterns.ts";
import type {
  BoundaryFailure,
  BoundaryReport,
} from "./distribution-boundary-types.ts";
import {
  collectTargets,
  normalizeFileForBaseline,
  readArtifactBytes,
  safeRealpath,
} from "./distribution-boundary-fs.ts";
import { isBoundaryScanTarget } from "./boundary-scan-scope.ts";
import { decideProjection } from "./boundary-gate.ts";
import { runCli } from "./check_distribution_boundary_cli.ts";

export type {
  BoundaryFailure,
  BoundaryReport,
  DistributionRuleFinding,
} from "./distribution-boundary-types.ts";
export { checkDistributionRules } from "./distribution-boundary-rules.ts";

function detectionToFailure(d: Detection): BoundaryFailure {
  return {
    category: d.category,
    file: d.file,
    line: d.line,
    snippet: d.snippet,
    matched: d.matched,
  };
}

function emptyStats() {
  return {
    scanned_files: 0,
    concrete_id_hits: 0,
    concrete_path_hits: 0,
    fixed_url_hits: 0,
    producer_metadata_hits: 0,
    long_line_hits: 0,
  };
}

export function checkDistributionBoundary(
  repoRoot: string,
  projection: Projection = "source",
  detectorConfig: DetectorConfig = DEFAULT_DETECTOR_CONFIG,
): BoundaryReport {
  const failures: BoundaryFailure[] = [];
  const warnings: string[] = [];
  const stats = emptyStats();

  // Mandatory repository_identity at adapter boundary. An empty owner_slash_name
  // means the consumer did not pin a producer; rather than running the scan
  // with URL classification disabled (the pre-fix false-clean), we fail
  // closed with a single adapter-failure Detection. Trusted launcher
  // invocation is unaffected: the launcher uses its own Stage A pipeline.
  if (detectorConfig.repository_identity.owner_slash_name.length === 0) {
    failures.push({
      category: "adapter-failure",
      file: repoRoot,
      line: 0,
      snippet: "repository_identity.owner_slash_name is empty; producer is not pinned",
      matched: "missing-repository-identity",
    });
    return { ok: false, failures, stats, warnings };
  }

  const listing = collectTargets(repoRoot, projection);

  // Exclusion is the Design-owned scan-target scope (boundary-scan-scope)
  // and applies to EVERY projection (Design「配布テキスト成果物の対象モデル」:
  // 除外は 3 projection 共通). The decision runs on canonical-tree paths:
  // in the link projection (.opencode/**) the exclusion resolves each
  // enumerated entry to its canonical real path (junction resolution via
  // safeRealpath) BEFORE the .opencode mapping, so junction-referenced
  // canonical tests/ and tools/<name>/local/ areas are out of scope there
  // too (走査契約: junction 参照先の配布対象外ファイルは link projection の
  // 検査対象外). Placed copies without a canonical tests counterpart (real
  // copies placed under a tests-named arrangement) carry no exemption and
  // stay detected; entries whose realpath cannot be resolved fall back to
  // the placed path, which cannot match a canonical-tree prefix, and are
  // never excluded (fail-closed). The unfiltered listing still fails closed
  // below when it is empty (missing/unreachable projection).
  const exclusionBasis = (file: string): string =>
    projection === "source"
      ? normalizeFileForBaseline(file, repoRoot)
      : normalizeFileForBaseline(safeRealpath(file), repoRoot);
  const scanTextFiles = listing.textFiles.filter((file) =>
    isBoundaryScanTarget(exclusionBasis(file)),
  );
  const scanUnknownFiles = listing.unknownFiles.filter((file) =>
    isBoundaryScanTarget(exclusionBasis(file)),
  );

  // Unknown extension fail-closed: each unknown-ext file is reported as an
  // adapter-failure Detection rather than silently skipped or scanned.
  for (const file of scanUnknownFiles) {
    failures.push({
      category: "adapter-failure",
      file,
      line: 0,
      snippet: "unknown extension; cannot classify as text or binary",
      matched: `unknown-extension:${file}`,
    });
  }

  // Zero targets is a gate error (missing/unreachable projection), not clean.
  // Evaluated on the unfiltered listing so a missing projection still fails.
  // RA-004: the warnings-channel notice below is separate from the
  // adapter-failure Detection (the sole gate-accounted invalid-run record) —
  // warnings are never re-counted into failures, stats, or the exit code.
  if (listing.textFiles.length === 0 && listing.unknownFiles.length === 0) {
    warnings.push(
      `zero-targets pre-warning: scan targets resolved to 0 files for projection '${projection}' ` +
        `— the scan did not run (invalid execution). Verify the root given via --root <path> and ` +
        `the junction propagation state of the execution environment before adopting the result.`,
    );
    failures.push({
      category: "adapter-failure",
      file: repoRoot,
      line: 0,
      snippet: `zero scan targets found for projection '${projection}'`,
      matched: `zero-targets:${projection}`,
    });
    return { ok: false, failures, stats, warnings };
  }

  const texts: string[] = [];
  for (const file of scanTextFiles) {
    const read = readArtifactBytes(file);
    if (!read.ok) {
      // Strict byte read: invalid UTF-8 / NUL is an adapter-failure, not a
      // silently replaced-charset scan.
      failures.push({
        category: "adapter-failure",
        file,
        line: 0,
        snippet: `artifact ${read.reason}: ${read.detail}`,
        matched: `${read.reason}:${file}`,
      });
      texts.push("");
      continue;
    }
    texts.push(read.text);
  }

  // Classification runs through the shared multi-file gate (decideProjection),
  // the same judgment path the trusted release-tree gate uses — long-line
  // rejection, ADF-COVERS producer-metadata, blob URLs, and the post-exclusion
  // zero-target rule are therefore identical across both enforcement paths.
  const inputs = scanTextFiles.map((file, i) => ({
    filePath: file,
    projection,
    text: texts[i] ?? "",
  }));
  const { gate } = decideProjection(inputs, projection, detectorConfig);

  stats.scanned_files = scanTextFiles.length;
  for (const d of [...gate.failures, ...gate.errors]) {
    const f = detectionToFailure(d);
    if (f.category === "concrete-id") stats.concrete_id_hits += 1;
    else if (f.category === "concrete-path") stats.concrete_path_hits += 1;
    else if (f.category === "fixed-url") stats.fixed_url_hits += 1;
    else if (f.category === "producer-metadata") stats.producer_metadata_hits += 1;
    else if (f.category === "long-line") stats.long_line_hits += 1;
    failures.push(f);
  }
  // In "report" mode the gate passes distributed-control producer-metadata
  // silently, so the stats-only visibility is counted here (marker match,
  // no role or path filter — same signal the gate's enforce mode fails on).
  if (detectorConfig.producer_metadata_enforcement !== "enforce") {
    for (const text of texts) {
      if (containsAdfCoversMarker(text)) stats.producer_metadata_hits += 1;
    }
  }

  return {
    ok: failures.length === 0,
    failures,
    stats,
    warnings,
  };
}

// checker 実行契約「ESM 互換性要件」: CommonJS API（require.main）は module import
// 経由（node --experimental-strip-types）で ReferenceError になるため互換化した。
if (import.meta.main) {
  runCli();
}
