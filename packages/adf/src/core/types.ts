export const DEFAULT_PHASES = [
  "requirements",
  "issues",
  "architecture",
  "design",
  "implementation",
] as const;

export const GITHUB_MODES = ["none", "read-only", "sync"] as const;
export type GithubMode = (typeof GITHUB_MODES)[number];

export const TRACE_STAGES = ["manufacturing", "v-model"] as const;
export type TraceStage = (typeof TRACE_STAGES)[number];

export const ARTIFACT_KINDS = [
  "requirement",
  "issue",
  "decision",
  "design-basic",
  "design-detail",
  "code",
  "test-unit",
  "test-integration",
  "test-system",
] as const;
export type ArtifactKind = (typeof ARTIFACT_KINDS)[number];

export const TRACE_RELATIONS = [
  "resolves",
  "refines",
  "implements",
  "verifies",
] as const;
export type TraceRelation = (typeof TRACE_RELATIONS)[number];

export interface AdfConfig {
  schemaVersion: 1;
  phases: string[];
  github: {
    mode: GithubMode;
    repo?: string;
  };
  trace: {
    stage: TraceStage;
  };
}

export interface TransitionCarryOver {
  adopted: string[];
  upstreamConstraints: string[];
  unresolved: string[];
  candidates: string[];
}

export interface TransitionRecord {
  key: string;
  initiativeId: string;
  targetVersion: string;
  fromPhase: string;
  toPhase: string | null;
  recordedAt: string;
  carryOver: TransitionCarryOver;
}

export interface InitiativeState {
  id: string;
  title: string;
  targetVersion: string;
  currentPhase: string;
  terminated: boolean;
  transitions: TransitionRecord[];
  updatedAt: string;
}

export type CaseStatus = "open" | "ready" | "running" | "blocked" | "closed";

export interface CaseState {
  id: string;
  title: string;
  mode: "fast" | "define";
  status: CaseStatus;
  initiativeId?: string;
  acceptanceCriteria: string[];
  evidence: string[];
  updatedAt: string;
}

export interface ThemeRecord {
  id: string;
  initiativeId: string;
  phase: string;
  title: string;
  isCandidate: boolean;
  status: "active" | "merged" | "deprecated";
  unresolved: string[];
  successorIds?: string[];
  reason?: string;
  updatedAt: string;
}

export type DecisionSource = "direct-user" | "external-return";

export interface DecisionLogRecord {
  id: string;
  initiativeId: string;
  phase: string;
  source: DecisionSource;
  approvedBy: string;
  summary: string;
  affectedArtifacts: string[];
  bodyDigest: string;
  recordedAt: string;
}

export interface TraceNode {
  id: string;
  kind: ArtifactKind;
  title?: string;
  path?: string;
}

export interface TraceLink {
  from: string;
  fromKind: ArtifactKind;
  to: string;
  toKind: ArtifactKind;
  relation: TraceRelation;
}

export interface TraceGraph {
  schemaVersion: 1;
  nodes: TraceNode[];
  links: TraceLink[];
}

export const LEARNING_CATEGORIES = [
  "domain",
  "architecture",
  "design",
  "collaboration",
] as const;
export type LearningCategory = (typeof LEARNING_CATEGORIES)[number];

export interface LearningRecord {
  id: string;
  category: LearningCategory;
  title: string;
  insight: string;
  sourceRef?: string;
  recordedAt: string;
}

export interface LockState {
  owner: string;
  reason: string;
  acquiredAt: string;
}

export function isGithubMode(value: unknown): value is GithubMode {
  return typeof value === "string" && (GITHUB_MODES as readonly string[]).includes(value);
}

export function isTraceStage(value: unknown): value is TraceStage {
  return typeof value === "string" && (TRACE_STAGES as readonly string[]).includes(value);
}

export function isArtifactKind(value: unknown): value is ArtifactKind {
  return typeof value === "string" && (ARTIFACT_KINDS as readonly string[]).includes(value);
}

export function isTraceRelation(value: unknown): value is TraceRelation {
  return typeof value === "string" && (TRACE_RELATIONS as readonly string[]).includes(value);
}

export function isLearningCategory(value: unknown): value is LearningCategory {
  return typeof value === "string" && (LEARNING_CATEGORIES as readonly string[]).includes(value);
}
