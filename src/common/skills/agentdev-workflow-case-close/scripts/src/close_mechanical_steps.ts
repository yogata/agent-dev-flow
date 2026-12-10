//
// case-close 機械工程の script 入口（機械工程の script 呼び出し契約節に基づく
// 工程別 script。契約は本 skill の scripts/README.md）。
//
// mergeable ポーリング、squash merge 前後のローカル状態検査、Epic 実行構成表の
// 解析と状態更新、完了条件チェックボックス評価の機械的抽出（受入評価の母集団
// 導出と final-acceptance.ts の evaluateFinalAcceptance への接続を兼ねる）、
// 契約状態記録の commit 済み検証と未追跡残存検査、
// AUTOGEN 再生成差分検出、検証義務に基づく試験範囲選択の検査（verification-scope-
// selection step。full-repository 宣言では full integrity suite の起動と結果集約
// 〔fail 全件の由来分類と機械受理基準の記録完備の検証を含む〕が現行どおり必須、
// selected 宣言では選択した検証範囲の実行義務・記録完備を検査）、worktree/branch
// クリーンアップを1 script の呼び出しに束ねる。受入評価の拒否・未確定と機械
// 受理基準の拒否は報告 JSON（diff.acceptanceEvaluation、
// diff.integrityMachineAcceptance、diff.verificationScopeSelection と
// isCloseOperationPermitted）を通じて既存の
// 終了操作（STEP-5 の issue_close、E1〜E6 の Epic 終了・Wave クローズ）の実行
// 抑制として消費される。GitHub I/O（pr_merge、issue_close、Issue 本文更新）
// は行わない（読み取り系 gh pr view のみ）。意味判断（警告の重要度評価、Design
// 確定判断、未達判定の確定、完了条件単位の判定入力の組み立て）はモデルが担当する。
//
// 入力: `--input` に機械工程入力 JSON ファイル。出力: stdout に報告 JSON
// （実行結果・差分・警告・提案本文の4要素）。終了コード: 成功 0、要判断 2、
// 失敗 1。script は処理を省略せず、失敗時は途中結果とともに非 0 で終了する。
// 対象品質ゲート（traceability check、full integrity suite、AUTOGEN 再生成差分
// 検出）の省略は入力検証で拒否し、ゲート実行体は起動前に
// 配布先での存在検査を行う（欠落時は正規の代替経路の案内を報告へ含めて
// fail-closed で停止する）。実装は inspect_cross_dependencies.ts と同じ作り
// （工程別個別 script）であり、ゲート実行体の解決と可用性検査、引数検査、
// --validate-input 相当の入力検査実行など反復可能な機械処理に限り
// agentdev-artifact-validation 所有の共有 lib を supported lib interface 経由で
// 利用する。工程固有のゲート選択・順序・実行条件・結果解釈は本入口が所有し続ける。
//

import * as fs from "node:fs";
import * as path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import {
  countChildStatuses,
  parseStatusCell,
  readChildStatus,
  replaceChildStatus,
  type PersistedStatus,
} from "../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts";
import {
  evaluateFinalAcceptance,
  type ConditionPopulation,
  type ConditionVerdict,
  type ContractConditionIdentity,
  type CrossObligation,
  type SubjectKind,
} from "./final-acceptance.ts";
import {
  consumeDefinitionTraceabilityAgainstBaseline,
  isReqRowId,
  REQ_ROW_ID_LIST_PATTERN,
  type WholeScopeKnownMissingBaseline,
} from "../../../agentdev-workflow-case-open/scripts/lib/definition-traceability-gate.ts";
import {
  buildKnownGateArgContracts,
  evaluateGateAvailability,
  extractFlagValue,
  fail,
  GATE_ALTERNATIVE_ROUTES,
  MechanicalInputError,
  parseGateCliArgs,
  preValidateGateSpecWithContracts,
  runGatePreValidation,
  type CommandResult,
  type CommandSpec,
  type GateCommandSpec,
  type KnownArgContract,
} from "../lib/gate-execution.ts";

// 正規所有1点（agentdev-artifact-validation scripts/lib/gate-execution.ts）への再エクスポート。
// 入口の公開名と単体テストの import 名を維持する（supported lib interface 経由）。
export {
  evaluateGateAvailability,
  extractFlagValue,
  GATE_ALTERNATIVE_ROUTES,
  MechanicalInputError,
  resolveGateExecutablePath,
} from "../lib/gate-execution.ts";
export type {
  CommandResult,
  CommandSpec,
  GateAvailabilityRecord,
  GateCommandSpec,
  KnownArgContract,
} from "../lib/gate-execution.ts";

const USAGE = `usage: bun ./src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts --input <input.json> [--validate-input]
  --input           機械工程入力 JSON（phase、worktree_root、PR番号、品質ゲート実行仕様等）
  --validate-input  検証専用経路。入力 JSON の契約検証・既知 gate 引数契約検査・ゲート実行体の
                    存在確認のみを行い（worktree 作成・ゲート実行・git/gh 操作・管理対象ファイル
                    変更なし）、報告 JSON を stdout へ出力する（合格 0 / 不合格 1）`;

/** script が外部処理を呼び出す経路。単体テストでは偽 runner を注入する。 */
export interface MechanicalRunner {
  run(spec: CommandSpec): CommandResult;
  readTextFile(absolutePath: string): string;
  sleep(ms: number): void;
  exists(absolutePath: string): boolean;
  /** 台帳・終了判定記録の書出し（pre-merge 照合で使用）。未提供時は照合が成立しない。 */
  writeTextFile?(absolutePath: string, content: string): void;
  mkdirRecursive?(absolutePath: string): void;
  removeFile?(absolutePath: string): void;
  /** メインrepo root 解決（worktree 非依存。メインrepo の .git 絶対パスを返す）。 */
  gitCommonDir?(): string;
  /** 回収実行面（台帳回収・終了判定記録回収）で使用するファイル削除。未提供時は回収ステップを fail で報告する。 */
  deleteFile?(absolutePath: string): void;
}

/** full integrity suite の fail 1件あたりの由来分類記録（fail 単位の1:1対応。受理由件5・7）。 */
export interface IntegrityFailureOrigin {
  /** fail が発生した gate 名（integrityGates の GateCommandSpec.name と突合する）。 */
  gate: string;
  /** fail の識別子（テスト名、checker 名等の provenance。同一 gate 内で一意）。 */
  failureId: string;
  /** 由来分類。機械受理基準の4分類。pre-existing は baseline 再現確認記録、execution-form は規律適合再実行結果の採用記録を実体として必須とする。 */
  origin: "changed" | "pre-existing" | "execution-form" | "unknown";
  /** pre-existing 分類の baseline 再現確認（ワークツリー変更ゼロの baseline commit での同一 fail 再現確認。detached worktree 標準手順）。 */
  baselineReproduction?: {
    baselineCommit: string;
    method: "detached-worktree";
    sameFailureReproduced: boolean;
  };
  /** execution-form 分類の規律適合再実行結果の採用記録。当該実行結果を合格の根拠にせず、規律適合後の再実行結果を採用したことを示す実体。 */
  conformanceReexecution?: {
    /** 適合再実行の証跡所在（stdout/stderr 退避先等）。 */
    evidencePath: string;
    /** 適合再実行の終了コード（検証コマンド自体の生値。変換禁止）。 */
    exitCode: number;
    /** 適合再実行で fail が解消したか。解消しない場合は改めて由来分類し直すため、false は受理されない。 */
    resolvedAfterConformingRerun: boolean;
  };
  /** 既知欠陥登録（機械受理基準の記録一式の登録。PR 本文検証差分セクション）の所在参照。空参照は未登録として拒否する。 */
  registrationRef: string;
}

/** 1分割実行の実行記録（受理由件2・4・8・10の記録実体）。 */
export interface IntegritySuiteRunRecord {
  /** 分割の識別子（分割①②③等。一意）。 */
  split: string;
  /** 起動コマンド（./ prefix 付きパス指定）。 */
  command: string;
  /** 実行 cwd。 */
  cwd: string;
  /** 件数サマリー（Ran N tests across M files 等。受理由件4）。 */
  testCountSummary: string;
  /** 検証コマンド自体の終了コード（生値。変換禁止。受理由件8）。 */
  exitCode: number;
  /** 検査範囲（./ prefix 付き対象指定。環境差を含む実施範囲。受理由件10）。 */
  scope: string;
}

/**
 * full integrity suite の機械受理基準（QG-4 最終受入規範の受理由件10項目）に対応する
 * 検証結果記録の入力契約。boolean 申告ではなく記録実体を保持し、機械側は実体の
 * 存在・形式・件数突合を検証する（fail 全件の由来分類、分類レコードの形式、
 * 観測 fail 件数との1:1突合、正規ランナー構成、正規形実行、環境ラベル、baseline
 * 基準、ランナー版）。fail が 0 件の場合は省略可能。
 */
export interface IntegrityMachineAcceptanceRecord {
  /** fail 全件の由来分類（受理由件5）。fail 単位のレコード（1 fail = 1 レコード）。 */
  failureOrigins: readonly IntegrityFailureOrigin[];
  /** gate ごとの観測 fail 件数（件数突合の基準実体。受理由件4・5）。 */
  observedFailCounts: readonly { gate: string; failCount: number }[];
  /** 正規ランナー構成確認の記録実体（受理由件1。確認結果と判定した正規ランナー）。 */
  runnerConstitution: { confirmedRunner: string; basis: string };
  /** 正規形実行の記録実体（受理由件2。分割ごとに1レコード）。 */
  suiteRunRecords: readonly IntegritySuiteRunRecord[];
  /** 環境ラベルの記録実体（受理由件3。実行環境・junction 伝播状態・依存パッケージ状態の3要素）。 */
  environmentLabel: { runtime: string; junctionPropagation: string; dependencies: string };
  /** 由来判定の基準 baseline commit の明示（受理由件6。remediation 開始前の baseline commit）。 */
  baselineReferenceCommit: string;
  /** 実行ランナー版の記録（受理由件9）。 */
  runnerVersion: string;
}

/** 機械受理基準の検証で検出した違反。 */
export interface MachineAcceptanceViolation {
  code: string;
  gate?: string;
  failureId?: string;
  expected?: number;
  actual?: number;
}

/**
 * 検証義務に基づく試験範囲選択の入力契約（case-close 実行契約 REQ の最終検証
 * における検証義務に基づく試験範囲選択要件行の対応実体。repository top-level
 * traceability/ 配下 sidecar 参照）。
 * 検証義務がリポジトリ全体の試験を要求する対象では integrityGates による
 * full integrity suite の起動・機械受理が現行どおり必須であり、試験範囲を
 * 選択する case では選択した検証範囲の実行対象・結果・除外根拠の記録を必須と
 * する（実行義務の省略禁止。0 件実行の成功扱い禁止。根拠のない除外の禁止）。
 * 範囲選択と試験影響範囲判定の意味判断はモデルが担当し、本 script は宣言された
 * 記録の存在・形式・整合を決定的に検査する。恒久台帳は設けない。
 */
export interface VerificationScopeSelection {
  /** 範囲の種別。full-repository は検証義務がリポジトリ全体の試験を要求する対象。 */
  scopeKind: "full-repository" | "selected";
  /** 範囲選択の根拠（正規契約から導出した検証義務と選択理由の記録）。 */
  selectionBasis: string;
  /**
   * リポジトリ全体の試験の明示要求（利用者または正規契約による）の有無。
   * true の場合、selected への範囲縮小は選択機構の適用対象外として拒否する。
   */
  fullSuiteExplicitlyRequired?: boolean;
  /**
   * scopeKind が selected の場合の実行対象検証一覧（空配列は拒否）。
   * 変更対象と関連試験の対応づけ（relatesTo）を実体として要求する。
   */
  executedVerifications?: readonly {
    /** 実行した検証の識別（検証名・対象）。 */
    name: string;
    /** 実行の根拠となる検証義務の由来（正規契約上の根拠）。 */
    obligationBasis: string;
    /** 変更対象と当該検証の対応づけ（関連性の記録）。 */
    relatesTo: string;
    /** 実行結果（合格・不合格・実行形態の記録）。 */
    outcome: string;
  }[];
  /**
   * scopeKind が selected の場合の除外対象一覧（提供時）。各 exclusionBasis は
   * 正規契約上の根拠であり、根拠のない除外（無条件除外）は拒否する。
   */
  excludedVerifications?: readonly {
    /** 除外した検証の識別。 */
    name: string;
    /** 除外根拠（正規契約上の根拠。空は拒否）。 */
    exclusionBasis: string;
  }[];
  /**
   * 試験影響範囲判定の記録（テスト影響範囲検出 gate と変更誘発境界リスク分析の
   * 既存機構の適用拡大としての判定。新しい品質ゲート・恒久台帳を構成しない）。
   * 判定結果の記録は QG-4/完了条件照合の対象であり、判定できない場合の境界は
   * リポジトリ全体の試験へのフォールバックである。
   */
  impactDetection?: {
    /** 判定方法（正規契約から導出した検証義務に基づく判定の区分と導出経路）。 */
    method: string;
    /** 判定に適用した既存機構（テスト影響範囲検出 gate・変更誘発境界リスク分析等）。 */
    appliedMechanisms: readonly string[];
    /**
     * 影響範囲の判定ができず、リポジトリ全体の試験へフォールバックした場合 true。
     * true で scopeKind が selected の場合は矛盾として拒否する。
     */
    fellBackToFullRepository?: boolean;
  };
}

/** 機械受理判定の入力となる gate 実行結果（実際の実行から取得した実体）。 */
export interface IntegrityGateResult {
  name: string;
  exitCode: number;
}

/**
 * 契約状態記録・未追跡残存検査の入力契約。
 * 正規契約から導出した状態記録パスの範囲導出は意味判断としてモデルが担当し、
 * 本 script は与えられた範囲の commit 済み検証と、リポジトリ全体の未追跡残存の
 * 承認一覧突合を決定的に実行する。承認一覧は撤廃済みの承認一覧機構（ng-baseline）。撤廃後は承認一覧は空を正規入力とし
 * （category/check/file/evidence/count/provenance/reason の恒久承認記録）と同一の
 * 物理実体から、当該実行の対象エントリが渡される。script が承認を自動追加することはない。
 */
export interface ContractStateCheck {
  /** 正規契約から導出した、当該 Case 実行に関連する git 管理契約の状態記録パス（repoRoot 相対）。 */
  contractStatePaths: readonly string[];
  /** 未追跡残存の承認一覧エントリ（repoRoot 相対のパスまたはディレクトリ接頭辞）。 */
  approvalEntries: readonly string[];
  /** 帰属が機械判定できない検出の人間確認済み記録（path と確認根拠 basis の実体）。 */
  humanConfirmedPaths?: readonly { path: string; basis: string }[];
}

/** 契約状態記録・未追跡残存検査の判定結果（報告 JSON の diff.contractStateResidue 実体）。 */
export interface ContractStateResidueEvaluation {
  /** 導出済み状態記録パスすべてが commit 済み（porcelain 出力なし）であること。 */
  committed: boolean;
  /** 未コミットの契約状態記録（porcelain 出力のパス。検出時は完了扱いにしない）。 */
  uncommittedStateRecords: readonly string[];
  /** 承認一覧に基づく承認済み検出（承認記録として報告にとどめる）。 */
  approvedAllowances: readonly { path: string; entry: string }[];
  /** 人間確認済みの検出（確認根拠 basis 付きで記録）。 */
  humanConfirmed: readonly { path: string; basis: string }[];
  /** 帰属が機械判定できない検出（人間確認事項。確認なしに完了判定へ進めない）。 */
  humanConfirmationItems: readonly string[];
  /** リポジトリ全体の未追跡かつ gitignore 管理対象外の検出総数。 */
  untrackedTotal: number;
}

/** 終了操作完了後の回収指定（post-merge のみ。pre-merge では入力検証で拒否する）。 */
export interface ReclamationSection {
  /** 終了判定記録（.agentdev/close-acceptance/）の終了後回収。指定時のみ実行する。 */
  closeAcceptanceRecord?: {
    recordPath: string;
    terminalOperationCompleted: boolean;
  };
}

export interface CloseMechanicalInput {
  phase: "pre-merge" | "post-merge";
  worktreeRoot: string;
  repoRoot: string;
  branch: string;
  prNumber: number;
  /** 対象 Issue 番号（pre-merge で必須。終了判定記録の対象 Issue）。 */
  issueNumber?: number;
  /** Fresh issue_read revision (`updated_at`/Local frontmatter `updated_at`), never a git commit. */
  issueUpdatedAt?: string;
  issueBodyPath?: string;
  epicBodyPath?: string;
  epicChildStatusUpdates?: readonly { issue: number; status: PersistedStatus }[];
  mergeablePolling?: { intervalSeconds: number; maxAttempts: number };
  generateIndexesGate?: GateCommandSpec;
  autogenDerivedPaths?: readonly string[];
  traceabilityGate?: GateCommandSpec;
  /**
   * 対象 REQ 行の明示宣言。空配列は対象 REQ 行 0 件案件の正規の経路
   * の宣言であり、traceabilityKnownMissingBaseline の提供を必須とする。
   * 非空配列は受理しない（close 門の検査範囲は traceabilityGate spec の --req で宣言する）。
   */
  traceabilityReqIds?: readonly string[];
  /**
   * 空配列宣言（対象 REQ 行 0 件案件の正規の経路）で対照基準とする main baseline の
   * 既知欠落（識別子集合。main での全体実行の実測）。
   */
  traceabilityKnownMissingBaseline?: WholeScopeKnownMissingBaseline;
  integrityGates?: readonly GateCommandSpec[];
  integrityMachineAcceptance?: IntegrityMachineAcceptanceRecord;
  /**
   * 検証義務に基づく試験範囲選択の宣言（pre-merge で必須）。
   * full-repository では integrityGates による full integrity suite の起動・
   * 機械受理が現行どおり必須であり、selected では選択した検証範囲の実行対象・
   * 結果・除外根拠の記録を検査する。
   */
  verificationScope?: VerificationScopeSelection;
  cleanup?: { removeWorktree: boolean; removeBranch: string | null };
  acceptanceSubjectKind?: SubjectKind;
  acceptanceVerdicts?: readonly ConditionVerdict[];
  acceptanceCrossObligations?: readonly CrossObligation[];
  acceptanceEmptyBasis?: string;
  /** pre-merge（完了判定工程）で必須の契約状態記録・未追跡残存検査の入力。 */
  contractStateCheck?: ContractStateCheck;
  /** post-merge での終了判定記録回収。pre-merge では指定できない。 */
  reclamation?: ReclamationSection;
}

export interface StepRecord {
  name: string;
  status: "pass" | "warn" | "fail";
  detail: Record<string, unknown>;
}

export interface CloseMechanicalReport {
  result: {
    phase: "pre-merge" | "post-merge";
    exitCategory: "success" | "needs-judgment" | "failure";
    steps: readonly StepRecord[];
  };
  diff: Record<string, unknown>;
  warnings: readonly string[];
  proposal: Record<string, string>;
}

/** pre-merge 段階で必須の品質ゲート（省略禁止）。 */
export const REQUIRED_GATES_PRE_MERGE = [
  "generate_indexes",
  "traceability-check",
  "full-integrity-suite",
] as const;

/** post-merge 段階で必須のステップ（品質ゲートはマージ前に完了済み）。 */
export const REQUIRED_STEPS_POST_MERGE = [
  "post-merge-local-state-check",
  "cleanup-worktree-branch",
] as const;

/**
 * 既知 gate 引数契約（正規所有1点の構成から組み立てる。--req の受理パターンのみ
 * definition-traceability-gate の REQ_ROW_ID_LIST_PATTERN を注入する）。
 */
export const KNOWN_GATE_ARG_CONTRACTS: readonly KnownArgContract[] =
  buildKnownGateArgContracts(REQ_ROW_ID_LIST_PATTERN);

/**
 * 既知 gate 入力の事前検証。高価な検査の開始前に必須引数・対象・パス・許容値を
 * 検証し、不正値は検査を開始せず MechanicalInputError で拒否する。形状検査だけでなく
 * 下位引数の値（--req の範囲構文、許容集合外の値等）も拒否する。未知 flag は
 * 検証対象外とし、任意コマンドの汎用解釈器を作らない。
 */
export function preValidateGateSpec(spec: GateCommandSpec): void {
  preValidateGateSpecWithContracts(spec, KNOWN_GATE_ARG_CONTRACTS);
}

function parseArgs(argv: readonly string[]): { input: string; validateOnly: boolean } {
  return parseGateCliArgs(argv, USAGE);
}

/**
 * 検証専用経路（--validate-input）の実行。入力検証（validateInput）と既知 gate
 * 引数契約の事前検査（preValidateGateSpec）とゲート実行体の存在確認
 * （evaluateGateAvailability の exists 確認）のみを行い、worktree 作成・
 * ゲート実行・git/gh 操作・管理対象ファイルの変更を行わない（check モードの
 * 非破壊契約）。検証不合格（入力検証・引数契約の失敗を含む）は既存の
 * error: stderr + 終了コード 1 契約で失敗する。検証合格時は報告 JSON
 * （ok: true）を stdout へ出力して終了コード 0 を返す。
 */
export function runValidateInputOnly(
  validated: CloseMechanicalInput,
  exists: (absolutePath: string) => boolean,
): { ok: boolean; report: Record<string, unknown> } {
  const gates = [
    validated.generateIndexesGate,
    validated.traceabilityGate,
    ...(validated.integrityGates ?? []),
  ].filter((gate): gate is GateCommandSpec => gate != null);
  return runGatePreValidation("close_mechanical_steps", gates, KNOWN_GATE_ARG_CONTRACTS, exists);
}

/**
 * 試験範囲選択宣言の契約検証（fail-closed）。
 * - scopeKind は full-repository または selected
 * - selectionBasis は非空（範囲選択の根拠の記録を要求）
 * - fullSuiteExplicitlyRequired: true での selected 範囲縮小は選択機構の
 *   適用対象外として拒否する
 * - selected では実行対象検証一覧が非空（0 件実行の成功扱い禁止）、各実行対象に
 *   検証義務の由来・変更対象との対応づけ・実行結果を要求し、除外対象には正規
 *   契約上の根拠を要求する（根拠のない除外・無条件除外の禁止）
 * - full-repository では integrityGates による full integrity suite 起動が
 *   現行どおり必須である旨を validateInput の必須ゲート検査が担保する
 * - fellBackToFullRepository: true での selected 範囲は矛盾として拒否する
 *   （判定できない場合の境界はリポジトリ全体の試験へのフォールバック）
 */
export function validateVerificationScopeSelection(scope: VerificationScopeSelection): void {
  if (typeof scope !== "object" || scope === null || Array.isArray(scope)) {
    fail("input.verificationScope must be an object");
  }
  if (scope.scopeKind !== "full-repository" && scope.scopeKind !== "selected") {
    fail('input.verificationScope.scopeKind must be "full-repository" or "selected"');
  }
  if (!isNonEmptyString(scope.selectionBasis)) {
    fail("input.verificationScope.selectionBasis is required (selection and exclusion grounds are completion-criteria verification targets)");
  }
  if (
    scope.fullSuiteExplicitlyRequired === true &&
    scope.scopeKind !== "full-repository"
  ) {
    fail(
      "input.verificationScope.scopeKind must be full-repository when fullSuiteExplicitlyRequired is true (explicit full-suite requests are not subject to scope narrowing)",
    );
  }
  if (
    scope.impactDetection !== undefined &&
    scope.impactDetection.fellBackToFullRepository === true &&
    scope.scopeKind !== "full-repository"
  ) {
    fail(
      "input.verificationScope.scopeKind must be full-repository when impactDetection.fellBackToFullRepository is true (undeterminable impact detection falls back to the full repository suite)",
    );
  }
  if (scope.scopeKind === "selected") {
    if (!Array.isArray(scope.executedVerifications) || scope.executedVerifications.length === 0) {
      fail(
        "input.verificationScope.executedVerifications must be a non-empty array for a selected scope (zero-execution success is not allowed)",
      );
    }
    for (const verification of scope.executedVerifications) {
      if (typeof verification !== "object" || verification === null) {
        fail("input.verificationScope.executedVerifications entries must be objects");
      }
      for (const field of ["name", "obligationBasis", "relatesTo", "outcome"] as const) {
        if (!isNonEmptyString(verification[field])) {
          fail(
            `input.verificationScope.executedVerifications requires a non-empty ${field} (execution targets, obligation grounds, change-relevance mapping, and outcomes are required records)`,
          );
        }
      }
    }
    if (scope.excludedVerifications !== undefined) {
      if (!Array.isArray(scope.excludedVerifications)) {
        fail("input.verificationScope.excludedVerifications must be an array when provided");
      }
      for (const exclusion of scope.excludedVerifications) {
        if (typeof exclusion !== "object" || exclusion === null) {
          fail("input.verificationScope.excludedVerifications entries must be objects");
        }
        if (!isNonEmptyString(exclusion.name)) {
          fail("input.verificationScope.excludedVerifications requires a non-empty name");
        }
        if (!isNonEmptyString(exclusion.exclusionBasis)) {
          fail(
            "input.verificationScope.excludedVerifications requires a non-empty exclusionBasis (unconditional exclusions are not allowed)",
          );
        }
      }
    }
  }
  if (scope.impactDetection !== undefined) {
    const impact = scope.impactDetection;
    if (typeof impact !== "object" || impact === null || Array.isArray(impact)) {
      fail("input.verificationScope.impactDetection must be an object");
    }
    if (!isNonEmptyString(impact.method)) {
      fail("input.verificationScope.impactDetection.method is required (impact-range determination is a completion-criteria verification target)");
    }
    if (
      !Array.isArray(impact.appliedMechanisms) ||
      impact.appliedMechanisms.some((mechanism) => !isNonEmptyString(mechanism))
    ) {
      fail(
        "input.verificationScope.impactDetection.appliedMechanisms must be an array of non-empty strings (applied existing mechanisms are required records)",
      );
    }
    if (
      impact.fellBackToFullRepository !== undefined &&
      typeof impact.fellBackToFullRepository !== "boolean"
    ) {
      fail("input.verificationScope.impactDetection.fellBackToFullRepository must be a boolean");
    }
  }
}

/** 入力 JSON を検証する。必須品質ゲートの欠落（省略）は失敗とする。 */
export function validateInput(value: unknown): CloseMechanicalInput {
  if (typeof value !== "object" || value === null) fail("input must be a JSON object");
  const v = value as Record<string, unknown>;
  if (v.phase !== "pre-merge" && v.phase !== "post-merge") {
    fail('phase must be "pre-merge" or "post-merge"');
  }
  for (const field of ["worktreeRoot", "repoRoot", "branch"] as const) {
    if (typeof v[field] !== "string" || (v[field] as string).length === 0) {
      fail(`input.${field} is required`);
    }
  }
  if (typeof v.prNumber !== "number") fail("input.prNumber is required");
  if (!Number.isInteger(v.prNumber) || v.prNumber < 0) {
    fail("input.prNumber must be a non-negative integer (0 means the completion path has no pull request)");
  }
  const input = v as unknown as CloseMechanicalInput;
  if (v.reclamation != null) {
    if (input.phase === "pre-merge") {
      fail("input.reclamation is not allowed in pre-merge (reclamation runs only after the terminal operation)");
    }
    const reclamation = v.reclamation;
    if (typeof reclamation !== "object" || Array.isArray(reclamation)) {
      fail("input.reclamation must be an object");
    }
    const rec = reclamation as Record<string, unknown>;
    if (rec.closeAcceptanceRecord != null) {
      const record = rec.closeAcceptanceRecord;
      if (typeof record !== "object" || Array.isArray(record)) {
        fail("input.reclamation.closeAcceptanceRecord must be an object");
      }
      const r = record as Record<string, unknown>;
      if (typeof r.recordPath !== "string" || (r.recordPath as string).trim().length === 0) {
        fail("input.reclamation.closeAcceptanceRecord.recordPath is required");
      }
      if (typeof r.terminalOperationCompleted !== "boolean") {
        fail("input.reclamation.closeAcceptanceRecord.terminalOperationCompleted must be a boolean");
      }
    }
  }
  const reqIdsDeclared = v.traceabilityReqIds !== undefined;
  if (reqIdsDeclared) {
    if (!Array.isArray(v.traceabilityReqIds)) {
      fail("input.traceabilityReqIds must be an array (an empty array declares the zero-target regular path)");
    }
    for (const id of v.traceabilityReqIds as readonly unknown[]) {
      if (typeof id !== "string" || !isReqRowId(id)) {
        fail(`input.traceabilityReqIds contains an invalid requirement row id: ${String(id)}`);
      }
    }
    if ((v.traceabilityReqIds as readonly unknown[]).length > 0) {
      fail("input.traceabilityReqIds must be an empty array in close (the close gate scope is declared by the traceabilityGate spec; non-empty declarations are not supported)");
    }
    if (v.traceabilityKnownMissingBaseline == null) {
      fail("input.traceabilityKnownMissingBaseline is required when traceabilityReqIds declares the zero-target regular path (precondition verified before any gate execution)");
    }
    const declaredTraceabilityGate = v.traceabilityGate;
    if (declaredTraceabilityGate != null) {
      if (typeof declaredTraceabilityGate !== "object" || Array.isArray(declaredTraceabilityGate) ||
        !Array.isArray((declaredTraceabilityGate as GateCommandSpec).args)) {
        fail("input.traceabilityGate must contain command (string), args (string[]), cwd (string)");
      }
      const gateReqScope = extractFlagValue((declaredTraceabilityGate as GateCommandSpec).args, "--req");
      if (gateReqScope !== null) {
        fail(`the zero-target regular path requires a whole-scope traceability gate execution (--req must be absent; got: ${gateReqScope})`);
      }
    }
  }
  if (v.traceabilityKnownMissingBaseline !== undefined && !reqIdsDeclared) {
    fail("input.traceabilityKnownMissingBaseline is only allowed with an empty traceabilityReqIds declaration (zero-target regular path)");
  }
  if (v.traceabilityKnownMissingBaseline != null) {
    if (typeof v.traceabilityKnownMissingBaseline !== "object" || Array.isArray(v.traceabilityKnownMissingBaseline)) {
      fail("input.traceabilityKnownMissingBaseline must be an object");
    }
    const baseline = v.traceabilityKnownMissingBaseline as Record<string, unknown>;
    for (const key of ["missingImplementation", "missingVerification"] as const) {
      const ids = baseline[key];
      if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || !isReqRowId(id))) {
        fail(`input.traceabilityKnownMissingBaseline.${key} must be an array of REQ row ids`);
      }
      if (new Set(ids as readonly string[]).size !== (ids as readonly string[]).length) {
        fail(`input.traceabilityKnownMissingBaseline.${key} contains duplicate identifiers`);
      }
    }
  }
  if (input.phase === "pre-merge") {
    const missing: string[] = [];
    if (v.generateIndexesGate == null) missing.push("generate_indexes");
    if (v.traceabilityGate == null) missing.push("traceability-check");
    if (!Array.isArray(v.integrityGates) || v.integrityGates.length === 0) {
      missing.push("full-integrity-suite");
    }
    if (typeof v.issueBodyPath !== "string" || (v.issueBodyPath as string).length === 0) {
      missing.push("issue-body-extraction");
    }
    if (!isNonEmptyString(v.issueUpdatedAt)) {
      missing.push("issue-updated-at");
    }
    if (typeof v.issueNumber !== "number" || !Number.isInteger(v.issueNumber) || v.issueNumber < 1) {
      missing.push("target-issue-number");
    }
    if (v.contractStateCheck == null) {
      missing.push("contract-state-residue-check");
    }
    if (v.verificationScope == null) {
      missing.push("verification-scope-selection");
    }
    if (missing.length > 0) {
      fail(
        `required quality gates are missing from input (omission forbidden): ${missing.join(", ")}`,
      );
    }
    validateVerificationScopeSelection(v.verificationScope as VerificationScopeSelection);
  }
  const residue = v.contractStateCheck;
  if (residue != null) {
    if (typeof residue !== "object" || Array.isArray(residue)) {
      fail("input.contractStateCheck must be an object");
    }
    const check = residue as ContractStateCheck;
    const isPathList = (value: unknown) =>
      Array.isArray(value) && value.every((p) => typeof p === "string" && p.trim().length > 0);
    if (!isPathList(check.contractStatePaths)) {
      fail("input.contractStateCheck.contractStatePaths must be an array of non-empty strings");
    }
    if (!isPathList(check.approvalEntries)) {
      fail("input.contractStateCheck.approvalEntries must be an array of non-empty strings");
    }
    if (check.humanConfirmedPaths !== undefined) {
      const isConfirmedEntry = (entry: unknown) =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as { path?: unknown }).path === "string" &&
        ((entry as { path: string }).path).trim().length > 0 &&
        typeof (entry as { basis?: unknown }).basis === "string" &&
        ((entry as { basis: string }).basis).trim().length > 0;
      if (!Array.isArray(check.humanConfirmedPaths) || !check.humanConfirmedPaths.every(isConfirmedEntry)) {
        fail(
          "input.contractStateCheck.humanConfirmedPaths must be an array of { path, basis } entries",
        );
      }
    }
  }
  return input;
}


/**
 * 完了条件チェックボックスの機械的抽出（評価はモデルが担当する）。
 * 入力契約は LF 正規化済みの本文であり、CRLF は呼び出し側が
 * issueBodyPath 読取直後に LF へ正規化して渡す。
 * 各項目には本文内位置（1 始まり行番号）を保持し、母集団導出の個別対応付け
 * （条件本文と位置からの識別子導出）に使う。
 */
export interface CompletionCheckboxItem {
  text: string;
  checked: boolean;
  /** 抽出元本文（LF 正規化済み）内の 1 始まり行番号。 */
  line: number;
}

const COMPLETION_SECTION_HEADING_RE =
  /^(#{1,6})\s*(?:完了条件|完了基準|Acceptance Criteria|受け入れ条件|受入条件)(?:[・\s（(：:].*)?$/i;

export function extractCompletionCheckboxes(
  issueBody: string,
): { total: number; checked: number; items: readonly CompletionCheckboxItem[] } {
  const lines = issueBody.split("\n");
  const hasCompletionSection = (() => {
    let fenceMarker: string | null = null;
    for (const rawLine of lines) {
      if (rawLine === undefined) continue;
      const trimmed = rawLine.trimStart();
      const fenceMatch = trimmed.match(/^(```+|~~~+)/);
      if (fenceMatch) {
        const marker = fenceMatch[1]?.[0];
        if (marker !== undefined) {
          if (fenceMarker === null) fenceMarker = marker;
          else if (fenceMarker === marker) fenceMarker = null;
        }
        continue;
      }
      if (fenceMarker !== null) continue;
      if (COMPLETION_SECTION_HEADING_RE.test(trimmed)) return true;
    }
    return false;
  })();

  const items: CompletionCheckboxItem[] = [];
  let fenceMarker: string | null = null;
  let completionSectionLevel: number | null = null;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (line === undefined) continue;
    const trimmed = line.trimStart();
    const fenceMatch = trimmed.match(/^(```+|~~~+)/);
    if (fenceMatch) {
      const marker = fenceMatch[1]?.[0];
      if (marker !== undefined) {
        if (fenceMarker === null) fenceMarker = marker;
        else if (fenceMarker === marker) fenceMarker = null;
      }
      continue;
    }
    if (fenceMarker !== null) continue;

    if (hasCompletionSection) {
      const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch && headingMatch[1]) {
        const level = headingMatch[1].length;
        if (COMPLETION_SECTION_HEADING_RE.test(trimmed)) {
          completionSectionLevel = level;
        } else if (completionSectionLevel !== null && level <= completionSectionLevel) {
          completionSectionLevel = null;
        }
        continue;
      }
      if (completionSectionLevel === null) continue;
    }

    const match = line.match(/^\s*-\s+\[([ xX])\]\s+(.*)$/);
    if (!match) continue;
    items.push({
      text: (match[2] ?? "").trim(),
      checked: match[1] !== " ",
      line: index + 1,
    });
  }
  return { total: items.length, checked: items.filter((i) => i.checked).length, items };
}

/**
 * 正規完了条件の個別識別子（条件本文と本文内位置の両方から決定的に導出）。
 * 判定入力（ConditionVerdict.conditionId）との対応付けはこの識別子で行い、
 * 条件数の突合だけでは個別対応しない（A-12）。識別子は本文の文言・位置の
 * いずれかが変われば変わるため、変更前の完了条件へ紐付いた判定（stale 判定）は
 * 現行の識別子集合に現れず、受入側で拒否される。恒久台帳は設けない
 * （A-12 固定制約。識別子は常に正規本文から再導出可能）。
 */
export function deriveCompletionConditionId(text: string, line: number): string {
  const digest = createHash("sha256").update(`${line}\u0000${text}`, "utf8").digest("hex");
  return `cond-${String(line).padStart(3, "0")}-${digest.slice(0, 16)}`;
}

/**
 * 完了条件チェックボックス抽出の結果から受入評価の母集団を導出する
 * （抽出フェーズが母集団導出を兼ねる）。抽出失敗は extractionSucceeded: false とし、空の抽出を
 * 「条件なし」へ変換しない（0 件抽出は emptyBasis を根拠に主張される）。
 * 完了条件チェックボックスはすべて必須完了条件であるため、総数を必須数として
 * 扱う。母集団は正規の各完了条件を識別子（条件本文・位置から導出）で個別に
 * 保持し、判定入力との対応照合（欠落・重複・無関係・stale 判定の拒否）に使う。
 * 実行担当の報告（照合入力）からは作らない。
 */
export function deriveAcceptancePopulation(
  extraction: { total: number; items: readonly { text: string; line: number }[] } | null,
  emptyBasis?: string,
): ConditionPopulation {
  if (extraction === null) {
    return {
      extractionSucceeded: false,
      contractConditionCount: null,
      contractRequiredCount: null,
    };
  }
  const conditions: ContractConditionIdentity[] = extraction.items.map((item) => ({
    id: deriveCompletionConditionId(item.text, item.line),
    text: item.text,
    line: item.line,
    required: true,
  }));
  return {
    extractionSucceeded: true,
    contractConditionCount: extraction.total,
    contractRequiredCount: extraction.total,
    contractRequiredConditionIds: conditions.map((condition) => condition.id),
    contractConditions: conditions,
    emptyBasis: extraction.total === 0 ? emptyBasis : undefined,
  };
}

/** repoRoot 相対パスの正規化（区切り統一・先頭 ./ と末尾 / の除去）。 */
function normalizeRelPath(value: string): string {
  return value
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/\/+$/, "");
}

function isUnderPath(candidate: string, base: string): boolean {
  return candidate === base || candidate.startsWith(`${base}/`);
}

/**
 * 終了判定記録の書出し・回収に使用する I/O 注入（書込み・ディレクトリ作成・
 * メインrepo root 解決を含む）。未提供時は書出しが成立しない。
 */
interface CloseAcceptanceRecordIo {
  exists(absolutePath: string): boolean;
  readTextFile(absolutePath: string): string;
  writeTextFile(absolutePath: string, content: string): void;
  mkdirRecursive(absolutePath: string): void;
  gitCommonDir(): string;
}

/** 終了判定記録の回収実行面（削除を加えた I/O 注入）。 */
interface CloseAcceptanceRecordReclamationIo extends CloseAcceptanceRecordIo {
  deleteFile(absolutePath: string): void;
}

/** 終了判定記録回収の結果。 */
export interface CloseAcceptanceReclamationResult {
  status: "reclaimed" | "record-missing" | "retained";
  recordPath: string;
}

/**
 * 終了判定記録を回収する（終了操作完了後の保持期間契約に従う）。完了申告なしの
 * 回収要求は保持として返し削除しない（fail-closed）。回収対象は指定された判定
 * 記録ファイルに限定し、存在しない記録への再回収は冪等に record-missing を返す。
 */
export function reclaimCloseAcceptanceRecord(
  io: Pick<CloseAcceptanceRecordReclamationIo, "exists" | "deleteFile">,
  input: { recordPath: string; terminalOperationCompleted: boolean },
): CloseAcceptanceReclamationResult {
  if (typeof input !== "object" || input === null) {
    throw new MechanicalInputError("close acceptance reclamation input must be an object");
  }
  if (typeof input.recordPath !== "string" || input.recordPath.trim().length === 0) {
    throw new MechanicalInputError("recordPath is required");
  }
  if (typeof input.terminalOperationCompleted !== "boolean") {
    throw new MechanicalInputError("terminalOperationCompleted must be a boolean declaration of the terminal operation completion");
  }
  if (!input.terminalOperationCompleted) {
    return { status: "retained", recordPath: input.recordPath };
  }
  if (!io.exists(input.recordPath)) {
    return { status: "record-missing", recordPath: input.recordPath };
  }
  io.deleteFile(input.recordPath);
  if (io.exists(input.recordPath)) {
    throw new MechanicalInputError(`reclamation readback found retained record: ${input.recordPath}`);
  }
  return { status: "reclaimed", recordPath: input.recordPath };
}

/**
 * メインrepo root を解決する（worktree cwd でもメインrepo の .git を指す
 * gitCommonDir から導出）。worktree 非依存の終了判定記録配置に使用する。
 */
function resolveMainRepoRoot(io: CloseAcceptanceRecordIo): string {
  const commonDir = io.gitCommonDir().trim();
  if (!isNonEmptyString(commonDir)) {
    throw new MechanicalInputError("git rev-parse --path-format=absolute --git-common-dir returned an empty value");
  }
  const root = path.dirname(commonDir);
  if (root === commonDir) {
    throw new MechanicalInputError(`could not derive main repo root from the git common dir: ${commonDir}`);
  }
  return root;
}

/**
 * porcelain エントリパスの正規化（区切り統一・先頭 ./ と末尾 / の除去）。
 * 自己終了判定記録の一致判定で FS 正規化相当の比較に使用する。
 */
function normalizeObservationPath(value: string): string {
  return value.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/+$/, "");
}

/**
 * 必須完了条件の評価結果（変更後の正規完了判定。旧台帳照合の結果は含まない）。
 * 終了判定記録の判定内容として書き出す。
 */
export interface CloseAcceptanceRecordJudgment {
  /** 受入評価が確定したか。provisional 書出し（受理なし・前回記録無効化）は false。 */
  determined: boolean;
  /** close 可否（determined 時のみ確定する）。 */
  closeAllowed?: boolean;
  /** 受入評価の母集団の空状態区分。 */
  populationState?: string;
  /** close 拒否理由となった必須未達の条件 ID。 */
  blockingUnmet?: readonly string[];
}

export interface CloseAcceptanceRecord {
  issueNumber: number;
  /** GitHub/Local issue_read が返す対象 Issue の updated_at。git commit SHAではない。 */
  targetRevision: string;
  generatedAt: string;
  accepted: boolean;
  /** 判定内容（必須完了条件の評価結果）。 */
  judgment: CloseAcceptanceRecordJudgment;
}


function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** 終了判定記録の保存場所（main repo root 固定・worktree 非依存）。 */
export function resolveCloseAcceptanceRecordPath(mainRepoRoot: string, issueNumber: number): string {
  const root = mainRepoRoot.replace(/[\\/]+$/, "");
  if (root.length === 0) throw new MechanicalInputError("mainRepoRoot is required");
  if (!Number.isInteger(issueNumber) || issueNumber < 1) {
    throw new MechanicalInputError("issueNumber must be a positive integer");
  }
  return path.join(root, ".agentdev", "close-acceptance", `issue-${String(issueNumber).padStart(4, "0")}.json`);
}

/**
 * pre-merge-local-state-check における機械自身の終了判定記録の特定実体除外。
 * 書出し元と同一の解決（resolveMainRepoRoot + resolveCloseAcceptanceRecordPath）で
 * 対象 Issue の記録パスを導出し、worktree 相対・`/` 正規化の relative と
 * porcelain 省略形の実在確認に使う絶対パス absolute を返す。
 * worktreeRoot==main root 構成（Epic 最終close等）でのみ porcelain に現れる自己出力による
 * dirty 循環を除去するものであり、解決不能な場合（対象 Issue 番号の不正・gitCommonDir 未提供・
 * 解決失敗・worktree 外の記録）は除外を適用しない（fail-closed。他の未コミット検出は緩めない）。
 */
function resolveSelfAcceptanceRecordForLocalStateCheck(
  input: CloseMechanicalInput,
  runner: MechanicalRunner,
  worktreeCwd: string,
): { relative: string; absolute: string } | null {
  const issueNumber = input.issueNumber;
  if (typeof issueNumber !== "number" || !Number.isInteger(issueNumber) || issueNumber < 1) {
    return null;
  }
  let recordPath: string;
  try {
    recordPath = resolveCloseAcceptanceRecordPath(resolveMainRepoRoot(requireRunnerLedgerIo(runner)), issueNumber);
  } catch {
    return null;
  }
  const relative = path.relative(worktreeCwd, recordPath).replace(/\\/g, "/");
  if (relative.length === 0 || relative === ".." || relative.startsWith("../")) {
    return null;
  }
  return { relative, absolute: recordPath };
}

/**
 * porcelain エントリと自己終了判定記録の一致判定（ファイル形とディレクトリ省略形の双方）。
 * 実 git の porcelain は完全未追跡ディレクトリを `?? dir/`（省略形）で出力するため、
 * ファイル形の完全一致だけでは実行時に一致しない。省略形行は、正規化した記録パスが
 * 省略形ディレクトリの subtree に含まれ、かつ記録が実在する場合に限り同一実体の観測として
 * 扱う（実在確認のない省略形の包含除外をしない fail-closed）。
 */
function matchesSelfAcceptanceRecordEntry(
  entry: string,
  selfAcceptanceRecord: { relative: string; absolute: string },
  existsRecord: (absolutePath: string) => boolean,
): boolean {
  const rawEntryPath = porcelainEntryPath(entry);
  const entryPath = normalizeObservationPath(rawEntryPath);
  if (entryPath.length === 0) return false;
  if (entryPath === selfAcceptanceRecord.relative) return true;
  if (!rawEntryPath.endsWith("/")) return false;
  return (
    selfAcceptanceRecord.relative.startsWith(`${entryPath}/`) &&
    existsRecord(selfAcceptanceRecord.absolute)
  );
}

/** porcelain 行（`XY <path>` 形）からパス部分を取り出す。 */
function porcelainEntryPath(line: string): string {
  return line.length > 3 ? line.slice(3) : "";
}

/** 終了判定記録の直列化（Design 様式: 対象Issue番号・判定対象版・判定生成時刻・判定内容）。 */
export function serializeCloseAcceptanceRecord(record: CloseAcceptanceRecord): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}

interface CloseAcceptanceRecordWrite {
  path: string | null;
  record: CloseAcceptanceRecord | null;
  written: boolean;
  error: string | null;
}

function writeCloseAcceptanceRecord(
  input: CloseMechanicalInput,
  runner: MechanicalRunner,
  accepted: boolean,
  judgment: CloseAcceptanceRecordJudgment,
): CloseAcceptanceRecordWrite {
  const issueNumber = input.issueNumber;
  if (typeof issueNumber !== "number" || !Number.isInteger(issueNumber) || issueNumber < 1) {
    return {
      path: null,
      record: null,
      written: false,
      error: "input.issueNumber is missing or invalid",
    };
  }
  if (!isNonEmptyString(input.issueUpdatedAt)) {
    return {
      path: null,
      record: null,
      written: false,
      error: "the current Issue updated_at revision is missing",
    };
  }
  let record: CloseAcceptanceRecord | null = null;
  let recordPath: string | null = null;
  try {
    const recordIo = requireRunnerLedgerIo(runner);
    const mainRepoRoot = resolveMainRepoRoot(recordIo);
    recordPath = resolveCloseAcceptanceRecordPath(mainRepoRoot, issueNumber);
    record = {
      issueNumber,
      targetRevision: input.issueUpdatedAt,
      generatedAt: new Date().toISOString(),
      accepted,
      judgment,
    };
    recordIo.mkdirRecursive(path.dirname(recordPath));
    recordIo.writeTextFile(recordPath, serializeCloseAcceptanceRecord(record));
    return { path: recordPath, record, written: true, error: null };
  } catch (error) {
    let invalidationError: string | null = null;
    if (!accepted && recordPath !== null) {
      try {
        if (runner.exists(recordPath)) {
          if (runner.removeFile === undefined) {
            throw new MechanicalInputError("runner does not provide removeFile to invalidate an old acceptance record");
          }
          runner.removeFile(recordPath);
        }
      } catch (removeError) {
        invalidationError = `old acceptance record invalidation failed: ${String(removeError)}`;
      }
    }
    return {
      path: recordPath,
      record,
      written: false,
      error: [
        `close acceptance record ${accepted ? "finalization" : "invalidation"} failed: ${String(error)}`,
        invalidationError,
      ].filter((entry): entry is string => entry !== null).join("; "),
    };
  }
}

/**
 * 終了判定記録の accepted 書出し条件（変更後の正規完了判定）。
 * 受入評価（必須完了条件の評価結果）の確定・許可に加え、契約状態記録の
 * コミット済み検査・未追跡残存検査（diff.contractStateResidue）と機械受理
 * （full integrity suite の受理判定 diff.integrityMachineAcceptance）の成立を
 * 明示消費する。exitCategory success は全 step の pass を含むため residue
 * step の fail も含めて拒否するが、residue 判定と機械受理の消費はここで
 * 明示的に行う（契約状態記録・未追跡残存検査・機械受理基準が終了判定記録の
 * 受理条件として失われない。対応関係は repository top-level traceability/ 配下 sidecar を参照）。
 * PR を伴わない完了構成（mergeable-polling が N/A pass の構成）では merge 前提
 * 確認は適用されないため、この条件は merge 前提の成立を要求しない。
 */
function isCloseAcceptanceReady(report: CloseMechanicalReport): boolean {
  if (report.result.phase !== "pre-merge" || report.result.exitCategory !== "success") return false;
  const evaluation = report.diff.acceptanceEvaluation as AcceptanceEvaluationReport | undefined;
  if (evaluation?.determined !== true || evaluation.closeAllowed !== true) return false;
  const residue = report.diff.contractStateResidue as
    | { committed?: boolean; humanConfirmationItems?: readonly string[] }
    | undefined;
  if (residue?.committed !== true || (residue.humanConfirmationItems?.length ?? 0) > 0) return false;
  const machineAcceptance = report.diff.integrityMachineAcceptance as
    | { accepted?: boolean }
    | undefined;
  if (machineAcceptance?.accepted !== true) return false;
  return true;
}

/**
 * 契約状態記録・未追跡残存検査の決定的判定。
 * stateRecordStatus は `git status --porcelain -- <状態記録パス群>`（repoRoot 実行）の
 * stdout、untrackedListing は `git ls-files --others --exclude-standard`（repoRoot 実行）の
 * stdout である。検出は (1) 状態記録パス配下＝当該 Case 由来の未コミット記録、
 * (2) 承認一覧一致＝承認済み、(3) 人間確認済み記録一致、(4) それ以外＝帰属が機械判定
 * できない検出（人間確認事項）に分類する。検査の承認を自動追加しない。
 */
export function evaluateContractStateResidue(
  check: ContractStateCheck,
  stateRecordStatus: string,
  untrackedListing: string,
): ContractStateResidueEvaluation {
  const statePaths = check.contractStatePaths.map(normalizeRelPath).filter((p) => p.length > 0);
  const approvalEntries = check.approvalEntries.map(normalizeRelPath).filter((p) => p.length > 0);
  const confirmedBasis = new Map<string, string>();
  for (const entry of check.humanConfirmedPaths ?? []) {
    confirmedBasis.set(normalizeRelPath(entry.path), entry.basis);
  }
  const uncommittedStateRecords: string[] = [];
  for (const line of stateRecordStatus.split("\n")) {
    if (line.trim().length === 0) continue;
    const recordPath = normalizeRelPath(line.trim().slice(3));
    if (recordPath.length > 0) uncommittedStateRecords.push(recordPath);
  }
  const approvedAllowances: { path: string; entry: string }[] = [];
  const humanConfirmed: { path: string; basis: string }[] = [];
  const humanConfirmationItems: string[] = [];
  let untrackedTotal = 0;
  for (const line of untrackedListing.split("\n")) {
    const detection = normalizeRelPath(line);
    if (detection.length === 0) continue;
    untrackedTotal += 1;
    if (statePaths.some((p) => isUnderPath(detection, p))) continue;
    const approval = approvalEntries.find((entry) => isUnderPath(detection, entry));
    if (approval !== undefined) {
      approvedAllowances.push({ path: detection, entry: approval });
      continue;
    }
    const basis = confirmedBasis.get(detection);
    if (basis !== undefined) {
      humanConfirmed.push({ path: detection, basis });
      continue;
    }
    humanConfirmationItems.push(detection);
  }
  return {
    committed: uncommittedStateRecords.length === 0,
    uncommittedStateRecords,
    approvedAllowances,
    humanConfirmed,
    humanConfirmationItems,
    untrackedTotal,
  };
}

/** 報告 JSON に含める受入評価の結果（母集団・判定・拒否理由）。 */
export interface AcceptanceEvaluationReport {
  determined: boolean;
  population: ConditionPopulation;
  closeAllowed?: boolean;
  populationState?: string;
  violations?: unknown;
  blockingUnmet?: readonly string[];
  blockingCrossObligations?: readonly string[];
}

/**
 * full integrity suite の fail に対する機械受理基準（QG-4 最終受入規範の受理由件10項目）
 * の記録完備を検証する。boolean や申告フラグに依存せず、記録実体の存在・形式・件数突合を
 * 検証する。規範が合格として認める結果（記録実体完備・由来不明 0・既知欠陥登録済みで
 * pre-existing 分類済み fail を含む）を合格として扱い、機械受理基準の記録欠落、由来不明
 * fail の残存、未登録の既知欠陥を合格の根拠にする結果を fail-closed で拒否する。
 * 検証ランナーの非ゼロ終了コードを成功へ変換せず、分類記録の検証は終了コードの変換では
 * なく独立の判定層として重ねる。
 */
export function evaluateIntegrityMachineAcceptance(
  record: IntegrityMachineAcceptanceRecord | undefined,
  gateResults: readonly IntegrityGateResult[],
): { accepted: boolean; violations: readonly MachineAcceptanceViolation[] } {
  const failedGates = gateResults.filter((g) => g.exitCode !== 0);
  const recordMissing =
    typeof record !== "object" ||
    record === null ||
    !Array.isArray(record.failureOrigins) ||
    !Array.isArray(record.observedFailCounts) ||
    !Array.isArray(record.suiteRunRecords);
  if (recordMissing) {
    if (failedGates.length > 0) {
      return { accepted: false, violations: [{ code: "machine-acceptance-record-missing" }] };
    }
    return { accepted: true, violations: [] };
  }
  const violations: MachineAcceptanceViolation[] = [];
  const executedGateNames = new Set(gateResults.map((g) => g.name));
  const failedGateNames = new Set(failedGates.map((g) => g.name));

  // 観測 fail 件数（件数突合の基準実体。受理由件4）の形式検証。
  const failCountByGate = new Map<string, number>();
  for (const observed of record.observedFailCounts) {
    const valid =
      typeof observed === "object" &&
      observed !== null &&
      typeof observed.gate === "string" &&
      observed.gate.length > 0 &&
      typeof observed.failCount === "number" &&
      Number.isInteger(observed.failCount) &&
      observed.failCount >= 0;
    if (!valid) {
      violations.push({
        code: "observed-fail-count-invalid",
        gate: typeof (observed as { gate?: unknown })?.gate === "string" ? (observed as { gate: string }).gate : undefined,
      });
      continue;
    }
    if (failCountByGate.has(observed.gate)) {
      violations.push({ code: "observed-fail-count-duplicate", gate: observed.gate });
      continue;
    }
    failCountByGate.set(observed.gate, observed.failCount);
  }

  // gate 実行結果との実体突合: 非ゼロ終了 gate は観測 fail 件数を必要とし、
  // ゼロ終了 gate への fail 件数付与は矛盾として拒否する。
  for (const gate of failedGates) {
    const failCount = failCountByGate.get(gate.name);
    if (failCount === undefined || failCount < 1) {
      violations.push({ code: "uncovered-failure-origin", gate: gate.name });
    }
  }
  for (const [gate, failCount] of failCountByGate) {
    if (!executedGateNames.has(gate)) {
      violations.push({ code: "observed-fail-count-for-unexecuted-gate", gate });
    } else if (!failedGateNames.has(gate) && failCount > 0) {
      violations.push({
        code: "fail-count-conflicts-with-passing-gate",
        gate,
        expected: 0,
        actual: failCount,
      });
    }
  }

  // fail 単位の分類完備（受理由件5）。1 gate 内の fail 全件に1:1の分類レコードを
  // 要求し、由来不明・未分類の fail 残存は拒否する。
  const originCountByGate = new Map<string, number>();
  const seenOrigins = new Set<string>();
  for (const origin of record.failureOrigins) {
    if (typeof origin !== "object" || origin === null || typeof origin.gate !== "string" || origin.gate.length === 0) {
      violations.push({ code: "failure-origin-record-invalid" });
      continue;
    }
    originCountByGate.set(origin.gate, (originCountByGate.get(origin.gate) ?? 0) + 1);
    const key = `${origin.gate}::${String(origin.failureId)}`;
    if (
      typeof origin.failureId !== "string" ||
      origin.failureId.length === 0 ||
      seenOrigins.has(key)
    ) {
      violations.push({
        code: seenOrigins.has(key) ? "duplicate-failure-origin" : "failure-origin-record-invalid",
        gate: origin.gate,
        failureId: typeof origin.failureId === "string" ? origin.failureId : undefined,
      });
      if (seenOrigins.has(key)) continue;
    }
    seenOrigins.add(key);
    if (!executedGateNames.has(origin.gate)) {
      violations.push({ code: "failure-origin-for-unexecuted-gate", gate: origin.gate });
    } else if (!failedGateNames.has(origin.gate)) {
      violations.push({
        code: "failure-origin-conflicts-with-passing-gate",
        gate: origin.gate,
        failureId: origin.failureId,
      });
    }
    if (
      origin.origin !== "changed" &&
      origin.origin !== "pre-existing" &&
      origin.origin !== "execution-form" &&
      origin.origin !== "unknown"
    ) {
      violations.push({
        code: "failure-origin-classification-invalid",
        gate: origin.gate,
        failureId: origin.failureId,
      });
    }
    if (origin.origin === "unknown") {
      violations.push({ code: "unknown-origin-failure-remains", failureId: origin.failureId });
    }
    if (origin.origin === "changed") {
      violations.push({ code: "changed-origin-failure-not-accepted", failureId: origin.failureId });
    }
    if (origin.origin === "pre-existing") {
      const reproduction = origin.baselineReproduction;
      if (
        typeof reproduction !== "object" ||
        reproduction === null ||
        reproduction.method !== "detached-worktree" ||
        reproduction.sameFailureReproduced !== true ||
        typeof reproduction.baselineCommit !== "string" ||
        reproduction.baselineCommit.length === 0
      ) {
        violations.push({
          code: "pre-existing-baseline-reproduction-missing",
          failureId: origin.failureId,
        });
      }
    }
    if (origin.origin === "execution-form") {
      const reexecution = origin.conformanceReexecution;
      if (
        typeof reexecution !== "object" ||
        reexecution === null ||
        typeof reexecution.evidencePath !== "string" ||
        reexecution.evidencePath.length === 0 ||
        typeof reexecution.exitCode !== "number" ||
        reexecution.exitCode !== 0 ||
        reexecution.resolvedAfterConformingRerun !== true
      ) {
        violations.push({
          code: "execution-form-reexecution-not-adopted",
          failureId: origin.failureId,
        });
      }
    }
    if (typeof origin.registrationRef !== "string" || origin.registrationRef.length === 0) {
      violations.push({ code: "unregistered-known-defect", failureId: origin.failureId });
    }
  }

  // 件数突合（受理由件4・5）: fail 総数と分類レコード数の gate 単位の一致。
  const reconciledGates = new Set([...failCountByGate.keys(), ...originCountByGate.keys()]);
  for (const gate of reconciledGates) {
    const observed = failCountByGate.get(gate);
    const classified = originCountByGate.get(gate) ?? 0;
    if (observed !== undefined && observed !== classified) {
      violations.push({
        code: "failure-origin-count-mismatch",
        gate,
        expected: observed,
        actual: classified,
      });
    }
  }

  // 記録実体の存在・形式検証（受理由件1・2・3・6・9・10。boolean 申告ではなく実体）。
  const constitution = record.runnerConstitution;
  if (
    typeof constitution !== "object" ||
    constitution === null ||
    typeof constitution.confirmedRunner !== "string" ||
    constitution.confirmedRunner.length === 0 ||
    typeof constitution.basis !== "string" ||
    constitution.basis.length === 0
  ) {
    violations.push({ code: "record-missing:runner-constitution" });
  }
  if (record.suiteRunRecords.length === 0) {
    violations.push({ code: "record-missing:standard-form-execution" });
  }
  const seenSplits = new Set<string>();
  for (const run of record.suiteRunRecords) {
    const valid =
      typeof run === "object" &&
      run !== null &&
      typeof run.split === "string" &&
      run.split.length > 0 &&
      !seenSplits.has(run.split) &&
      typeof run.command === "string" &&
      run.command.length > 0 &&
      typeof run.cwd === "string" &&
      run.cwd.length > 0 &&
      typeof run.testCountSummary === "string" &&
      run.testCountSummary.length > 0 &&
      typeof run.exitCode === "number" &&
      typeof run.scope === "string" &&
      run.scope.length > 0;
    if (!valid) {
      violations.push({
        code: seenSplits.has(String((run as IntegritySuiteRunRecord | null)?.split))
          ? "duplicate-suite-run-record"
          : "suite-run-record-invalid",
      });
      continue;
    }
    seenSplits.add(run.split);
  }
  const label = record.environmentLabel;
  if (
    typeof label !== "object" ||
    label === null ||
    typeof label.runtime !== "string" ||
    label.runtime.length === 0 ||
    typeof label.junctionPropagation !== "string" ||
    label.junctionPropagation.length === 0 ||
    typeof label.dependencies !== "string" ||
    label.dependencies.length === 0
  ) {
    violations.push({ code: "record-missing:environment-label" });
  }
  if (typeof record.baselineReferenceCommit !== "string" || record.baselineReferenceCommit.length === 0) {
    violations.push({ code: "record-missing:baseline-reference-commit" });
  }
  if (typeof record.runnerVersion !== "string" || record.runnerVersion.length === 0) {
    violations.push({ code: "record-missing:runner-version" });
  }
  return { accepted: violations.length === 0, violations };
}

/**
 * 報告 JSON から終了操作（issue_close、Epic 終了、Wave クローズ）の実行可否を
 * 決定的に判定する。既存終了経路（case-close STEP-5、E1〜E6）が消費する gate
 * であり、受入評価の拒否・未確定は終了操作の前提を満たさない。判定は変更後の
 * 正規完了判定（必須完了条件の評価結果）と契約状態記録・未追跡残存検査
 * （diff.contractStateResidue）の明示消費で構成する（機械受理不成立時は
 * permitted=false で終了操作を実行しない）。
 */
export function isCloseOperationPermitted(
  report: CloseMechanicalReport,
): { permitted: boolean; reason?: string } {
  const evaluation = report.diff.acceptanceEvaluation as
    | AcceptanceEvaluationReport
    | undefined;
  if (evaluation === undefined || evaluation.determined !== true) {
    return { permitted: false, reason: "acceptance-evaluation-undetermined" };
  }
  if (evaluation.closeAllowed !== true) {
    return { permitted: false, reason: "acceptance-denied" };
  }
  const residue = report.diff.contractStateResidue as
    | { committed?: boolean; humanConfirmationItems?: readonly string[] }
    | undefined;
  if (residue?.committed !== true || (residue.humanConfirmationItems?.length ?? 0) > 0) {
    return { permitted: false, reason: "contract-state-residue-unresolved" };
  }
  const failedOtherGate = report.result.steps.some(
    (step) => step.status === "fail" && step.name !== "close-acceptance-record",
  );
  if (failedOtherGate) return { permitted: false, reason: "mechanical-failure" };
  if (report.result.exitCategory !== "success") {
    return { permitted: false, reason: "mechanical-failure" };
  }
  const record = report.diff.closeAcceptanceRecord as
    | { accepted?: boolean; written?: boolean }
    | undefined;
  if (record?.accepted !== true || record.written !== true) {
    return { permitted: false, reason: "close-acceptance-record-not-accepted" };
  }
  return { permitted: true };
}

/**
 * 実行構成表から現在 Wave を特定する（投入順序に依存しない決定的導出）。
 * 現在 Wave は非終端（pending）行を含む最小 Wave 番号。全行が終端状態の場合は
 * null（反復完遂）。
 */
export function deriveCurrentWave(
  body: string,
): { currentWave: number | null; waves: readonly { wave: number; total: number; terminal: number }[] } {
  const rowLinePattern = /^\|\s*(\d+)\s*\|\s*#\d+\s*\|/;
  const waveStats = new Map<number, { total: number; terminal: number }>();
  for (const line of body.split("\n")) {
    const match = line.match(rowLinePattern);
    if (!match) continue;
    const wave = Number(match[1]);
    const cells = line.split("|");
    const statusIndex = cells.length - 2;
    const parsed = parseStatusCell(cells[statusIndex] ?? "");
    if (!parsed) continue;
    const stat = waveStats.get(wave) ?? { total: 0, terminal: 0 };
    stat.total += 1;
    if (parsed.status !== "pending") stat.terminal += 1;
    waveStats.set(wave, stat);
  }
  const waves = [...waveStats.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([wave, stat]) => ({ wave, total: stat.total, terminal: stat.terminal }));
  const current = waves.find((w) => w.terminal < w.total);
  return { currentWave: current ? current.wave : null, waves };
}

/** Epic 実行構成表の子状態更新を適用した本文候補を生成する（書込みはモデルが行う）。 */
export function applyEpicChildStatusUpdates(
  body: string,
  updates: readonly { issue: number; status: PersistedStatus }[],
): { body: string; applied: readonly number[]; skipped: readonly { issue: number; reason: string }[] } {
  let current = body;
  const applied: number[] = [];
  const skipped: { issue: number; reason: string }[] = [];
  for (const update of updates) {
    const existing = readChildStatus(current, update.issue);
    if (existing === null) {
      skipped.push({ issue: update.issue, reason: "row-not-found" });
      continue;
    }
    if (existing.status !== "pending") {
      skipped.push({ issue: update.issue, reason: `already-${existing.status}` });
      continue;
    }
    const replaced = replaceChildStatus(current, update.issue, update.status);
    if (replaced === null) {
      skipped.push({ issue: update.issue, reason: "replace-failed" });
      continue;
    }
    current = replaced;
    applied.push(update.issue);
  }
  return { body: current, applied, skipped };
}

/** 報告 JSON を組み立てる（実行結果・差分・警告・提案本文の4要素）。 */
export function assembleReport(
  phase: CloseMechanicalInput["phase"],
  steps: readonly StepRecord[],
  diff: Record<string, unknown>,
  warnings: readonly string[],
  proposal: Record<string, string>,
): CloseMechanicalReport {
  const hasFail = steps.some((step) => step.status === "fail");
  const hasWarn = steps.some((step) => step.status === "warn");
  return {
    result: {
      phase,
      exitCategory: hasFail ? "failure" : hasWarn ? "needs-judgment" : "success",
      steps,
    },
    diff,
    warnings,
    proposal,
  };
}

/** 報告から終了コードを決定する（成功 0、要判断 2、失敗 1）。 */
export function decideExitCode(report: CloseMechanicalReport): number {
  if (report.result.exitCategory === "failure") return 1;
  if (report.result.exitCategory === "needs-judgment") return 2;
  return 0;
}

function runSpec(runner: MechanicalRunner, spec: GateCommandSpec): CommandResult {
  return runner.run({ command: spec.command, args: spec.args, cwd: spec.cwd, timeoutMs: spec.timeoutMs });
}

/**
 * 再生成処理が計測日を書き込む追跡ファイル（AUTOGEN 索引再生成の投影 manifest）の
 * 正規相対パスと計測日キー。計測日行だけの反転の例外は、このパス × このキーの
 * 1 行置換と完全特定できた場合に限り適用し、別パス・別キーの日付変更は対象外とする。
 */
const AUTOGEN_MEASUREMENT_DATE_FILE_REL =
  ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml";
const AUTOGEN_MEASUREMENT_DATE_KEY = "generated_at";

/**
 * 計測日行だけの反転として機械判定する行の形式（`key: 日付` の同一キー行置換。
 * 引用符の有無を許容し、日付以外の値・同一キーでない行は判定対象外）。
 */
const MEASUREMENT_DATE_KEY_LINE_PATTERN =
  /^([A-Za-z][A-Za-z0-9_.-]*):\s*(["']?)(\d{4}-\d{2}-\d{2})\2\s*$/;

/** 計測日行だけの反転の機械可読な識別記録（step 詳細と diff.autogenRegeneration の双方へ投影）。 */
export interface AutogenMeasurementDateFlip {
  /** 反転が発生した追跡ファイルの worktree 相対パス。 */
  targetFile: string;
  /** 置換された行のキー。 */
  key: string;
  /** 置換前の計測日（YYYY-MM-DD）。 */
  measurementDateBefore: string;
  /** 置換後の計測日（YYYY-MM-DD）。 */
  measurementDateAfter: string;
  /** 復元の記録（明示パス指定と確認結果）。 */
  restore: {
    pathspecs: readonly string[];
    confirmed: boolean;
    residualEntries: readonly string[];
  };
}

interface AutogenRegenerationRecord extends Record<string, unknown> {
  exitCode: number | null;
  gateExecuted: boolean;
  changedFiles: readonly string[];
  changedDeclaredPaths: readonly string[];
  changedUndeclaredPaths: readonly string[];
  diffStat: string;
  measurementDateFlip: AutogenMeasurementDateFlip | null;
  continuation: { applied: boolean; reason: string | null } | null;
  reason: string | null;
}

interface AutogenRegenerationStepContext {
  input: CloseMechanicalInput;
  runner: MechanicalRunner;
  worktreeCwd: string;
  steps: StepRecord[];
  diff: Record<string, unknown>;
  warnings: string[];
  /** pre-merge-local-state-check と同一の状態取得（worktree の porcelain 出力）。 */
  localStateStatus: CommandResult;
  /** 再生成を commit できる PR が残っていない境界 close（PR なしまたは対象 PR マージ済み）。 */
  committablePrAbsent: boolean;
}

interface AutogenRegenerationOutcome {
  record: AutogenRegenerationRecord;
  step: StepRecord;
  flipDetected: boolean;
  /** 後段の整合性検査の結果を待って引継ぎの最終化を行う候補。 */
  continuationCandidate: boolean;
}

function splitPorcelainLines(stdout: string): string[] {
  return stdout.split("\n").map((line) => line.replace(/\r$/, "")).filter((line) => line.length > 0);
}

function isUntrackedPorcelainEntry(entry: string): boolean {
  return entry.startsWith("?? ");
}

function normalizeDiffPath(value: string): string {
  return value.replace(/\\/g, "/");
}

interface NumstatEntry {
  added: number;
  deleted: number;
  path: string;
}

/** numstat 出力の解析。1 行でも契約外の形式（非数・バイナリ表記・改行の欠落）は null（解析不能）。 */
function parseNumstat(stdout: string): NumstatEntry[] | null {
  const entries: NumstatEntry[] = [];
  for (const line of splitPorcelainLines(stdout)) {
    const match = line.match(/^(\d+)\t(\d+)\t(.+)$/);
    if (!match) return null;
    entries.push({ added: Number(match[1]), deleted: Number(match[2]), path: normalizeDiffPath(match[3] ?? "") });
  }
  return entries;
}

function extractChangedLinePairs(diffU0Stdout: string): { removed: string[]; added: string[] } {
  const removed: string[] = [];
  const added: string[] = [];
  for (const rawLine of diffU0Stdout.split("\n")) {
    const line = rawLine.replace(/\r$/, "");
    if (line.startsWith("---") || line.startsWith("+++")) continue;
    if (line.startsWith("-")) removed.push(line.slice(1));
    else if (line.startsWith("+")) added.push(line.slice(1));
  }
  return { removed, added };
}

function parseMeasurementDateKeyLine(line: string): { key: string; date: string } | null {
  const match = line.match(MEASUREMENT_DATE_KEY_LINE_PATTERN);
  if (!match) return null;
  return { key: match[1] ?? "", date: match[3] ?? "" };
}

/**
 * AUTOGEN 再生成差分 step の本体。再生成の実行条件（追跡ファイルの未コミット変更が
 * ある場合・状態取得不能時は再生成を実行せず停止）を検査してから gate を実行し、
 * gate 実行直前直後で新たに変わった追跡ファイル（宣言パスの内外を問わない）を
 * 差分判定と復元の対象にする。計測日行だけの反転と完全特定でき、再生成を commit
 * できる PR が残っていない境界 close では、当該ファイルだけを明示パス指定で復元し、
 * 引継ぎを機械可読に記録して継続候補とする（継続の最終化は後段の整合性検査の
 * 結果を待って行う。後段の品質ゲートは短路しない）。それ以外の差分は従来どおり
 * 復元と警告のうえ要判断で停止し、差分取得の失敗・解析不能・復元の不成立は fail とする。
 */
function runAutogenRegenerationDiffStep(context: AutogenRegenerationStepContext): AutogenRegenerationOutcome {
  const { input, runner, worktreeCwd, steps, diff, warnings } = context;
  const declaredPaths = (input.autogenDerivedPaths ?? []).map(normalizeDiffPath);
  const record: AutogenRegenerationRecord = {
    exitCode: null,
    gateExecuted: false,
    changedFiles: [],
    changedDeclaredPaths: [],
    changedUndeclaredPaths: [],
    diffStat: "",
    measurementDateFlip: null,
    continuation: null,
    reason: null,
  };
  const step: StepRecord = { name: "autogen-regeneration-diff", status: "fail", detail: record };
  steps.push(step);
  diff.autogenRegeneration = record;

  const failStep = (reason: string): AutogenRegenerationOutcome => {
    record.reason = reason;
    step.status = "fail";
    return { record, step, flipDetected: false, continuationCandidate: false };
  };

  // 再生成の実行条件。pre-merge-local-state-check と同一の状態取得を消費し、
  // 取得不能（非 0 終了）・追跡ファイルの未コミット変更のいずれかがあれば
  // 再生成を実行せず停止する（未追跡ファイルは対象外。扱いは従来どおり）。
  if (context.localStateStatus.exitCode !== 0) {
    return failStep("tracked-file-state-acquisition-failed");
  }
  const trackedChangeEntries = splitPorcelainLines(context.localStateStatus.stdout)
    .filter((entry) => !isUntrackedPorcelainEntry(entry));
  if (trackedChangeEntries.length > 0) {
    return failStep("tracked-files-have-uncommitted-changes");
  }

  const gen = runSpec(runner, context.input.generateIndexesGate!);
  record.exitCode = gen.exitCode;
  record.gateExecuted = true;
  if (gen.exitCode !== 0) {
    return failStep("gate-execution-failed");
  }

  // 差分判定の対象は、gate 実行直前直後で新たに変わった追跡ファイル。
  const postState = runner.run({ command: "git", args: ["status", "--porcelain"], cwd: worktreeCwd });
  if (postState.exitCode !== 0) {
    return failStep("post-gate-state-acquisition-failed");
  }
  const beforeEntryPaths = new Set(
    splitPorcelainLines(context.localStateStatus.stdout)
      .map((entry) => normalizeDiffPath(porcelainEntryPath(entry))),
  );
  const changedFiles: string[] = [];
  for (const entry of splitPorcelainLines(postState.stdout)) {
    if (isUntrackedPorcelainEntry(entry)) continue;
    const filePath = normalizeDiffPath(porcelainEntryPath(entry));
    if (filePath.length === 0 || beforeEntryPaths.has(filePath)) continue;
    if (!changedFiles.includes(filePath)) changedFiles.push(filePath);
  }
  record.changedFiles = changedFiles;
  record.changedDeclaredPaths = changedFiles.filter((filePath) => declaredPaths.includes(filePath));
  record.changedUndeclaredPaths = changedFiles.filter((filePath) => !declaredPaths.includes(filePath));
  if (changedFiles.length === 0) {
    step.status = "pass";
    return { record, step, flipDetected: false, continuationCandidate: false };
  }

  // 差分の増減内訳（両方向）の取得。取得失敗・解析不能は fail-closed。
  const numstat = runner.run({
    command: "git",
    args: ["diff", "--numstat", "--", ...changedFiles],
    cwd: worktreeCwd,
  });
  if (numstat.exitCode !== 0) {
    return failStep("regeneration-diff-acquisition-failed");
  }
  const numstatEntries = parseNumstat(numstat.stdout);
  if (
    numstatEntries === null ||
    numstatEntries.length !== changedFiles.length ||
    numstatEntries.some((entry) => !changedFiles.includes(entry.path))
  ) {
    return failStep("regeneration-diff-unparseable");
  }
  record.diffStat = numstat.stdout.trim();

  let flip: AutogenMeasurementDateFlip | null = null;
  if (changedFiles.length === 1 && numstatEntries.length === 1) {
    const sole = numstatEntries[0]!;
    if (sole.path === changedFiles[0] && sole.added === 1 && sole.deleted === 1) {
      const diffU0 = runner.run({
        command: "git",
        args: ["diff", "-U0", "--", changedFiles[0]!],
        cwd: worktreeCwd,
      });
      if (diffU0.exitCode !== 0) {
        return failStep("regeneration-diff-acquisition-failed");
      }
      const pairs = extractChangedLinePairs(diffU0.stdout);
      if (pairs.removed.length !== 1 || pairs.added.length !== 1) {
        return failStep("regeneration-diff-unparseable");
      }
      const beforeLine = parseMeasurementDateKeyLine(pairs.removed[0] ?? "");
      const afterLine = parseMeasurementDateKeyLine(pairs.added[0] ?? "");
      if (
        beforeLine !== null &&
        afterLine !== null &&
        beforeLine.key === afterLine.key &&
        beforeLine.date !== afterLine.date &&
        changedFiles[0] === AUTOGEN_MEASUREMENT_DATE_FILE_REL &&
        beforeLine.key === AUTOGEN_MEASUREMENT_DATE_KEY
      ) {
        flip = {
          targetFile: changedFiles[0]!,
          key: beforeLine.key,
          measurementDateBefore: beforeLine.date,
          measurementDateAfter: afterLine.date,
          restore: { pathspecs: [changedFiles[0]!], confirmed: false, residualEntries: [] },
        };
      }
    }
  }
  record.measurementDateFlip = flip;

  // 復元は新たに変わったファイルだけを明示パス指定で行い、復元の不成立は fail。
  const checkout = runner.run({
    command: "git",
    args: ["checkout", "--", ...changedFiles],
    cwd: worktreeCwd,
  });
  if (checkout.exitCode !== 0) {
    return failStep("restore-failed");
  }
  const restoreConfirm = runner.run({
    command: "git",
    args: ["status", "--porcelain", "--", ...changedFiles],
    cwd: worktreeCwd,
  });
  if (restoreConfirm.exitCode !== 0) {
    return failStep("restore-confirmation-failed");
  }
  const residualEntries = splitPorcelainLines(restoreConfirm.stdout);
  if (flip !== null) {
    flip.restore.confirmed = residualEntries.length === 0;
    flip.restore.residualEntries = residualEntries;
  }
  if (residualEntries.length > 0) {
    return failStep("restore-failed");
  }

  if (flip === null) {
    step.status = "warn";
    warnings.push("AUTOGEN derived files differ after regeneration (restore applied). Regenerate and include in the PR before merge");
    return { record, step, flipDetected: false, continuationCandidate: false };
  }

  // 例外は再生成を commit できる PR が残っていない境界 close に限定する。
  if (!context.committablePrAbsent) {
    step.status = "warn";
    record.continuation = { applied: false, reason: "committable-pr-required" };
    warnings.push("AUTOGEN derived files differ after regeneration (restore applied). Regenerate and include in the PR before merge");
    return { record, step, flipDetected: true, continuationCandidate: false };
  }
  // 継続候補。後段の整合性検査の結果を受けて最終化する（短路しない）。
  step.status = "pass";
  record.continuation = { applied: false, reason: null };
  return { record, step, flipDetected: true, continuationCandidate: true };
}

function requireRunnerLedgerIo(runner: MechanicalRunner): CloseAcceptanceRecordIo {
  const writeTextFile = runner.writeTextFile;
  const mkdirRecursive = runner.mkdirRecursive;
  const gitCommonDir = runner.gitCommonDir;
  return {
    exists: (absolutePath) => runner.exists(absolutePath),
    readTextFile: (absolutePath) => runner.readTextFile(absolutePath),
    writeTextFile: (absolutePath, content) => {
      if (writeTextFile === undefined) {
        throw new MechanicalInputError(
          "runner does not provide writeTextFile for close acceptance record writing",
        );
      }
      writeTextFile(absolutePath, content);
    },
    mkdirRecursive: (absolutePath) => {
      if (mkdirRecursive === undefined) {
        throw new MechanicalInputError(
          "runner does not provide mkdirRecursive for close acceptance record writing",
        );
      }
      mkdirRecursive(absolutePath);
    },
    gitCommonDir: () => {
      if (gitCommonDir === undefined) {
        throw new MechanicalInputError("runner does not provide gitCommonDir for main repo root resolution");
      }
      return gitCommonDir();
    },
  };
}

function runAcceptanceEvaluation(
  input: CloseMechanicalInput,
  population: ConditionPopulation,
  steps: StepRecord[],
): AcceptanceEvaluationReport {
  if (input.acceptanceVerdicts === undefined) {
    // 判定入力未提供時は受入評価は未確定（未確定は終了操作の前提を満たさない）。
    return { determined: false, population };
  }
  const evaluation = evaluateFinalAcceptance({
    subjectKind: input.acceptanceSubjectKind ?? "child-issue",
    population,
    verdicts: input.acceptanceVerdicts,
    crossObligations: input.acceptanceCrossObligations,
  });
  steps.push({
    name: "final-acceptance-evaluation",
    status: evaluation.closeAllowed ? "pass" : "fail",
    detail: {
      subjectKind: input.acceptanceSubjectKind ?? "child-issue",
      closeAllowed: evaluation.closeAllowed,
      populationState: evaluation.populationState,
      violations: evaluation.violations,
      blockingUnmet: evaluation.blockingUnmet,
      blockingCrossObligations: evaluation.blockingCrossObligations,
    },
  });
  return {
    determined: true,
    population,
    closeAllowed: evaluation.closeAllowed,
    populationState: evaluation.populationState,
    violations: evaluation.violations,
    blockingUnmet: evaluation.blockingUnmet,
    blockingCrossObligations: evaluation.blockingCrossObligations,
  };
}

interface ReclamationStepOutcome {
  status: "pass" | "warn" | "fail";
  detail: Record<string, unknown>;
  warnings: readonly string[];
}

/** 終了判定記録の回収実行面を runner 注入で実行する。 */
function runReclamation(section: ReclamationSection, runner: MechanicalRunner): ReclamationStepOutcome {
  if (runner.deleteFile === undefined) {
    return {
      status: "fail",
      detail: { error: "mechanical runner does not provide deleteFile; reclamation cannot execute (fail-closed)" },
      warnings: [],
    };
  }
  const io: Pick<CloseAcceptanceRecordReclamationIo, "exists" | "deleteFile"> = {
    exists: (absolutePath) => runner.exists(absolutePath),
    deleteFile: (absolutePath) => runner.deleteFile?.(absolutePath),
  };
  const detail: Record<string, unknown> = {};
  const warnings: string[] = [];
  let status: "pass" | "warn" | "fail" = "pass";
  if (section.closeAcceptanceRecord != null) {
    const recordResult: CloseAcceptanceReclamationResult = reclaimCloseAcceptanceRecord(io, section.closeAcceptanceRecord);
    detail.closeAcceptanceRecordStatus = recordResult.status;
    detail.closeAcceptanceRecordPath = recordResult.recordPath;
    if (recordResult.status === "record-missing") {
      warnings.push(
        `close acceptance record was not found at reclamation time (idempotent): ${recordResult.recordPath}`,
      );
    }
  }
  return { status, detail, warnings };
}

/** 機械工程を実行し、報告 JSON を返す（省略なし。失敗時は fail step を含める）。 */
export function runCloseMechanicalSteps(
  input: CloseMechanicalInput,
  runner: MechanicalRunner,
): CloseMechanicalReport {
  const steps: StepRecord[] = [];
  const warnings: string[] = [];
  const diff: Record<string, unknown> = {};
  const proposal: Record<string, string> = {};
  const worktreeCwd = path.resolve(input.repoRoot, input.worktreeRoot);
  let provisionalAcceptanceRecord: CloseAcceptanceRecordWrite | null = null;
  let acceptanceRecordStep: StepRecord | null = null;

  if (input.phase === "pre-merge" && input.reclamation != null) {
    fail("input.reclamation is not allowed in pre-merge (reclamation runs only after the terminal operation)");
  }

  if (input.phase === "pre-merge") {
    // 受理なし・前回記録無効化の provisional 書出し。issue_reopen 後の再 close で
    // 過去の accepted 記録を再利用させない（issue_reopen による無効化の維持）。
    provisionalAcceptanceRecord = writeCloseAcceptanceRecord(input, runner, false, { determined: false });
    acceptanceRecordStep = {
      name: "close-acceptance-record",
      status: provisionalAcceptanceRecord.written ? "pass" : "fail",
      detail: {
        path: provisionalAcceptanceRecord.path,
        targetRevision: provisionalAcceptanceRecord.record?.targetRevision ?? null,
        accepted: false,
        written: provisionalAcceptanceRecord.written,
        error: provisionalAcceptanceRecord.error,
      },
    };
    steps.push(acceptanceRecordStep);
    diff.closeAcceptanceRecord = {
      path: provisionalAcceptanceRecord.path,
      issueNumber: provisionalAcceptanceRecord.record?.issueNumber ?? null,
      targetRevision: provisionalAcceptanceRecord.record?.targetRevision ?? null,
      generatedAt: provisionalAcceptanceRecord.record?.generatedAt ?? null,
      accepted: false,
      written: provisionalAcceptanceRecord.written,
    };
    if (!provisionalAcceptanceRecord.written) {
      warnings.push(provisionalAcceptanceRecord.error ?? "close acceptance record invalidation failed");
    }
  }

  if (input.phase === "pre-merge") {
    for (const spec of [...(input.integrityGates ?? []), input.generateIndexesGate, input.traceabilityGate]) {
      if (spec != null) preValidateGateSpec(spec);
    }
    const availability = evaluateGateAvailability(
      [...(input.integrityGates ?? []), input.generateIndexesGate, input.traceabilityGate].filter(
        (spec): spec is GateCommandSpec => spec != null,
      ),
      (absolutePath) => runner.exists(absolutePath),
    );
    steps.push({
      name: "gate-availability",
      status: availability.missing.length > 0 ? "fail" : "pass",
      detail: { gates: availability.records },
    });
    if (availability.missing.length > 0) {
      warnings.push(
        `required gate executable is missing in the deployment environment (omission and success are not allowed): ${availability.missing.join(", ")}. alternative routes: ${GATE_ALTERNATIVE_ROUTES.join(" / ")}`,
      );
      return assembleReport(input.phase, steps, diff, warnings, proposal);
    }
    if (input.traceabilityReqIds != null && input.traceabilityReqIds.length === 0) {
      // 対象 REQ 行 0 件案件の正規の経路の実行前提（baseline の提供と
      // 全体検査 gate 構成）は、案件の構成と入力の前提の検証として全試験の起動より先に
      // 確認する（前提が満たされない失敗を早い段階で確定させる順序。検査の省略ではない）。
      if (input.traceabilityKnownMissingBaseline == null) {
        fail("input.traceabilityKnownMissingBaseline is required for the zero-target regular path (precondition verified before any gate execution)");
      }
      if (extractFlagValue(input.traceabilityGate?.args ?? [], "--req") !== null) {
        fail("the zero-target regular path requires a whole-scope traceability gate execution (--req must be absent)");
      }
    }
    let resolvedPrState: string | null = null;
    if (input.prNumber < 1) {
      // PR を伴わない完了構成（verify-only closure・docs_chore 特例等の PR なし
      // 完了。prNumber 0 は PR 不在の合意表現）。merge 前提確認は PR を伴う完了
      // にのみ適用されるため N/A として pass 記録し、gh pr view
      // を発行しない。step 記録に適用対象外であることを明示する。終了判定の
      // 成立条件（受入評価・機械受理・契約状態記録検査）は後段 step で従来
      // どおり実行され、accepted 書出し条件（isCloseAcceptanceReady）もそちら
      // を消費する（merge 前提の適用対象外を受理条件の省略へ変換しない）。
      steps.push({
        name: "mergeable-polling",
        status: "pass",
        detail: { prNotApplicable: true, prNumber: input.prNumber },
      });
    } else {
      const polling = input.mergeablePolling ?? { intervalSeconds: 10, maxAttempts: 30 };
      let mergeable = "UNKNOWN";
      let prState: string | null = null;
      let attempts = 0;
      for (; attempts < polling.maxAttempts; attempts++) {
        const view = runner.run({
          command: "gh",
          args: ["pr", "view", String(input.prNumber), "--json", "mergeable,mergeStateStatus,state"],
          cwd: input.repoRoot,
        });
        if (view.exitCode !== 0) {
          steps.push({ name: "mergeable-polling", status: "fail", detail: { error: view.stderr.trim() } });
          return assembleReport(input.phase, steps, diff, warnings, proposal);
        }
        let parsed: { mergeable?: string; state?: string };
        try {
          parsed = JSON.parse(view.stdout) as { mergeable?: string; state?: string };
        } catch {
          steps.push({ name: "mergeable-polling", status: "fail", detail: { error: "invalid JSON from gh pr view" } });
          return assembleReport(input.phase, steps, diff, warnings, proposal);
        }
        mergeable = parsed.mergeable ?? "UNKNOWN";
        prState = typeof parsed.state === "string" ? parsed.state : null;
        // 既merge PR は mergeable 算出の対象外（GitHub API は merged PR に UNKNOWN を返すため
        // ポーリングで変化しない）。state=MERGED は merge 前提が成立済みであることの実観測であり、
        // Epic 最終close構成（worktreeRoot==main root・対象PRは既にmerge済み）の false-positive
        // 要判断を除去する。開いている PR の MERGEABLE/CONFLICTING/UNKNOWN 判定は従来どおり。
        const mergePrerequisiteSatisfied = mergeable === "MERGEABLE" || prState === "MERGED";
        if (mergePrerequisiteSatisfied) break;
        if (mergeable === "CONFLICTING") break;
        runner.sleep(polling.intervalSeconds * 1000);
      }
      const mergePrerequisiteSatisfied = mergeable === "MERGEABLE" || prState === "MERGED";
      resolvedPrState = prState;
      steps.push({
        name: "mergeable-polling",
        status: mergePrerequisiteSatisfied ? "pass" : "warn",
        detail: { mergeable, state: prState, attempts: attempts + 1 },
      });
      if (!mergePrerequisiteSatisfied) {
        warnings.push(`mergeable state is ${mergeable} after polling (要判断)`);
      }
    }

    const status = runner.run({ command: "git", args: ["status", "--porcelain"], cwd: worktreeCwd });
    const branch = runner.run({ command: "git", args: ["branch", "--show-current"], cwd: worktreeCwd });
    const selfAcceptanceRecord = resolveSelfAcceptanceRecordForLocalStateCheck(input, runner, worktreeCwd);
    const selfAcceptanceRecordPath = selfAcceptanceRecord?.relative ?? null;
    const retainedEntries: string[] = [];
    const excludedSelfRecordEntries: string[] = [];
    for (const entry of status.stdout
      .split("\n")
      .map((line) => line.replace(/\r$/, ""))
      .filter((line) => line.length > 0)) {
      if (
        selfAcceptanceRecord !== null &&
        matchesSelfAcceptanceRecordEntry(entry, selfAcceptanceRecord, (absolutePath) => runner.exists(absolutePath))
      ) {
        excludedSelfRecordEntries.push(entry);
      } else {
        retainedEntries.push(entry);
      }
    }
    const dirty = retainedEntries.length > 0;
    const branchOk = branch.stdout.trim() === input.branch;
    steps.push({
      name: "pre-merge-local-state-check",
      status: dirty || !branchOk ? "fail" : "pass",
      detail: {
        worktreeDirty: dirty,
        currentBranch: branch.stdout.trim(),
        expectedBranch: input.branch,
        excludedSelfAcceptanceRecordPath: selfAcceptanceRecordPath,
        excludedSelfRecordEntries,
      },
    });
    if (dirty) warnings.push("worktree has uncommitted changes before squash merge");
    if (!branchOk) warnings.push("worktree is not on the expected branch");

    let extraction: ReturnType<typeof extractCompletionCheckboxes> | null = null;
    if (input.issueBodyPath) {
      // CRLF→LF 正規化の前置。Windows CRLF 既定環境で issueBodyPath ファイルが
      // CRLF で書き出されても checkbox 認識が欠落しないようにするため、
      // 読取直後（checkbox 抽出前）のこの位置で入力契約を満たす。
      const body = runner.readTextFile(input.issueBodyPath).replace(/\r\n/g, "\n");
      extraction = extractCompletionCheckboxes(body);
      steps.push({
        name: "completion-checkbox-extraction",
        status: "pass",
        detail: { total: extraction.total, checked: extraction.checked },
      });
      proposal.completion_checkboxes = JSON.stringify(extraction.items, null, 2);
    } else {
      steps.push({
        name: "completion-checkbox-extraction",
        status: "fail",
        detail: { reason: "issueBodyPath is required for machine extraction" },
      });
    }

    // 抽出フェーズが受入評価の母集団導出を兼ねる。抽出失敗は
    // extractionSucceeded: false の母集団になり、受入評価で fail-closed に
    // 拒否される（空の抽出を「条件なし」へ変換しない）。
    const acceptancePopulation = deriveAcceptancePopulation(
      extraction,
      input.acceptanceEmptyBasis,
    );
    diff.acceptanceEvaluation = runAcceptanceEvaluation(
      input,
      acceptancePopulation,
      steps,
    );


    // 契約状態記録・未追跡残存検査（完了判定工程）。検証範囲は
    // 正規契約から導出した全状態記録パスとリポジトリ全体の未追跡対象であり、
    // 変更ファイルのみの確認では代替しない。未コミット・帰属不能残存の検出時は
    // 完了扱いとせず、帰属不能検出は完了判定の前に人間確認事項として報告する
    // （確認なしに完了判定へ進めない。fail-closed）。
    const residueInput = input.contractStateCheck
      ?? fail("input.contractStateCheck is required for pre-merge completion determination");
    const stateRecordStatus = residueInput.contractStatePaths.length > 0
      ? runner.run({
        command: "git",
        args: ["status", "--porcelain", "--", ...residueInput.contractStatePaths],
        cwd: input.repoRoot,
      })
      : { exitCode: 0, stdout: "", stderr: "" };
    const untrackedListing = runner.run({
      command: "git",
      args: ["ls-files", "--others", "--exclude-standard"],
      cwd: input.repoRoot,
    });
    const gitCheckOk = stateRecordStatus.exitCode === 0 && untrackedListing.exitCode === 0;
    const residue = evaluateContractStateResidue(
      residueInput,
      stateRecordStatus.stdout,
      untrackedListing.stdout,
    );
    const residueFailed = !gitCheckOk || !residue.committed || residue.humanConfirmationItems.length > 0;
    steps.push({
      name: "contract-state-residue-check",
      status: residueFailed ? "fail" : "pass",
      detail: {
        repoRoot: input.repoRoot,
        gitCheckOk,
        evaluatedStateRecordPathCount: residueInput.contractStatePaths.length,
        committed: residue.committed,
        uncommittedStateRecords: residue.uncommittedStateRecords,
        untrackedTotal: residue.untrackedTotal,
        approvedAllowances: residue.approvedAllowances,
        humanConfirmed: residue.humanConfirmed,
        humanConfirmationItems: residue.humanConfirmationItems,
      },
    });
    diff.contractStateResidue = { ...residue };
    if (!residue.committed) {
      warnings.push(
        `contract state records have uncommitted changes before completion judgment: ${residue.uncommittedStateRecords.join(", ")}`,
      );
    }
    if (residue.humanConfirmationItems.length > 0) {
      warnings.push(
        `untracked residue with undeterminable attribution requires human confirmation before completion judgment: ${residue.humanConfirmationItems.join(", ")}`,
      );
    }


    let autogenOutcome: AutogenRegenerationOutcome | null = null;
    if (input.generateIndexesGate) {
      autogenOutcome = runAutogenRegenerationDiffStep({
        input,
        runner,
        worktreeCwd,
        steps,
        diff,
        warnings,
        localStateStatus: status,
        committablePrAbsent: input.prNumber < 1 || resolvedPrState === "MERGED",
      });
    }

    if (input.traceabilityGate) {
      const zeroTargetRegularMode = input.traceabilityReqIds != null && input.traceabilityReqIds.length === 0;
      // 対象 REQ 行 0 件案件の正規の経路の実行前提（baseline の提供）は
      // gate 起動より先に確認する（前提が満たされない失敗を早い段階で確定させる順序）。
      const baseline = zeroTargetRegularMode
        ? input.traceabilityKnownMissingBaseline
        : undefined;
      if (zeroTargetRegularMode && baseline == null) {
        fail("input.traceabilityKnownMissingBaseline is required for the zero-target regular path (precondition verified before traceability gate execution)");
      }
      const check = runSpec(runner, input.traceabilityGate);
      let summary = "";
      let status: StepRecord["status"];
      if (zeroTargetRegularMode && baseline != null) {
        const consumption = consumeDefinitionTraceabilityAgainstBaseline({
          exitCode: check.exitCode,
          stdout: check.stdout,
          baseline,
        });
        status = consumption.status;
        summary = consumption.summary;
        if (consumption.blocking) {
          warnings.push(`traceability gate failed: ${consumption.reason ?? consumption.summary}`);
        }
      } else {
        if (check.exitCode === 0) {
          try {
            const parsed = JSON.parse(check.stdout) as { summary?: { pass?: number; fail?: number } };
            summary = `pass=${parsed.summary?.pass ?? "?"} fail=${parsed.summary?.fail ?? "?"}`;
            status = "pass";
          } catch {
            summary = "report parse failed";
            status = "fail";
            warnings.push("traceability gate returned invalid JSON");
          }
        } else {
          status = "fail";
        }
      }
      steps.push({
        name: "traceability-check",
        status,
        detail: {
          exitCode: check.exitCode,
          summary,
          ...(zeroTargetRegularMode ? { mode: "zero-target-baseline-contrast", baseline } : {}),
        },
      });
    }

    const integrityResults: Record<string, { exitCode: number; stdout: string }> = {};
    const gateResults: IntegrityGateResult[] = [];
    for (const gate of input.integrityGates ?? []) {
      const result = runSpec(runner, gate);
      integrityResults[gate.name] = { exitCode: result.exitCode, stdout: result.stdout };
      gateResults.push({ name: gate.name, exitCode: result.exitCode });
    }
    // 分類記録の検証は終了コードの変換ではなく独立の判定層。機械受理基準を満たす
    // 記録実体で分類済み fail が残る場合は規範の判定に従い受理し、記録欠落・由来不明
    // fail の残存・未登録の既知欠陥は fail-closed で拒否する。非ゼロ終了コードは
    // 各 gate の記録として変換せず保持する。
    const machineAcceptance = evaluateIntegrityMachineAcceptance(
      input.integrityMachineAcceptance,
      gateResults,
    );
    const scope = input.verificationScope;
    // 試験範囲選択の step 記録（検証義務ベースの最終検証）。
    // full-repository は integrityGates の起動・機械受理（現行）に連動し、selected
    // は選択された検証範囲の実行義務・記録完備の検査に連動する。validateInput で
    // scope 宣言の欠落・形式違反・矛盾は検査起動前に拒否済みであるため、この step は
    // 現行のフル suite 起動・機械受理の維持と選択範囲の記録完備を報告する。
    const selectedScopeRecordsComplete =
      scope !== undefined &&
      (scope.scopeKind === "full-repository" ||
        (Array.isArray(scope.executedVerifications) && scope.executedVerifications.length > 0));
    steps.push({
      name: "verification-scope-selection",
      status: machineAcceptance.accepted && selectedScopeRecordsComplete ? "pass" : "fail",
      detail: {
        scopeKind: scope?.scopeKind ?? null,
        selectionBasis: scope?.selectionBasis ?? null,
        fullSuiteExplicitlyRequired: scope?.fullSuiteExplicitlyRequired === true,
        executedVerificationCount: scope?.executedVerifications?.length ?? 0,
        excludedVerificationCount: scope?.excludedVerifications?.length ?? 0,
        impactDetection: scope?.impactDetection ?? null,
        fullRepositorySuiteAccepted: machineAcceptance.accepted,
      },
    });
    diff.verificationScopeSelection = {
      scopeKind: scope?.scopeKind ?? null,
      selectionBasis: scope?.selectionBasis ?? null,
      executedVerifications: scope?.executedVerifications ?? [],
      excludedVerifications: scope?.excludedVerifications ?? [],
      impactDetection: scope?.impactDetection ?? null,
      fullRepositorySuiteAccepted: machineAcceptance.accepted,
    };
    steps.push({
      name: "full-integrity-suite",
      status: machineAcceptance.accepted ? "pass" : "fail",
      detail: {
        ...integrityResults,
        machineAcceptance: {
          accepted: machineAcceptance.accepted,
          violations: machineAcceptance.violations,
          failedGateNames: gateResults.filter((g) => g.exitCode !== 0).map((g) => g.name),
        },
      },
    });
    diff.integrityMachineAcceptance = {
      accepted: machineAcceptance.accepted,
      violations: machineAcceptance.violations,
      failedGateNames: gateResults.filter((g) => g.exitCode !== 0).map((g) => g.name),
      observedFailCounts: input.integrityMachineAcceptance?.observedFailCounts ?? [],
      failureOrigins: input.integrityMachineAcceptance?.failureOrigins ?? [],
    };

    // 計測日行だけの反転の引継ぎの最終化。後段の整合性検査が失敗している場合は
    // 引継ぎ（継続と警告）を適用せず warn に退ける（後段の品質ゲートは短路しない）。
    if (autogenOutcome?.continuationCandidate === true) {
      if (machineAcceptance.accepted) {
        const flip = autogenOutcome.record.measurementDateFlip;
        autogenOutcome.record.continuation = { applied: true, reason: null };
        autogenOutcome.step.status = "pass";
        warnings.push(
          `AUTOGEN regeneration changed only the measurement date line of the projection manifest (${flip?.measurementDateBefore ?? "?"} -> ${flip?.measurementDateAfter ?? "?"}); restored and handed over to the next regeneration (measurement-date-only flip)`,
        );
      } else {
        autogenOutcome.record.continuation = { applied: false, reason: "later-integrity-gate-failed" };
        autogenOutcome.step.status = "warn";
      }
    }

    if (input.epicBodyPath && input.epicChildStatusUpdates) {
      const epicBody = runner.readTextFile(input.epicBodyPath);
      const waveInfo = deriveCurrentWave(epicBody);
      const applied = applyEpicChildStatusUpdates(epicBody, input.epicChildStatusUpdates);
      steps.push({
        name: "epic-table-analysis",
        status: applied.skipped.length > 0 ? "warn" : "pass",
        detail: {
          currentWave: waveInfo.currentWave,
          waves: waveInfo.waves,
          applied: applied.applied,
          skipped: applied.skipped,
          terminalCounts: countChildStatuses(epicBody),
        },
      });
      proposal.epic_body = applied.body;
      if (applied.skipped.length > 0) {
        warnings.push(
          `epic child status update skipped: ${applied.skipped.map((s) => `#${s.issue}(${s.reason})`).join(", ")}`,
        );
      }
    }
  } else {
    if (input.reclamation != null) {
      const outcome = runReclamation(input.reclamation, runner);
      steps.push({
        name: "close-acceptance-reclamation",
        status: outcome.status,
        detail: outcome.detail,
      });
      for (const warning of outcome.warnings) warnings.push(warning);
      diff.reclamation = outcome.detail;
    }
    // main working tree 構成（worktreeRoot == repoRoot・Epic 最終close等）は worktree
    // とその checkout ブランチが削除対象外。removeWorktree: false も
    // worktree 削除を機械工程の外で管理する明示指定。両者は削除試行しない。
    const mainWorktreeClose = worktreeCwd === path.resolve(input.repoRoot);
    const worktreeRemovalSkipped = mainWorktreeClose || input.cleanup?.removeWorktree === false;
    const removed: CommandResult | null = worktreeRemovalSkipped
      ? null
      : runner.run({
          command: "git",
          args: ["worktree", "remove", worktreeCwd],
          cwd: input.repoRoot,
        });
    let branchDeleted: CommandResult | null = null;
    if (input.cleanup?.removeBranch) {
      branchDeleted = runner.run({
        command: "git",
        args: ["branch", "-d", input.cleanup.removeBranch],
        cwd: input.repoRoot,
      });
    }
    // branch --list 残存検知は通常構成のみ（main 側ブランチは常に存在するため）。
    // 明示指定された removeBranch の削除失敗は回収失敗として維持する。
    const branchGone: CommandResult | null = mainWorktreeClose
      ? null
      : runner.run({
          command: "git",
          args: ["branch", "--list", input.branch],
          cwd: input.repoRoot,
        });
    const cleanupOk = mainWorktreeClose
      ? branchDeleted === null || branchDeleted.exitCode === 0
      : (input.cleanup?.removeWorktree === false || (removed?.exitCode ?? 1) === 0) &&
        (branchDeleted === null || branchDeleted.exitCode === 0) &&
        (branchGone?.stdout.trim().length ?? 1) === 0;
    steps.push({
      name: "post-merge-local-state-check",
      status: "pass",
      detail: { postMerge: true, repoRoot: input.repoRoot },
    });
    steps.push({
      name: "cleanup-worktree-branch",
      status: cleanupOk ? "pass" : "warn",
      detail: {
        applicability: mainWorktreeClose
          ? "main-worktree-not-cleanup-target"
          : "worktree-cleanup",
        worktreeRemoveExitCode: removed?.exitCode ?? null,
        worktreeRemoveSkipped: worktreeRemovalSkipped,
        branchDeleteExitCode: branchDeleted?.exitCode ?? null,
        branchListOutput: branchGone?.stdout.trim() ?? null,
      },
    });
    if (!cleanupOk) warnings.push("worktree/branch cleanup did not fully complete (要判断)");
  }

  let report = assembleReport(input.phase, steps, diff, warnings, proposal);
  if (input.phase === "pre-merge" && provisionalAcceptanceRecord !== null && acceptanceRecordStep !== null) {
    const acceptanceEvaluation = report.diff.acceptanceEvaluation as AcceptanceEvaluationReport | undefined;
    const finalJudgment: CloseAcceptanceRecordJudgment = {
      determined: acceptanceEvaluation?.determined === true,
      ...(acceptanceEvaluation?.determined === true
        ? {
          closeAllowed: acceptanceEvaluation.closeAllowed === true,
          populationState: acceptanceEvaluation.populationState,
          blockingUnmet: acceptanceEvaluation.blockingUnmet ?? [],
        }
        : {}),
    };
    let finalAcceptanceRecord = provisionalAcceptanceRecord;
    if (isCloseAcceptanceReady(report)) {
      const acceptedWrite = writeCloseAcceptanceRecord(input, runner, true, finalJudgment);
      finalAcceptanceRecord = acceptedWrite.written
        ? acceptedWrite
        : writeCloseAcceptanceRecord(input, runner, false, finalJudgment);
      acceptanceRecordStep.status = acceptedWrite.written ? "pass" : "fail";
      if (!acceptedWrite.written) {
        warnings.push(acceptedWrite.error ?? "close acceptance record finalization failed");
      }
    } else if (finalJudgment.determined) {
      // 受入評価は確定したが正規完了条件の未達がある場合も、判定内容（必須完了条件の
      // 評価結果）込みで受理なしの最終記録へ上書きする（拒否結果の記録。過去の
      // accepted 記録の再利用を許さない）。
      finalAcceptanceRecord = writeCloseAcceptanceRecord(input, runner, false, finalJudgment);
    }
    const accepted = finalAcceptanceRecord.written && finalAcceptanceRecord.record?.accepted === true;
    acceptanceRecordStep.detail = {
      path: finalAcceptanceRecord.path,
      targetRevision: finalAcceptanceRecord.record?.targetRevision ?? input.issueUpdatedAt ?? null,
      generatedAt: finalAcceptanceRecord.record?.generatedAt ?? null,
      accepted,
      written: finalAcceptanceRecord.written,
      error: finalAcceptanceRecord.error,
    };
    diff.closeAcceptanceRecord = {
      path: finalAcceptanceRecord.path,
      issueNumber: finalAcceptanceRecord.record?.issueNumber ?? input.issueNumber ?? null,
      targetRevision: finalAcceptanceRecord.record?.targetRevision ?? input.issueUpdatedAt ?? null,
      generatedAt: finalAcceptanceRecord.record?.generatedAt ?? null,
      accepted,
      written: finalAcceptanceRecord.written,
    };
    report = assembleReport(input.phase, steps, diff, warnings, proposal);
  }
  return report;
}

function main(): void {
  try {
    const { input, validateOnly } = parseArgs(process.argv.slice(2));
    let raw: string;
    try {
      raw = fs.readFileSync(input, "utf-8");
    } catch (error) {
      fail(`cannot read input file: ${input} (${String(error)})`);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      fail(`input is not valid JSON: ${String(error)}`);
    }
    const validated = validateInput(parsed);
    if (validateOnly) {
      const outcome = runValidateInputOnly(validated, (absolutePath) => fs.existsSync(absolutePath));
      process.stdout.write(`${JSON.stringify(outcome.report, null, 2)}
`);
      process.exit(outcome.ok ? 0 : 1);
    }
    const repoRootAbsolute = path.resolve(validated.repoRoot);
    const normalized: CloseMechanicalInput = { ...validated, repoRoot: repoRootAbsolute };
    const runner: MechanicalRunner = {
      exists(absolutePath) {
        return fs.existsSync(absolutePath);
      },
      run(spec) {
        const result = spawnSync(spec.command, [...spec.args], {
          cwd: spec.cwd,
          encoding: "utf-8",
          timeout: spec.timeoutMs,
          maxBuffer: 64 * 1024 * 1024,
        });
        return {
          exitCode: result.status ?? 1,
          stdout: result.stdout ?? "",
          stderr: result.stderr ?? "",
        };
      },
      readTextFile(absolutePath) {
        return fs.readFileSync(absolutePath, "utf-8");
      },
      writeTextFile(absolutePath, content) {
        fs.writeFileSync(absolutePath, content, "utf-8");
      },
      mkdirRecursive(absolutePath) {
        fs.mkdirSync(absolutePath, { recursive: true });
      },
      removeFile(absolutePath) {
        fs.rmSync(absolutePath, { force: true });
      },
      gitCommonDir() {
        const result = spawnSync(
          "git",
          ["rev-parse", "--path-format=absolute", "--git-common-dir"],
          { cwd: repoRootAbsolute, encoding: "utf-8", timeout: 10000 },
        );
        if (result.status !== 0) {
          throw new MechanicalInputError(`cannot resolve main repository git common dir: ${result.stderr ?? ""}`);
        }
        return result.stdout ?? "";
      },
      sleep(ms) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
      },
    };
    const report = runCloseMechanicalSteps(normalized, runner);
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    process.exit(decideExitCode(report));
  } catch (error) {
    if (error instanceof MechanicalInputError) {
      process.stderr.write(`error: ${error.message}\n`);
      process.exit(1);
    }
    throw error;
  }
}

const isDirectExecution = process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.path);
if (isDirectExecution) {
  main();
}
