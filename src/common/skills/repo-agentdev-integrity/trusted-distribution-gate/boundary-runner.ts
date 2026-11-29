// Boundary-detection runner.
//
// Scans every text artifact of the trusted release-tree distribution set.
// The canonical projection model (distribution boundary Design
// "projection の分離") separates exactly source / link / release; the gate
// inspects the release-tree set through the source / link collection
// labels, so the runner routes each LoadedBlob into one of the two:
//
// Per-projection scan routing:
//   source — every LoadedBlob whose subset is runtime or bootstrap.
//            Detection.projection = "source". File path is the candidate
//            repo-relative path.
//   link   — runtime blobs mapped to .opencode/** paths.
//            Detection.projection = "link".
//
// Classification is owned by the shared detector via decideProjection, so
// the judgments agree with the checker adapter by construction.

import type { GateResult, Projection } from "./types.ts";
import type { LoadedBlob } from "./blob-loader.ts";
import {
  decideProjection,
  type ClassifyFileInput,
} from "./boundary-gate.ts";
import type { DetectorConfig } from "./distribution-boundary-detector.ts";
import type { ManifestEntryInput } from "./manifest.ts";
import { mapRuntimeToLinkPath } from "./manifest.ts";
import { isBoundaryScanTarget, isConsumerProjectionScanTarget } from "./boundary-scan-scope.ts";

const SCANNED_PROJECTIONS: readonly Projection[] = ["source", "link"];

export interface BoundaryInput {
  /** Blobs loaded by blob-loader. */
  readonly blobs: readonly LoadedBlob[];
}

export interface BoundaryRun {
  readonly results: readonly GateResult[];
  /**
   * Distribution sets actually processed by this run, keyed by collection
   * label. Independent from the manifest builders so the pre-publication
   * audit (missing placements / extra placements / content mismatches) has
   * two distinct derivation routes to compare.
   */
  readonly scanned: Readonly<Record<"source" | "link", readonly ManifestEntryInput[]>>;
}

function buildProjectionFiles(
  projection: Projection,
  input: BoundaryInput,
): ClassifyFileInput[] {
  const out: ClassifyFileInput[] = [];

  if (projection === "source") {
    for (const b of input.blobs) {
      if (b.subset !== "runtime" && b.subset !== "bootstrap") continue;
      // 検査対象の除外領域 (Design 検査対象の除外領域): 共通原本側
      // tests/ 配下と tools/<name>/local/ 配下は配布テキスト成果物の
      // 検査対象外。manifest には含まれたまま (scan target only)。
      if (!isBoundaryScanTarget(b.entry.path)) continue;
      if (b.text !== null) out.push({ filePath: b.entry.path, projection, text: b.text });
    }
    return out;
  }

  for (const b of input.blobs) {
    if (b.subset !== "runtime") continue;
    // Exclusion is decided on the candidate source path (before the
    // .opencode/** link mapping) so it holds identically in the link
    // projection. Repo-local plugin originals are consumer-undistributable
    // and therefore absent from this projection.
    if (!isBoundaryScanTarget(b.entry.path)) continue;
    if (!isConsumerProjectionScanTarget(b.entry.path)) continue;
    if (b.text !== null) {
      const mapped = mapRuntimeToLinkPath(b.entry.path);
      out.push({ filePath: mapped, projection, text: b.text });
    }
  }
  return out;
}

export function runBoundaryDetector(input: BoundaryInput, cfg: DetectorConfig): BoundaryRun {
  const results: GateResult[] = [];
  for (const projection of SCANNED_PROJECTIONS) {
    const files = buildProjectionFiles(projection, input);
    results.push(decideProjection(files, projection, cfg).gate);
  }
  return {
    results,
    scanned: {
      "source": input.blobs
        .filter((b) => b.subset === "runtime" || b.subset === "bootstrap")
        .map((b) => b.entry),
      "link": input.blobs
        .filter((b) => b.subset === "runtime")
        .map((b) => ({ ...b.entry, path: mapRuntimeToLinkPath(b.entry.path) })),
    },
  };
}
