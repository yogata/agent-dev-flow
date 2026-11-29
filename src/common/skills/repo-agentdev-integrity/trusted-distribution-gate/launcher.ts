// Stage A trust-root launcher orchestrator.
//
// Orchestrates the trust-root pipeline against an immutable candidate Git
// OID, never executing candidate code. The release projection (the
// publicized tag/commit Git tree) is inspected directly from the candidate
// OID; the producer generates and manages no distribution archive:
//
//   1. Validate input contract (OIDs, repository identity).
//   2. Aggregate protected-path outcomes via protected-check; apply
//      mode-aware policy (final / seed). Bootstrap/seed mode permits
//      candidate-added trust-root paths; modified/deleted protected paths
//      remain fatal in every mode.
//   3. Read every candidate blob, classify text/binary + source subset.
//   4. Build the canonical source/link distribution manifests.
//   5. Run the boundary detector on every text artifact (source + link).
//      In seed mode, violations and unclassified entries are recorded as
//      evidence but do NOT make the gate fail; in final mode they are
//      fatal.
//   6. Audit the scanned distribution set against the canonical manifests
//      (missing placements, extra placements, content mismatches are
//      detected individually, per the release-tree pre-publication check
//      contract).
//
// Fail-closed contract:
//   Any anomaly returns a non-zero ExitCode and writes nothing outside the
//   trust root.

import type {
  ExitCodeValue,
  GitOid,
  LauncherResult,
  ManifestSet,
  RepoPath,
  TrustedFileDigest,
} from "./types.ts";
import { ExitCode, PathSafetyError, assertGitOid } from "./types.ts";
import { makeProductionAdapter, listTreeEntries, GitAdapterError } from "./git-blob-reader.ts";
import {
  buildLinkManifest,
  buildSourceManifest,
  diffManifests,
  ManifestError,
  type ManifestEntryInput,
} from "./manifest.ts";
import { DEFAULT_DETECTOR_CONFIG, type DetectorConfig } from "./distribution-boundary-detector.ts";
import { checkProtectedPaths } from "./protected-check.ts";
import type { LoadedBlob } from "./blob-loader.ts";
import { loadAndClassify } from "./blob-loader.ts";
import { runBoundaryDetector } from "./boundary-runner.ts";
import {
  evaluateProtectedPolicy,
  isBoundaryFailureFatal,
  type LauncherMode,
} from "./launcher-policy.ts";
import { emptyManifests, failResult, okResult } from "./launcher-result.ts";

export interface LauncherOptions {
  readonly repo_root: string;
  readonly base_oid: string;
  readonly candidate_oid: string;
  readonly repository_identity: {
    readonly owner_slash_name: string;
    readonly default_branch: string;
  };
  /**
   * Bootstrap / seed mode. Permits candidate-added trust-root paths (the
   * bootstrap-PR case where the trust root itself is being introduced) and
   * records boundary findings / unclassified entries as non-fatal evidence.
   * Default false (final mode = strict).
   */
  readonly bootstrap_mode?: boolean;
}

const DEFAULT_PRODUCER_PREFIXES: readonly string[] = [
  "ADR", "REQ", "DEC", "SPEC", "IR", "RU", "TS", "AG", "OU", "EC",
];

export function runLauncher(opts: LauncherOptions): LauncherResult {
  return runLauncherInner(opts);
}

function runLauncherInner(opts: LauncherOptions): LauncherResult {
  try {
    return runLauncherPipeline(opts);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return failResult(ExitCode.Unexpected, opts, emptyManifests(), [], `unhandled exception: ${msg}`);
  }
}

function runLauncherPipeline(opts: LauncherOptions): LauncherResult {
  let baseOid: GitOid;
  let candidateOid: GitOid;
  try {
    baseOid = assertGitOid(opts.base_oid);
    candidateOid = assertGitOid(opts.candidate_oid);
  } catch {
    return failResult(ExitCode.InputContract, opts, emptyManifests(), [], "invalid OID format");
  }
  if (!opts.repository_identity.owner_slash_name || !opts.repository_identity.default_branch) {
    return failResult(ExitCode.InputContract, opts, emptyManifests(), [], "repository identity required");
  }

  const mode: LauncherMode = opts.bootstrap_mode ? "seed" : "final";
  const adapter = makeProductionAdapter(opts.repo_root as RepoPath);

  const protectedCheck = checkProtectedPaths(adapter, baseOid, candidateOid);
  if (protectedCheck.kind === "error") {
    return failResult(protectedCheck.code, opts, emptyManifests(), [], protectedCheck.message);
  }
  const aggregated = protectedCheck.aggregated;
  const decision = evaluateProtectedPolicy(aggregated, mode);
  if (decision.kind === "error" || decision.kind === "fail") {
    return failResult(decision.code, opts, emptyManifests(), [], decision.message);
  }
  const baseDigests: readonly TrustedFileDigest[] = aggregated.base_digests;

  let entries;
  try {
    entries = listTreeEntries(adapter, candidateOid, "candidate");
  } catch (e) {
    if (e instanceof PathSafetyError) {
      return failResult(ExitCode.PathSafetyViolation, opts, emptyManifests(), [], e.message);
    }
    return failResult(ExitCode.Unexpected, opts, emptyManifests(), [], `git ls-tree candidate failed: ${err(e)}`);
  }
  const loaded = loadAndClassify(adapter, candidateOid, entries);
  if (loaded.kind === "error") {
    return failResult(loaded.code, opts, emptyManifests(), [], loaded.message);
  }
  const blobs = loaded.blobs;

  const runtimeInputs = collectSubset(blobs, "runtime");
  const bootstrapInputs = collectSubset(blobs, "bootstrap");
  const sourceInputs = [...runtimeInputs, ...bootstrapInputs];

  let manifests: Record<"source" | "link", ManifestSet>;
  try {
    manifests = {
      "source": buildSourceManifest(sourceInputs),
      "link": buildLinkManifest(runtimeInputs),
    };
  } catch (e) {
    const code = e instanceof ManifestError ? ExitCode.ManifestMismatch : ExitCode.Unexpected;
    return failResult(code, opts, emptyManifests(), [], `manifest build failed: ${err(e)}`);
  }

  const detectorConfig: DetectorConfig = {
    ...DEFAULT_DETECTOR_CONFIG,
    repository_identity: opts.repository_identity,
    producer_internal_id_prefixes: DEFAULT_PRODUCER_PREFIXES,
    distributed_workflow_control_prefixes: ["STEP", "QG"],
  };
  const boundaryRun = runBoundaryDetector({ blobs }, detectorConfig);
  const boundaryResults = boundaryRun.results;
  const failureCount = boundaryResults.reduce((n, r) => n + r.failures.length, 0);
  const errorCount = boundaryResults.reduce((n, r) => n + r.errors.length, 0);
  if (isBoundaryFailureFatal(mode)) {
    const failureProjection = boundaryResults.find((r) => r.failures.length > 0);
    const errorProjection = boundaryResults.find((r) => r.errors.length > 0);
    if (failureProjection) {
      return failResult(ExitCode.BoundaryViolation, opts, manifests, boundaryResults,
        `boundary violation in ${failureProjection.projection}: ${JSON.stringify(failureProjection.failures[0])}`);
    }
    if (errorProjection) {
      return failResult(ExitCode.UnclassifiedEntry, opts, manifests, boundaryResults,
        `unclassified entry in ${errorProjection.projection}: ${JSON.stringify(errorProjection.errors[0])}`);
    }
  }

  const audit = auditDistributionSet(manifests, boundaryRun.scanned);
  if (audit !== null && isBoundaryFailureFatal(mode)) {
    return failResult(audit.code, opts, manifests, boundaryResults, audit.message);
  }

  return okResult(baseOid, candidateOid, manifests, boundaryResults, baseDigests, mode, failureCount, errorCount);
}

export function auditDistributionSet(
  manifests: Record<"source" | "link", ManifestSet>,
  scanned: Readonly<Record<"source" | "link", readonly ManifestEntryInput[]>>,
): { readonly code: ExitCodeValue; readonly message: string } | null {
  const diffs = [
    { projection: "source" as const, diff: diffManifests(manifests["source"].entries, scanned["source"]) },
    { projection: "link" as const, diff: diffManifests(manifests["link"].entries, scanned["link"]) },
  ];
  const missing: string[] = [];
  const extra: string[] = [];
  const mismatched: string[] = [];
  for (const { projection, diff } of diffs) {
    for (const e of diff.missing) missing.push(`${projection}:${e.path}`);
    for (const e of diff.extra) extra.push(`${projection}:${e.path}`);
    for (const e of diff.digest_mismatches) mismatched.push(`${projection}:${e.path}`);
  }
  if (missing.length === 0 && extra.length === 0 && mismatched.length === 0) return null;
  const parts: string[] = [];
  if (missing.length > 0) parts.push(`missing placements: ${missing.join(", ")}`);
  if (extra.length > 0) parts.push(`extra placements: ${extra.join(", ")}`);
  if (mismatched.length > 0) parts.push(`content mismatches: ${mismatched.join(", ")}`);
  return {
    code: mismatched.length > 0 ? ExitCode.DigestMismatch : ExitCode.ManifestMismatch,
    message: parts.join("; "),
  };
}

function collectSubset(
  blobs: readonly LoadedBlob[],
  subset: LoadedBlob["subset"],
) {
  return blobs.filter((b) => b.subset === subset).map((b) => b.entry);
}

function err(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export { GitAdapterError };
