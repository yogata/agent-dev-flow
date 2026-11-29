// Pipeline stage 4: decide (gate over many lines).
//
// Unified judgment path: classification is owned by the shared detector
// (distribution-boundary-detector.ts), so the checker adapter and the
// trusted release-tree gate return identical judgments for the same input.
// This module owns the multi-file gate decision: line iteration WITHOUT
// truncation (a violation hidden past the scan budget no longer bypasses
// the gate — the over-budget line itself is rejected as `long-line`), the
// post-exclusion zero-target fail-closed rule, and the per-projection
// detection cap. Side-effect-free: no I/O, pure over inputs and config.

import type { Detection, GateResult, LineInput, Projection } from "./types.ts";
import { classifyLineConfig, MAX_LINE_SCAN, type DetectorConfig } from "./distribution-boundary.ts";
import {
  longLineDetection,
  projectionOverflowDetection,
  zeroTargetDetection,
} from "./boundary-detections.ts";

export interface ClassifyFileInput {
  readonly filePath: string;
  readonly projection: Projection;
  readonly text: string;
}

export interface DecideResult {
  readonly gate: GateResult;
}

// Per-projection combined detection cap. Once reached, classification stops
// and one typed projection-overflow Detection is appended (total cap+1).
const MAX_PROJECTION_DETECTIONS = 1024;

export function decideProjection(
  files: readonly ClassifyFileInput[],
  projection: Projection,
  cfg: DetectorConfig,
): DecideResult {
  const gate = decideFiles(files, projection, cfg);
  return { gate };
}

function decideFiles(
  files: readonly ClassifyFileInput[],
  projection: Projection,
  cfg: DetectorConfig,
): GateResult {
  if (files.length === 0) {
    return {
      pass: false,
      failures: [],
      errors: [zeroTargetDetection(projection)],
      projection,
    };
  }

  const failures: Detection[] = [];
  const errors: Detection[] = [];
  let detectionCount = 0;
  let overflow = false;

  outer:
  for (const file of files) {
    const text = file.text;
    const n = text.length;
    let lineStart = 0;
    let lineNumber = 1;
    for (;;) {
      const nlIdx = text.indexOf("\n", lineStart);
      const lineEnd = nlIdx === -1 ? n : nlIdx;
      let contentEnd = lineEnd;
      if (contentEnd > lineStart && text.charCodeAt(contentEnd - 1) === 0x0D) {
        contentEnd -= 1;
      }
      const lineLength = contentEnd - lineStart;
      if (lineLength > MAX_LINE_SCAN) {
        if (detectionCount >= MAX_PROJECTION_DETECTIONS) { overflow = true; break outer; }
        detectionCount += 1;
        errors.push(longLineDetection(file.filePath, projection, lineNumber, lineLength));
      } else {
        const lineInput: LineInput = {
          text: text.substring(lineStart, contentEnd),
          lineNumber,
          filePath: file.filePath,
          projection,
        };
        for (const d of classifyLineConfig(lineInput, cfg)) {
          if (detectionCount >= MAX_PROJECTION_DETECTIONS) { overflow = true; break outer; }
          detectionCount += 1;
          if (d.classification === "producer-internal") failures.push(d);
          else if (d.classification === "unclassified") errors.push(d);
        }
      }
      if (nlIdx === -1) break;
      lineStart = nlIdx + 1;
      lineNumber += 1;
    }
  }

  if (overflow) {
    errors.push(projectionOverflowDetection(files[0]?.filePath ?? "", projection));
  }

  return {
    pass: failures.length === 0 && errors.length === 0,
    failures,
    errors,
    projection,
  };
}
