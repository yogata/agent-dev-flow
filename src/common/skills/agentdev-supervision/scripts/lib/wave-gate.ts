/**
 * 子 Issue の実行観測レコードの語彙と依存充足ゲート（純関数。I/O なし）。
 *
 * - 依存充足ゲート（isDependencySatisfied）: 子 Issue の開始は当該子に必要な全ての
 *   依存先の完了（canCompleteChild）のみを条件とする。blocked / failed /
 *   delegation-unavailable は依存充足とはみなさない
 * - 子完了の判定（canCompleteChild）: 当該子が負う必須完了条件の成立だけで判定する。
 *   義務投影不完全・検証不能の申告がある子は完了伝播させない
 * - 申告と受入の分離: 実行担当の合格申告（ownRequiredConditionsMet）は申告として
 *   扱い、受入評価（acceptance）の結果が提供されていないか拒否していれば完了しない
 */

/** 子 Issue 実行の結果確定値。 */
export type ChildOutcome = "pass" | "blocked" | "failed" | "delegation-unavailable";

/** 子 Issue の観測状態。 */
export type ChildStatus =
  | "pending"
  | "ready"
  | "active"
  /** 実行結果確定。 */
  | "outcome-determined"
  | "state-unknown";

/** 子 Issue が申告する義務の不全。 */
export type ObligationDefect =
  /** 子 Issue への義務投影が不完全（対応先のない義務がある）。 */
  | "incomplete-projection"
  /** 子が自己の完了条件を検証できない申告。 */
  | "unverifiable-verdict";

/**
 * 受入評価の結果。実行担当の合格申告（ownRequiredConditionsMet）とは別の照合対象であり、
 * 申告の正ではない。受入評価が確定していない対象は本結果を設定しない。
 * canCompleteChild は本結果が未提供の場合は acceptance-missing として拒否する。
 */
export interface AcceptanceResult {
  /** 受入評価の close 可否。 */
  closeAllowed: boolean;
  /** 拒否理由（closeAllowed false 時の根拠。報告・照合の記録に使う）。 */
  rejectionReason?: string;
}

/** 子 Issue 1件の実行観測レコード。 */
export interface ChildExecutionRecord {
  issue: string;
  status: ChildStatus;
  outcome?: ChildOutcome;
  /** 子が負う必須完了条件が全て成立しているか（実行担当の申告）。 */
  ownRequiredConditionsMet?: boolean;
  /** 義務投影不完全・検証不能の申告。 */
  obligationDefect?: ObligationDefect;
  /**
   * 受入評価の結果（完了判定の必須入力。未提供の場合は canCompleteChild が
   * acceptance-missing で完了を拒否し、申告だけでは完了を許可しない）。
   */
  acceptance?: AcceptanceResult;
  /**
   * 正規の修復と再開条件の充足が確認された対象か（修復後再委託の観測状態）。
   * blocked / failed / delegation-unavailable で結果確定した対象を再投入する
   * 場合に必須とする（未確認の再投入は repair-not-confirmed で拒否する）。
   */
  repairReady?: boolean;
}

/** 依存充足ゲートの入力。 */
export interface DependencyGateInput {
  /**
   * 投入対象の子 Issue が依存を持つ依存先子 Issue 群の実行観測レコード。
   * 依存先がない（必須依存がない）場合は空配列。
   */
  dependencyProviders: readonly ChildExecutionRecord[];
}

/**
 * 依存充足ゲート（スロット型キュー投入の依存充足判定）。
 *
 * 子 Issue の開始は当該子 Issue に必要な全ての依存先の完了のみを条件とする。
 * 各依存先の完了判定は canCompleteChild で行い、blocked / failed /
 * delegation-unavailable は依存充足とはみなさない。
 */
export function isDependencySatisfied(
  input: DependencyGateInput,
): { satisfied: boolean; blockers: string[] } {
  const blockers: string[] = [];
  for (const provider of input.dependencyProviders) {
    const completion = canCompleteChild(provider);
    if (!completion.allowed) {
      blockers.push(`dependency-not-satisfied:${provider.issue}`);
    }
  }
  return { satisfied: blockers.length === 0, blockers };
}

/**
 * 子 Issue の完了判定。
 *
 * 当該子が負う必須完了条件の成立のみで判定する。義務投影不完全・検証不能の申告が
 * ある子は停止伝播として完了伝播を阻止する。受入評価の結果（acceptance）は完了判定の
 * 必須入力であり、申告（ownRequiredConditionsMet）が合格しても受入評価の結果が
 * 未提供の場合は acceptance-missing として完了しない。受入評価が拒否している子は
 * 申告が合格でも完了しない。
 */
export function canCompleteChild(
  child: ChildExecutionRecord,
): { allowed: boolean; reason?: string } {
  if (child.obligationDefect !== undefined) {
    return {
      allowed: false,
      reason: "義務投影不完全・検証不能の申告がある子は停止伝播として扱い、完了伝播させない",
    };
  }
  if (
    child.status !== "outcome-determined" ||
    child.outcome !== "pass" ||
    child.ownRequiredConditionsMet !== true
  ) {
    return {
      allowed: false,
      reason: "子が負う必須完了条件が全て成立していない",
    };
  }
  if (child.acceptance === undefined) {
    return {
      allowed: false,
      reason:
        "acceptance-missing:受入評価の結果が提供されていないため、実行担当の合格申告だけでは完了を許可しない（申告と受入の分離）",
    };
  }
  if (child.acceptance.closeAllowed !== true) {
    return {
      allowed: false,
      reason: `受入評価が完了を許可していない（申告と受入の分離。${child.acceptance.rejectionReason ?? "拒否理由未記録"}）`,
    };
  }
  return { allowed: true };
}
