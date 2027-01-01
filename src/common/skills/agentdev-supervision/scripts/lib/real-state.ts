/**
 * case-auto orchestration の実状態観測の決定的部分（再開点決定）。
 *
 * 本モジュールは I/O を行わない（純関数）。git・GitHub・Issue の観測は orchestration
 * 手順（SKILL.md「orchestration stage モデル」節）が実施し、本モジュールは観測結果の入力のみを消費する。
 *
 * - 再開点の決定は委譲応答（通知）や clean 状態のみで行わず、実 Git / Issue / PR /
 *   Local 状態の観測から決定する。
 *   応答が届いていても実状態が成果を示さなければ完了とせず、応答が欠落していても
 *   成果物の実在（PR）があれば完了済み作業を再実行しない
 * - 分類は既存の実行観測レコード語彙（wave-gate.ts の ChildExecutionRecord）へ
 *   正規化して返し、投入計画（planSlotAdmissions）・収束判定（isWaveConverged）・
 *   完了判定（canCompleteChild）は既存の決定的関数が消費する。新しい結果状態・
 *   新しい品質ゲートを追加せず、判定ロジックの新規作成を行わない
 */

import { canCompleteChild, type ChildExecutionRecord } from "./wave-gate.ts";

/** 委譲応答の観測種別。応答そのものは完了判定・再開点の根拠にしない。 */
export type DelegationResponseObservation =
  /** result を受領済み（通常経路）。 */
  | "received"
  /** 起動消失・応答途絶。 */
  | "lost"
  /** 異常終了。 */
  | "abnormal"
  /** 中断・取消。 */
  | "cancelled"
  /** 応答未受領（起動記録のみ）。 */
  | "none";

/** PR の実状態観測。unobtainable は取得不能であり、存在しないことの証拠ではない。 */
export type PullRequestObservation = "absent" | "open" | "merged" | "unobtainable";

/** Issue コメント等の durable state に記録された後続不能確定の SSoT 観測。 */
export type RecordedOutcomeObservation = "blocked" | "failed" | "delegation-unavailable" | "none" | "unobtainable";

/** worktree の実 Git 観測。 */
export interface WorktreeObservation {
  /** worktree・git 観測が取得できたか。false は変更なし・未試行ではなく取得不能。 */
  obtainable: boolean;
  /** base からの commit が存在するか（取得できた場合のみ意味を持つ）。 */
  hasCommittedChanges: boolean;
  /** staged / unstaged / untracked を含む未コミット変更が残留しているか。 */
  hasUncommittedChanges: boolean;
}

/** 再開点決定の入力（実状態観測）。 */
export interface ResumeObservation {
  /** 通知とは独立に確認した実行生存状態。停止確認なしで pending へ戻さない。 */
  readonly taskState: "running" | "stopped" | "untried" | "unknown";
  /** 最終 HEAD と正規完了条件に対応する、独立照合済みの既存レコード。 */
  readonly acceptedRecord?: ChildExecutionRecord;
  issue: string;
  delegationResponse: DelegationResponseObservation;
  worktree: WorktreeObservation;
  pullRequest: PullRequestObservation;
  /** Issue コメント等に記録された blocked / failed の SSoT 結果。 */
  recordedOutcome: RecordedOutcomeObservation;
  /** 対象 Issue が closed になっているか（実行単位の収束済み証跡）。 */
  issueClosed: boolean | "unobtainable";
  /** 当該対象の実行の帰属（当該 Issue の委譲による変更であること）の確認。 */
  ownershipConfirmed: boolean;
}

/**
 * 再開点の区分。untried / partial / result-unknown / failed の4区分に、
 * 成果物が実在し応答が未確定の状態を completed-saved として区別する
 * （完了済み作業の再実行禁止を明示するための純関数の返却区分であり、
 * 永続 result 型は追加しない。レコード正規化は既存語彙で行う）。
 */
export type ResumePointKind =
  /** 実行未試行（実状態に成果物・変更・確定記録なし）。pending 戻して再委譲可能。 */
  | "untried"
  /** 実変更が残存（commit 済み PR 未作成 / 未コミット変更）。回復代行経路。再委譲しない。 */
  | "partial"
  /** 成果物が実在（PR 作成済み・Issue closed 等）。成果回収経路。再実行しない。 */
  | "completed-saved"
  /** 観測不能・帰属不明・証跡矛盾。安全側。終了確認まで再委譲しない。 */
  | "result-unknown"
  /** blocked / failed の SSoT 確定。修復確認（repairReady）後の再委譲のみ。 */
  | "failed";

/** 再開点決定の結果。 */
export interface ResumeDecision {
  readonly action: "observe" | "collect-result" | "reconcile-close" | "recover-uncommitted" | "recover-committed" | "resume-after-repair" | "admit" | "skip";
  issue: string;
  resumePoint: ResumePointKind;
  /**
   * 実行（実装）の再委譲の抑止。true の対象に新規の実行（実装）委譲を起こさない
   * （呼出側は activeIssues へ計上する）。親ループの回復代行・成果収集は
   * 実行（実装）の再委譲ではない。
   */
  rerunForbidden: boolean;
  /** 既存の実行観測レコード語彙へ正規化した対象観測（既存の決定的判定が消費する）。 */
  record: ChildExecutionRecord;
  /** 判定根拠（報告・記録に使う安定文言）。 */
  basis: string;
}

/**
 * 実状態観測から再開点を決定的に分類する。
 *
 * 判定順序は安全側優先（観測不能 → 収束済み → 帰属不明 → 証跡矛盾 → 成果実在 →
 * 後続不能確定 → 実変更残存 → 実行未試行）。委譲応答の種別は判定根拠に含めない
 * （通知や clean のみによる完了判定の排除。実状態のみで決定する）。
 */
export function classifyResumePoint(observation: ResumeObservation): ResumeDecision {
  const record = (status: ChildExecutionRecord["status"], outcome?: ChildExecutionRecord["outcome"]): ChildExecutionRecord =>
    outcome === undefined ? { issue: observation.issue, status } : { issue: observation.issue, status, outcome };

  if (!observation.worktree.obtainable || observation.pullRequest === "unobtainable" ||
      observation.recordedOutcome === "unobtainable" || observation.taskState === "unknown" ||
      observation.issueClosed === "unobtainable") {
    return {
      action: "observe",
      issue: observation.issue,
      resumePoint: "result-unknown",
      rerunForbidden: true,
      record: record("state-unknown"),
      basis: "実状態の観測が不能な対象は未試行・変更なしと判定せず、終了確認まで実行枠を保持する（state-unknown。取得不能 ≠ 変更なし）",
    };
  }
  if (observation.taskState === "running") {
    return {
      action: "observe", issue: observation.issue, resumePoint: "result-unknown",
      rerunForbidden: true, record: record("active"), basis: "実行生存中は枠を保持し二重起動しない",
    };
  }
  if (observation.ownershipConfirmed && observation.recordedOutcome === "none" &&
      observation.acceptedRecord?.issue === observation.issue &&
      canCompleteChild(observation.acceptedRecord).allowed) {
    return {
      action: "skip", issue: observation.issue, resumePoint: "completed-saved",
      rerunForbidden: true, record: observation.acceptedRecord,
      basis: "正規完了条件と最終 HEAD に対応する独立照合済みの子完了を維持する",
    };
  }
  if (observation.issueClosed) {
    return {
      action: "reconcile-close",
      issue: observation.issue,
      resumePoint: "completed-saved",
      rerunForbidden: true,
      record: record("state-unknown"),
      basis: "Issue closed 単独では成功とせず、成果・受入・記録・後片付けを個別に照合する",
    };
  }
  if (!observation.ownershipConfirmed) {
    return {
      action: "observe",
      issue: observation.issue,
      resumePoint: "result-unknown",
      rerunForbidden: true,
      record: record("state-unknown"),
      basis: "帰属が確認できない変更・実行は安全側として result-unknown とし、再実行・強制 commit をしない（未コミット変更の帰属不明）",
    };
  }
  if ((observation.pullRequest === "open" || observation.pullRequest === "merged") &&
      observation.recordedOutcome !== "none") {
    return {
      action: "observe",
      issue: observation.issue,
      resumePoint: "result-unknown",
      rerunForbidden: true,
      record: record("state-unknown"),
      basis: "成果物の実在（PR）と後続不能確定記録が矛盾するため、安全側（判定不能）へ分類する",
    };
  }
  if (observation.pullRequest === "open" || observation.pullRequest === "merged") {
    return {
      action: "collect-result",
      issue: observation.issue,
      resumePoint: "completed-saved",
      rerunForbidden: true,
      record: record("active"),
      basis: "PR が実在するため成果物照合・成果回収の経路で扱い、応答の欠落・異常（委譲応答の観測種別に関わらず）を理由に完了済み作業を再実行しない（completed-but-no-response）",
    };
  }
  if (observation.recordedOutcome !== "none") {
    return {
      action: "resume-after-repair",
      issue: observation.issue,
      resumePoint: "failed",
      rerunForbidden: true,
      record: record("outcome-determined", observation.recordedOutcome),
      basis: "blocked / failed の SSoT 記録に基づき後続不能確定として扱い、修復と再開条件の確認（repairReady）まで再委譲しない",
    };
  }
  if (observation.worktree.hasCommittedChanges || observation.worktree.hasUncommittedChanges) {
    return {
      action: observation.worktree.hasUncommittedChanges ? "recover-uncommitted" : "recover-committed",
      issue: observation.issue,
      resumePoint: "partial",
      rerunForbidden: true,
      record: record("active"),
      basis: "実変更が残存するため委譲単位は未収束。親ループの状態別回復（commit 済み PR 未作成と未コミット変更残存の区別）で継続し、実行（実装）の再委譲を起こさない（回復代行・成果収集は実行（実装）の再委譲ではない）",
    };
  }
  return {
    action: "admit",
    issue: observation.issue,
    resumePoint: "untried",
    rerunForbidden: false,
    record: record("pending"),
    basis: "実状態に成果物・変更・確定記録がないため実行未試行として pending へ戻し、既存の投入判断（依存充足・空き枠・二重起動防止）へ接続する",
  };
}
