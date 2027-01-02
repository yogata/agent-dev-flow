import type { AdfStore } from "../core/store.ts";
import type {
  CaseState,
  DecisionLogRecord,
  ThemeRecord,
  TraceStage,
  TransitionCarryOver,
} from "../core/types.ts";
import { checkTraceGraph } from "../trace/graph.ts";

export interface PhaseContextBundle {
  initiative: {
    id: string;
    title: string;
    targetVersion: string;
    currentPhase: string;
    terminated: boolean;
    phases: string[];
    nextPhaseCandidate: string | null;
  };
  upstreamCarryOver: TransitionCarryOver;
  themes: {
    required: ThemeRecord[];
    candidates: ThemeRecord[];
    retiredCount: number;
  };
  unresolvedItems: string[];
  decisionLogs: DecisionLogRecord[];
  invariants: string[];
}

const COLLAB_INVARIANTS = [
  "工程完了を自動認定しない（遷移は利用者の明示承認が必要）。",
  "参考候補（isCandidate=true）を正式な採用済み要求へ自動昇格しない。",
  "検討テーマを正式成果物の第二原本にしない。",
  "未決事項を自動解消せず、統合・廃止・遷移時には後継へ引き継ぐ。",
];

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function buildPhaseContext(store: AdfStore, initiativeId: string): PhaseContextBundle {
  const config = store.loadConfig();
  const initiative = store.getInitiative(initiativeId);
  if (initiative === null) {
    throw new Error(`Initiative "${initiativeId}" not found.`);
  }

  const currentIdx = config.phases.indexOf(initiative.currentPhase);
  const nextPhaseCandidate =
    !initiative.terminated && currentIdx >= 0 && currentIdx + 1 < config.phases.length
      ? config.phases[currentIdx + 1]
      : null;

  const lastTransition = initiative.transitions[initiative.transitions.length - 1];
  const upstreamCarryOver: TransitionCarryOver = lastTransition
    ? lastTransition.carryOver
    : {
        adopted: [],
        upstreamConstraints: [],
        unresolved: [],
        candidates: [],
      };

  const phaseThemes = store.listThemes({
    initiativeId: initiative.id,
    phase: initiative.currentPhase,
  });
  const activeThemes = phaseThemes.filter((t) => t.status === "active");
  const required = activeThemes.filter((t) => !t.isCandidate);
  const candidates = activeThemes.filter((t) => t.isCandidate);
  const retiredCount = phaseThemes.length - activeThemes.length;

  const unresolvedItems = uniqueStrings([
    ...upstreamCarryOver.unresolved,
    ...activeThemes.flatMap((t) => t.unresolved),
  ]);

  const decisionLogs = store.listDecisionLogs({
    initiativeId: initiative.id,
    phase: initiative.currentPhase,
  });

  return {
    initiative: {
      id: initiative.id,
      title: initiative.title,
      targetVersion: initiative.targetVersion,
      currentPhase: initiative.currentPhase,
      terminated: initiative.terminated,
      phases: config.phases,
      nextPhaseCandidate,
    },
    upstreamCarryOver,
    themes: {
      required,
      candidates,
      retiredCount,
    },
    unresolvedItems,
    decisionLogs,
    invariants: [...COLLAB_INVARIANTS],
  };
}

export function formatPhaseContextMarkdown(bundle: PhaseContextBundle): string {
  const lines: string[] = [
    `# Context: ${bundle.initiative.title} (${bundle.initiative.id} v${bundle.initiative.targetVersion})`,
    "",
    `- 現在工程: \`${bundle.initiative.currentPhase}\`${bundle.initiative.terminated ? " (terminated)" : ""}`,
    `- 次工程候補: ${bundle.initiative.nextPhaseCandidate ? `\`${bundle.initiative.nextPhaseCandidate}\`` : "終端"}`,
    "",
    "## 上流からの引継ぎ",
    `- 採用済み: ${bundle.upstreamCarryOver.adopted.length > 0 ? bundle.upstreamCarryOver.adopted.join(", ") : "なし"}`,
    `- 上流制約: ${bundle.upstreamCarryOver.upstreamConstraints.length > 0 ? bundle.upstreamCarryOver.upstreamConstraints.join(", ") : "なし"}`,
    `- 参考候補: ${bundle.upstreamCarryOver.candidates.length > 0 ? bundle.upstreamCarryOver.candidates.join(", ") : "なし"}`,
    "",
    "## 現在工程のテーマ",
    `- 必須テーマ (${bundle.themes.required.length}): ${bundle.themes.required.map((t) => `${t.id}: ${t.title}`).join(", ") || "なし"}`,
    `- 参考候補 (${bundle.themes.candidates.length}): ${bundle.themes.candidates.map((t) => `${t.id}: ${t.title}`).join(", ") || "なし"}`,
    `- 統合・廃止済み: ${bundle.themes.retiredCount}`,
    "",
    "## 未決事項",
    ...(bundle.unresolvedItems.length > 0
      ? bundle.unresolvedItems.map((item) => `- ${item}`)
      : ["- なし"]),
    "",
    "## 確定済み採用記録（現在工程）",
    ...(bundle.decisionLogs.length > 0
      ? bundle.decisionLogs.map((d) => `- ${d.id}: ${d.summary} (approvedBy=${d.approvedBy})`)
      : ["- なし"]),
    "",
    "## 協業不変条件",
    ...bundle.invariants.map((inv) => `- ${inv}`),
    "",
  ];
  return lines.join("\n");
}

export interface CaseContextBundle {
  caseState: CaseState;
  initiative: {
    id: string;
    title: string;
    targetVersion: string;
    currentPhase: string;
    terminated: boolean;
  } | null;
  traceSummary: {
    ok: boolean;
    stage: TraceStage;
    errorCount: number;
    warningCount: number;
  };
  invariants: string[];
}

const CASE_COLLAB_INVARIANTS = [
  "証跡なし・トレース違反の状態で案件を完了（case close）しない。",
  "define モードでは open から直接 running へ遷移せず ready を経由する。",
  "変更結果は同一の根拠グラフ（trace）へ反映する。",
];

export function buildCaseContext(store: AdfStore, caseId: string): CaseContextBundle {
  store.loadConfig();
  const caseState = store.getCase(caseId);
  if (caseState === null) {
    throw new Error(`Case "${caseId}" not found.`);
  }

  let initiative: CaseContextBundle["initiative"] = null;
  if (caseState.initiativeId !== undefined) {
    const found = store.getInitiative(caseState.initiativeId);
    if (found !== null) {
      initiative = {
        id: found.id,
        title: found.title,
        targetVersion: found.targetVersion,
        currentPhase: found.currentPhase,
        terminated: found.terminated,
      };
    }
  }

  const trace = checkTraceGraph(store);
  return {
    caseState,
    initiative,
    traceSummary: {
      ok: trace.ok,
      stage: trace.stage,
      errorCount: trace.errors.length,
      warningCount: trace.warnings.length,
    },
    invariants: [...CASE_COLLAB_INVARIANTS],
  };
}

export function formatCaseContextMarkdown(bundle: CaseContextBundle): string {
  const lines: string[] = [
    `# Case Context: ${bundle.caseState.title} (${bundle.caseState.id})`,
    "",
    `- モード: \`${bundle.caseState.mode}\``,
    `- 状態: \`${bundle.caseState.status}\``,
    `- 紐づく取組: ${
      bundle.initiative
        ? `\`${bundle.initiative.id}\` (${bundle.initiative.title} v${bundle.initiative.targetVersion}, phase=${bundle.initiative.currentPhase})`
        : "なし"
    }`,
    "",
    "## 受入条件",
    ...bundle.caseState.acceptanceCriteria.map((c) => `- ${c}`),
    "",
    "## 記録済み証跡",
    ...(bundle.caseState.evidence.length > 0
      ? bundle.caseState.evidence.map((e) => `- ${e}`)
      : ["- なし"]),
    "",
    "## トレース状態",
    `- stage: \`${bundle.traceSummary.stage}\``,
    `- ok: ${bundle.traceSummary.ok} (errors=${bundle.traceSummary.errorCount}, warnings=${bundle.traceSummary.warningCount})`,
    "",
    "## 協業不変条件",
    ...bundle.invariants.map((inv) => `- ${inv}`),
    "",
  ];
  return lines.join("\n");
}
