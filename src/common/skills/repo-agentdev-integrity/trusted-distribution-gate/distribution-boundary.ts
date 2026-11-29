// ADF-COVERS(verification): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-005, REQ-029-006, REQ-029-007
// Canonical side-effect-free distribution boundary detector — entry point.
//
// Stable implementation contract per docs/designs/integrity/distribution-boundary.md.
// Performs classification only and performs NO filesystem or network I/O. All
// enforcement layers (the existing checker adapter, the repo-local pre-write
// plugin, the case-run/case-close final gate, the release archive
// pre-publication check) consume this module.
//
// The detector core lives in distribution-boundary-detector.ts (patterns,
// config, candidate extraction, classification). Text/binary classification
// lives in text-binary.ts. This file owns only the shared types and the gate
// decision. The split keeps each focused module under the 250 pure-LOC ceiling.
//
// Side-effect-free contract (DEC-014 decision 2):
//   - No imports of "fs" or "path" or any I/O library.
//   - All functions are pure: same input => same output, no mutation, no
//     external observation.
//   - Classification never throws for input-shape reasons; it returns
//     `unclassified` for input it cannot classify so the gate layer treats
//     it as gate-not-passed (DEC-014 decision 5).

export type Projection = "source" | "link" | "release";

export const PROJECTIONS: readonly Projection[] = [
  "source",
  "link",
  "release",
] as const;

export type DependencyClass =
  | "consumer-resolvable"
  | "generic-or-template"
  | "producer-internal"
  | "distributed-control"
  | "unclassified";

export type DetectionCategory =
  | "concrete-id"
  | "concrete-path"
  | "fixed-url"
  | "unclassified-entry"
  | "adapter-failure"
  | "distributed-control"
  | "evasion-attempt"
  | "long-line"
  | "producer-metadata";

/**
 * Maximum characters scanned per line by the gate layer's bounded line
 * classification. A line longer than this budget is rejected as a
 * `long-line` detection (gate-not-passed) INSTEAD of being truncated:
 * truncation let a violation hidden past the budget bypass the gate
 * (evasion). Both enforcement paths (the checker adapter and the trusted
 * release-tree gate) share this budget through the shared detector.
 */
export const MAX_LINE_SCAN = 65536;

/**
 * Enforcement mode for the producer-side traceability metadata detection
 * signal (DEC-030 decision 5: distribution purity, no ADF-COVERS exception).
 *
 * - "report": the current operating level. Inline ADF-COVERS declarations
 *   remaining in the consumer distribution closure are DETECTED as
 *   producer-metadata findings (marker match over the full text, no role or
 *   path filter) but do not fail the gate. The id/path/url extraction skip on
 *   declaration lines is kept only in this mode so the gate outcome is
 *   unchanged during the migration window.
 * - "enforce": the Wave 4 activation state. Declaration lines lose the
 *   extraction skip and producer-metadata detections classify as
 *   unclassified (gate-not-passed, DEC-014 decision 5). Owned by the Wave 4
 *   issue, not by the exception-removal implementation.
 */
export type ProducerMetadataEnforcement = "report" | "enforce";

export interface LineInput {
  /** Full line text including any trailing newline already stripped by caller. */
  readonly text: string;
  /** 1-based line number within the source file. */
  readonly lineNumber: number;
  /** File path as observed by the caller (repo-relative or absolute). */
  readonly filePath: string;
  /** Projection this file belongs to. Recorded on each Detection. */
  readonly projection: Projection;
}

export interface Detection {
  readonly text: string;
  readonly line: number;
  readonly file: string;
  readonly projection: Projection;
  readonly classification: DependencyClass;
  readonly matched: string;
  readonly snippet: string;
  readonly category: DetectionCategory;
}

export interface GateResult {
  readonly pass: boolean;
  readonly failures: readonly Detection[];
  readonly errors: readonly Detection[];
  readonly projection: Projection;
}

/**
 * Decide whether a set of detections passes the boundary gate.
 *
 * Per DEC-014 decision 5: producer-internal AND unclassified/adapter-failure
 * detections BOTH cause gate-not-passed. Neither is silently treated as clean.
 */
export function decideGate(detections: readonly Detection[]): GateResult {
  const failures: Detection[] = [];
  const errors: Detection[] = [];
  let projection: Projection = "source";
  for (const d of detections) {
    projection = d.projection;
    if (d.classification === "producer-internal") {
      failures.push(d);
    } else if (d.classification === "unclassified") {
      errors.push(d);
    }
  }
  return {
    pass: failures.length === 0 && errors.length === 0,
    failures,
    errors,
    projection,
  };
}

// Re-export detector core (patterns, config, classification).
export {
  GENERIC_ID_PATTERN,
  DOCS_PATH_PATTERN,
  DOCS_PATH_PERCENT_PATTERN,
  URL_CANDIDATE_PATTERN,
  ID_EVASION_PATTERN,
  DEFAULT_REPOSITORY_IDENTITY,
  DEFAULT_DETECTOR_CONFIG,
  normalizePathToken,
  stripQueryAndFragment,
  isConcreteDocsPath,
  isAdfCoversDeclarationLine,
  extractOwnerRepo,
  isProducerOwnedUrl,
  detectCandidates,
  resolveCandidate,
  resolveCandidateConfig,
  classifyLine,
  classifyLineConfig,
  classifyContent,
  classifyContentConfig,
  type RepositoryIdentity,
  type DetectorConfig,
  type CandidateType,
  type Candidate,
} from "./distribution-boundary-detector.ts";

// Re-export text/binary classification.
export {
  TEXT_EXTENSIONS,
  BINARY_EXTENSIONS,
  isTextFile,
  isBinaryFile,
  isUnknownExtension,
  isValidStrictUtf8,
  isBinaryBytes,
  classifyBytes,
  classifyByExtension,
  decodeStrictUtf8,
  InvalidUtf8Error,
  type ByteSource,
  type ByteClassification,
} from "./text-binary.ts";
