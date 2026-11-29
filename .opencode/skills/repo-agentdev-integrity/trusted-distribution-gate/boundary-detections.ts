// Typed structural Detection builders shared by the gate decision.
//
// These detections are structural signals (not line-specific evidence), so
// their evidence fields are empty/bounded. All of them classify as
// `unclassified` so the gate layer treats them as gate-not-passed
// (fail-closed, distribution boundary Design "検査エラーの意味").

import { MAX_LINE_SCAN } from "./distribution-boundary.ts";
import type { Detection, Projection } from "./types.ts";

export function projectionOverflowDetection(
  filePath: string,
  projection: Projection,
): Detection {
  return {
    text: "",
    line: 0,
    file: filePath,
    projection,
    classification: "unclassified",
    matched: "[overflow: projection detections bound exceeded]",
    snippet: "",
    category: "evasion-attempt",
  };
}

export function zeroTargetDetection(projection: Projection): Detection {
  return {
    text: "",
    line: 0,
    file: "",
    projection,
    classification: "unclassified",
    matched: `[zero-targets:${projection}]`,
    snippet: "scan targets resolved to 0 files after exclusion; the scan did not run",
    category: "unclassified-entry",
  };
}

export function longLineDetection(
  filePath: string,
  projection: Projection,
  lineNumber: number,
  length: number,
): Detection {
  return {
    text: "",
    line: lineNumber,
    file: filePath,
    projection,
    classification: "unclassified",
    matched: `[long-line: ${length} chars > ${MAX_LINE_SCAN}]`,
    snippet: "",
    category: "long-line",
  };
}
