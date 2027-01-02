#!/usr/bin/env bun
//
// adf-next: 変更駆動経路（case-define による定義の確定 → case-fast による実行）の
// 次に起動すべき工程を永続状態（git・Issue・Pull Request・作業フォルダ・親 Issue 本文の
// 実行構成表）から判定して提案する読み取り専用 CLI。
//
// 起動: bun <skill 解決で得たパス>/adf-next.ts --root <dir> [--case N] [--json]
// - 標準出力は 1 つの JSON 文書。診断は標準エラー出力。
// - 終了コード: 0 = JSON を出力した（提案 0 件を含む）。1 = 引数契約違反。
//   2 = --root が workspace root として解決できない、--root が従属の作業フォルダである、
//   または読取部品の報告が読めない。一覧の status が partial・unavailable、ok: false の
//   報告は部分観測失敗であり、終了コード 0 のまま該当対象を観測不能として JSON に含める。
// - 副作用ゼロ。git は worktree list --porcelain、rev-parse、observeGitState（読取専用）のみ。
//   gh は lib/collect_status_summary.ts を subprocess で起動する経路だけ
//   （gh 許可リストは同部品が持つ。本 script は gh を直接起動しない）。
// - 前回実行の結果と工程の進行位置を保存せず、実行のたびに永続状態から導出する。

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { classifyResumePoint } from "../lib/real-state.ts";
import type { ResumeObservation, WorktreeObservation } from "../lib/real-state.ts";
import { isDependencySatisfied } from "../lib/wave-gate.ts";
import type { ChildExecutionRecord } from "../lib/wave-gate.ts";
import { planSlotAdmissions } from "../lib/slot_queue.ts";
import type { SlotCandidate, SlotQueueInput } from "../lib/slot_queue.ts";
import { detectSiblingIntersections } from "../lib/sibling-changes.ts";
import type { SiblingChangedSet } from "../lib/sibling-changes.ts";
import { observeGitState } from "../lib/git-state.ts";
import type { GitState } from "../lib/git-state.ts";
import type { StatusSummaryReport } from "../lib/status_summary_types.ts";
import { EXECUTION_TABLE_HEADER, findChildRow } from "../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts";

/** gh 読取の collect subprocess に毎回明示する報告上限（既定値に頼らない）。 */
const COLLECT_LIMIT = 200;
const COLLECT_MAX_BYTES = 65536;
/** gh の一覧は collect の上限より 1 件多く取り、上限を超えたことを collect の partial として検出させる。 */
const GH_LIST_LIMIT = COLLECT_LIMIT + 1;
const ARG_ISSUE_LIST = `issue list --state open --limit ${GH_LIST_LIMIT} --json number,title`;
const ARG_PR_LIST = `pr list --state open --limit ${GH_LIST_LIMIT} --json number,headRefName`;
const ARG_ISSUE_VIEW = (n: number): string => `issue view ${n} --json number,title,state,body`;
const ARG_PR_VIEW = (n: number): string => `pr view ${n} --json files,mergeStateStatus,headRefName`;

export type Stage = "case-define" | "case-fast";
export type TaskState = "unknown" | "pr" | "unstarted";

export interface Proposal {
  stage: Stage;
  issue: number;
  parent: number | null;
  merge_state: string | null;
  conflicts_with: number[] | null;
  parallel_safe: boolean;
  requires_main_lock: boolean;
  task_state: TaskState;
  basis: string;
}

export interface WaitingItem {
  issue: number;
  stage: Stage;
  merge_state: string;
  reason: string;
}

export interface UnobservableItem {
  target: string;
  reason: string;
  /** 作業フォルダが残り Pull Request がない対象の補足。task_state の値を報告として併記する。 */
  task_state?: "unknown";
}

export interface AdfNextOutput {
  proposals: Proposal[];
  waiting: WaitingItem[];
  deferred: number[];
  unobservable: UnobservableItem[];
  summary: {
    proposals: number;
    main_lock_proposals: number;
    waiting: number;
    deferred: number;
    unobservable: number;
  };
}

export interface AdfNextIo {
  /** `git worktree list --porcelain` の worktree パス一覧。失敗は null。 */
  listWorktrees(root: string): readonly string[] | null;
  /** 作業フォルダの実変更集合の観測（読取専用）。 */
  observeGit(cwd: string, comparisonRef: string): GitState;
  /** collect_status_summary.ts を subprocess で起動して StatusSummaryReport を得る。subprocess 層の失敗は null。 */
  runCollect(root: string, issuesArgs: string): StatusSummaryReport | null;
  /** `git rev-parse` の --git-dir と --git-common-dir の値。失敗は null。 */
  resolveGitDirs(root: string): GitDirs | null;
}

/** `git rev-parse` で観測したリポジトリの git ディレクトリの組。 */
export interface GitDirs {
  gitDir: string;
  commonDir: string;
}

// ---------------------------------------------------------------------------
// 引数解析
// ---------------------------------------------------------------------------

export interface AdfNextArgs {
  root: string;
  caseNumber: number | null;
}

export function parseArgs(argv: readonly string[]): { args: AdfNextArgs } | { error: string } {
  let root: string | null = null;
  let caseNumber: number | null = null;
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    if (flag === "--json") continue;
    const value = argv[i + 1];
    if (value === undefined) return { error: `missing value for ${flag}` };
    i += 1;
    if (flag === "--root") {
      root = value;
    } else if (flag === "--case") {
      const n = Number(value);
      if (!Number.isInteger(n) || n <= 0) return { error: `--case must be a positive integer, got ${value}` };
      caseNumber = n;
    } else {
      return { error: `unknown argument: ${flag}` };
    }
  }
  if (root === null) return { error: "--root <dir> is required" };
  return { args: { root, caseNumber } };
}

// ---------------------------------------------------------------------------
// gh 読取（collect subprocess を 1 起動 = 1 gh コマンド）
// ---------------------------------------------------------------------------

/** 1 件の gh 読取の正規化結果。ok と empty は観測成立、それ以外は観測不能。 */
interface GhRead {
  /** subprocess 層の失敗（報告が読めない）。CLI は終了コード 2。 */
  transportFailed: boolean;
  /** report.ok が false、または issues section の status が partial / unavailable / skipped、section 欠落。 */
  unavailable: boolean;
  unavailableReason: string;
  /** gh が正常に終了し 0 件だった（status empty）。観測成立。 */
  empty: boolean;
  items: readonly Record<string, unknown>[];
}

function readOf(report: StatusSummaryReport | null): GhRead {
  if (report === null) {
    return { transportFailed: true, unavailable: true, unavailableReason: "collect-subprocess-unavailable", empty: false, items: [] };
  }
  if (report.ok !== true) {
    return { transportFailed: false, unavailable: true, unavailableReason: "report-not-ok", empty: false, items: [] };
  }
  const issues = report.sections.issues;
  if (issues === undefined) {
    return { transportFailed: false, unavailable: true, unavailableReason: "issues-section-missing", empty: false, items: [] };
  }
  if (issues.status === "ok") {
    return { transportFailed: false, unavailable: false, unavailableReason: "", empty: false, items: issues.items };
  }
  if (issues.status === "empty") {
    return { transportFailed: false, unavailable: false, unavailableReason: "", empty: true, items: [] };
  }
  return { transportFailed: false, unavailable: true, unavailableReason: `status-${issues.status}`, empty: false, items: [] };
}

function ghRead(io: AdfNextIo, root: string, issuesArgs: string): GhRead {
  return readOf(io.runCollect(root, issuesArgs));
}

interface IssueView {
  number: number;
  title: string;
  state: string;
  body: string;
}

/** issue view の観測。観測不能・0 件は null（対象の観測失敗）。 */
function issueViewOf(read: GhRead): IssueView | null {
  if (read.unavailable || read.empty) return null;
  const item = read.items[0];
  if (item === undefined) return null;
  const number = item["number"];
  const title = item["title"];
  const state = item["state"];
  const body = item["body"];
  if (typeof number !== "number" || typeof title !== "string" || typeof state !== "string") return null;
  return { number, title, state, body: typeof body === "string" ? body : "" };
}

interface PrListEntry {
  number: number;
  headRefName: string;
}

interface PrDetail {
  number: number;
  mergeStateStatus: string;
  files: readonly string[];
  headRefName: string;
}

interface PrDetailEntry {
  obtainable: boolean;
  detail: PrDetail | null;
}

function prFilesOf(item: Record<string, unknown>): string[] {
  const files = item["files"];
  if (!Array.isArray(files)) return [];
  return files
    .map((f) => (f !== null && typeof f === "object" && typeof (f as Record<string, unknown>)["path"] === "string"
      ? (f as Record<string, unknown>)["path"] as string
      : null))
    .filter((p): p is string => p !== null);
}

/** pr view の個別観測。subprocess 層の失敗は null（CLI は終了コード 2）。形式不良・観測不能は obtainable false。 */
function fetchPrDetail(io: AdfNextIo, root: string, prNumber: number, cache: Map<number, PrDetailEntry>): PrDetailEntry | null {
  const cached = cache.get(prNumber);
  if (cached !== undefined) return cached;
  const read = ghRead(io, root, ARG_PR_VIEW(prNumber));
  if (read.transportFailed) return null;
  let detail: PrDetail | null = null;
  if (!read.unavailable && !read.empty && read.items.length === 1) {
    const item = read.items[0];
    const mergeStateStatus = item?.["mergeStateStatus"];
    const headRefName = item?.["headRefName"];
    if (item !== undefined && typeof mergeStateStatus === "string" && typeof headRefName === "string") {
      detail = { number: prNumber, mergeStateStatus, headRefName, files: prFilesOf(item) };
    }
  }
  const entry: PrDetailEntry = { obtainable: detail !== null, detail };
  cache.set(prNumber, entry);
  return entry;
}

// ---------------------------------------------------------------------------
// 既定の観測（実物）
// ---------------------------------------------------------------------------

const defaultIo: AdfNextIo = {
  listWorktrees(root) {
    const result = spawnSync("git", ["worktree", "list", "--porcelain"], {
      cwd: root, encoding: "utf8", timeout: 30_000, maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" },
    });
    if (result.error !== undefined || result.status !== 0) return null;
    return result.stdout.split("\n")
      .filter((line) => line.startsWith("worktree "))
      .map((line) => line.slice("worktree ".length).trim())
      .filter((path) => path !== "");
  },
  observeGit(cwd, comparisonRef) {
    return observeGitState(cwd, comparisonRef);
  },
  runCollect(root, issuesArgs) {
    const collectPath = fileURLToPath(new URL(
      "../lib/collect_status_summary.ts",
      import.meta.url,
    ));
    const result = spawnSync(process.execPath, [
      collectPath,
      "--sections", "issues",
      "--issues-args", issuesArgs,
      "--root", root,
      "--limit", String(COLLECT_LIMIT),
      "--max-bytes", String(COLLECT_MAX_BYTES),
    ], {
      encoding: "utf8", timeout: 120_000, maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
    // ok: false のときも報告 JSON は stdout に載る（終了コード 1）。JSON が読めれば受理する。
    if (result.error !== undefined || result.stdout === "") return null;
    try {
      return JSON.parse(result.stdout) as StatusSummaryReport;
    } catch {
      return null;
    }
  },
  resolveGitDirs(root) {
    const read = (flag: string): string | null => {
      const result = spawnSync("git", ["rev-parse", flag], {
        cwd: root, encoding: "utf8", timeout: 30_000, maxBuffer: 16 * 1024 * 1024,
        env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" },
      });
      if (result.error !== undefined || result.status !== 0) return null;
      const value = (result.stdout.split("\n")[0] ?? "").trim();
      return value === "" ? null : value;
    };
    const gitDir = read("--git-dir");
    const commonDir = read("--git-common-dir");
    return gitDir === null || commonDir === null ? null : { gitDir, commonDir };
  },
};

// ---------------------------------------------------------------------------
// 補助の決定論的解析
// ---------------------------------------------------------------------------

/** ブランチ名から Issue 番号を抽出する（{type}/issue-{N} の慣行）。 */
function issueNumberFromBranch(headRefName: string): number | null {
  const m = /^[a-z][a-z0-9-]*\/issue-(\d+)$/.exec(headRefName.trim());
  if (m === null) return null;
  const n = Number(m[1]);
  return Number.isInteger(n) ? n : null;
}

/** 設計 PR（definition/issue-N）の統合は case-define、それ以外の実装 PR の統合は case-fast。 */
function integrationStageOf(headRefName: string): Stage {
  return /^definition\/issue-\d+$/.test(headRefName) ? "case-define" : "case-fast";
}

interface ExecutionTableRow {
  childNumber: number;
  dependsOn: readonly number[];
}

/** 親本文の実行構成表から子集合と前提を組み立てる（正規 parser は tracking-table を再利用）。 */
function readExecutionTable(body: string): readonly ExecutionTableRow[] {
  if (!body.includes(EXECUTION_TABLE_HEADER)) return [];
  const lines = body.split("\n");
  const seen = new Set<number>();
  const rows: ExecutionTableRow[] = [];
  for (const line of lines) {
    const m = /^\|\s*\d+\s*\|\s*#(\d+)\s*\|/.exec(line);
    if (m === null) continue;
    const n = Number(m[1]);
    if (!Number.isInteger(n) || seen.has(n)) continue;
    seen.add(n);
    rows.push({ childNumber: n, dependsOn: [] });
  }
  for (const row of rows) {
    const located = findChildRow(body, row.childNumber);
    if (located === null) continue;
    const line = lines[located.lineIndex] ?? "";
    const cells = line.split("|");
    const dependsRaw = (cells[cells.length - 3] ?? "").trim();
    row.dependsOn = [...dependsRaw.matchAll(/#(\d+)/g)]
      .map((m) => Number(m[1]))
      .filter((n) => Number.isInteger(n));
  }
  return rows;
}

function sortNumbers(values: readonly number[]): number[] {
  return [...values].sort((a, b) => a - b);
}

function sortUnobservable(items: readonly UnobservableItem[]): UnobservableItem[] {
  return [...items].sort((a, b) => {
    const an = Number(a.target);
    const bn = Number(b.target);
    if (Number.isInteger(an) && Number.isInteger(bn)) return an - bn;
    if (Number.isInteger(an)) return -1;
    if (Number.isInteger(bn)) return 1;
    return a.target < b.target ? -1 : a.target > b.target ? 1 : 0;
  });
}

/** parallel_safe は重なりなし確定・依存充足・main 書き込み不要の 3 条件が全て成り立つときだけ true。 */
export function computeParallelSafe(conflictsWith: number[] | null, dependencySatisfied: boolean, requiresMainLock: boolean): boolean {
  return conflictsWith !== null && conflictsWith.length === 0 && dependencySatisfied && !requiresMainLock;
}

// ---------------------------------------------------------------------------
// 対象の観測と分類
// ---------------------------------------------------------------------------

interface WorktreeEntry {
  path: string;
  issueNumber: number;
}

interface TargetObservation {
  number: number;
  parent: number | null;
  state: "OPEN" | "CLOSED";
  worktree: WorktreeEntry | null;
  /** 対応する OPEN PR（0 または 1 件。2 件以上は対象の観測不能）。 */
  prs: readonly PrListEntry[];
  /** observeGitState の結果（作業フォルダがある対象のみ。null は作業フォルダなし）。 */
  git: GitState | null;
  /** 観測失敗（unobservable の理由。null は観測成立）。 */
  failureReason: string | null;
}

interface ChangeSetEntry {
  issue: number;
  obtainable: boolean;
  paths: readonly string[];
}

interface TargetClassification {
  proposal: Proposal | null;
  waiting: WaitingItem | null;
  failureReason: string | null;
  /** PR 対象の個別観測結果（統合提案・waiting の根拠と変更集合源）。 */
  prDetail: PrDetail | null;
}

/** 対象を段階判定の規則で分類する（再開点分類は classifyResumePoint を使う）。 */
function classifyTarget(target: TargetObservation, prDetailEntry: PrDetailEntry | null): TargetClassification {
  const n = target.number;
  if (target.failureReason !== null) {
    return { proposal: null, waiting: null, failureReason: target.failureReason, prDetail: null };
  }
  const pullRequest: "absent" | "open" = target.prs.length === 1 ? "open" : "absent";
  // 作業フォルダが残る OPEN・Pull Request なしの対象は、実行が戻ったか停止したままかを判別できない（unknown）。
  const taskState = target.state === "OPEN" && pullRequest === "absent" && target.worktree !== null ? "unknown" : "untried";
  const worktree: WorktreeObservation = target.worktree !== null && target.git !== null && target.git.obtainable
    ? { obtainable: true, hasCommittedChanges: target.git.committed.length > 0, hasUncommittedChanges: target.git.uncommitted.length > 0 }
    : { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: false };
  const resume: ResumeObservation = {
    taskState,
    issue: String(n),
    delegationResponse: "none",
    worktree,
    pullRequest,
    recordedOutcome: "none",
    issueClosed: target.state === "CLOSED",
    ownershipConfirmed: true,
  };
  const decision = classifyResumePoint(resume);
  if (decision.resumePoint === "completed-saved") {
    if (target.state === "CLOSED") {
      // CLOSED → 完了。提案なし。
      return { proposal: null, waiting: null, failureReason: null, prDetail: null };
    }
    // OPEN かつ Pull Request あり（作業フォルダの有無は問わない）。
    const detail = prDetailEntry !== null && prDetailEntry.obtainable ? prDetailEntry.detail : null;
    if (detail === null) {
      return { proposal: null, waiting: null, failureReason: "pr-observation-failed", prDetail: null };
    }
    const stage = integrationStageOf(detail.headRefName);
    if (detail.mergeStateStatus === "CLEAN") {
      const worktreeNote = target.worktree !== null ? "、作業フォルダ残存" : "、作業フォルダなし";
      return {
        proposal: {
          stage,
          issue: n,
          parent: target.parent,
          merge_state: detail.mergeStateStatus,
          conflicts_with: null,
          parallel_safe: false,
          requires_main_lock: true,
          task_state: target.worktree !== null ? "unknown" : "pr",
          basis: `PR #${detail.number} (${detail.headRefName}) mergeStateStatus=CLEAN${worktreeNote}`,
        },
        waiting: null,
        failureReason: null,
        prDetail: detail,
      };
    }
    // DIRTY / BEHIND / BLOCKED / UNKNOWN 等は統合できない状態として waiting に置く（merge_state は変換しない）。
    return {
      proposal: null,
      waiting: { issue: n, stage, merge_state: detail.mergeStateStatus, reason: "merge-state-not-clean" },
      failureReason: null,
      prDetail: detail,
    };
  }
  if (decision.resumePoint === "untried") {
    // 未着手: 作業フォルダなし・Pull Request なし。実変更集合が未確定のため conflicts_with は null に固定する。
    return {
      proposal: {
        stage: "case-fast",
        issue: n,
        parent: target.parent,
        merge_state: null,
        conflicts_with: null,
        parallel_safe: false,
        requires_main_lock: false,
        task_state: "unstarted",
        basis: "OPEN Issue、Pull Request なし、作業フォルダなし（未着手）",
      },
      waiting: null,
      failureReason: null,
      prDetail: null,
    };
  }
  // 作業フォルダ残存（task_state unknown）。新規に投入する候補から外し、観測不能の報告として出す。
  return { proposal: null, waiting: null, failureReason: "task-state-unknown", prDetail: null };
}

/** 子の実行観測レコードを合成する（Issue CLOSED の子は完了かつ受入済みと読み替える）。 */
function childRecordOf(number: number, state: "OPEN" | "CLOSED" | undefined): ChildExecutionRecord {
  if (state === "CLOSED") {
    return {
      issue: String(number),
      status: "outcome-determined",
      outcome: "pass",
      ownRequiredConditionsMet: true,
      acceptance: { closeAllowed: true },
    };
  }
  return { issue: String(number), status: "pending" };
}

// ---------------------------------------------------------------------------
// 出力の組立
// ---------------------------------------------------------------------------

function compareProposals(a: Proposal, b: Proposal): number {
  const aParent = a.parent === null ? 1 : 0;
  const bParent = b.parent === null ? 1 : 0;
  if (aParent !== bParent) return aParent - bParent;
  return a.issue - b.issue;
}

function assembleOutput(
  proposals: readonly Proposal[],
  waiting: readonly WaitingItem[],
  unobservable: readonly UnobservableItem[],
): AdfNextOutput {
  const mainLock = proposals.filter((p) => p.requires_main_lock);
  const nonLock = proposals.filter((p) => !p.requires_main_lock);
  // main 書き込みを伴う提案は優先順位（子を親より先、同列は番号昇順）で 1 件だけ出し、残りは deferred に列記する。
  const orderedLock = [...mainLock].sort(compareProposals);
  const selectedLock = orderedLock.slice(0, 1);
  const deferred = sortNumbers(orderedLock.slice(1).map((p) => p.issue));
  const all = [...selectedLock, ...nonLock].sort(compareProposals);
  return {
    proposals: all,
    waiting: [...waiting].sort((a, b) => a.issue - b.issue),
    deferred,
    unobservable: sortUnobservable(unobservable),
    summary: {
      proposals: all.length,
      main_lock_proposals: selectedLock.length,
      waiting: waiting.length,
      deferred: deferred.length,
      unobservable: unobservable.length,
    },
  };
}

function outputJson(output: AdfNextOutput): string {
  return JSON.stringify(output);
}

// ---------------------------------------------------------------------------
// 観測コンテキスト
// ---------------------------------------------------------------------------

interface ObservationContext {
  root: string;
  io: AdfNextIo;
  worktrees: readonly WorktreeEntry[];
  prs: readonly PrListEntry[];
  /** pr list の取得が成立しなかった（対象の PR 観測を fail-closed にする）。 */
  prsUnavailable: boolean;
  prDetailCache: Map<number, PrDetailEntry>;
}

function buildWorktrees(root: string, io: AdfNextIo): WorktreeEntry[] | null {
  const paths = io.listWorktrees(root);
  if (paths === null) return null;
  const rootPrefix = root.replace(/\\/g, "/").replace(/\/$/, "");
  const expectedParent = `${rootPrefix}/.worktrees`;
  const entries: WorktreeEntry[] = [];
  for (const raw of paths) {
    const normalized = raw.replace(/\\/g, "/").replace(/\/$/, "");
    const base = normalized.split("/").pop() ?? "";
    const parent = normalized.slice(0, normalized.length - base.length - 1);
    const m = /^(\d+)-[a-z][a-z0-9-]*$/.exec(base);
    if (m === null) continue;
    if (parent !== expectedParent) continue;
    const n = Number(m[1]);
    if (!Number.isInteger(n)) continue;
    entries.push({ path: normalized, issueNumber: n });
  }
  return entries.sort((a, b) => a.issueNumber - b.issueNumber);
}

function observeTarget(ctx: ObservationContext, number: number, state: "OPEN" | "CLOSED", parent: number | null): TargetObservation {
  const worktree = ctx.worktrees.find((entry) => entry.issueNumber === number) ?? null;
  const prs = ctx.prs.filter((pr) => issueNumberFromBranch(pr.headRefName) === number);
  let failureReason: string | null = null;
  if (prs.length > 1) {
    failureReason = "multiple-prs";
  } else if (ctx.prsUnavailable) {
    // pr list が成立しない場合、PR の不在を証明できない（fail-closed）。
    failureReason = "pr-observation-failed";
  }
  let git: GitState | null = null;
  if (worktree !== null && failureReason === null) {
    git = ctx.io.observeGit(worktree.path, "main");
    if (!git.obtainable) {
      git = null;
      failureReason = "git-observation-failed";
    }
  }
  return { number, parent, state, worktree, prs, git, failureReason };
}

function parsePrList(items: readonly Record<string, unknown>[]): PrListEntry[] {
  const out: PrListEntry[] = [];
  for (const entry of items) {
    const number = entry["number"];
    const headRefName = entry["headRefName"];
    if (typeof number !== "number" || typeof headRefName !== "string") continue;
    if (issueNumberFromBranch(headRefName) === null) continue;
    out.push({ number, headRefName });
  }
  return out.sort((a, b) => a.number - b.number);
}

// ---------------------------------------------------------------------------
// 対象集合の観測と判定（全体・--case 共通）
// ---------------------------------------------------------------------------

interface RootInfo {
  number: number;
  state: "OPEN" | "CLOSED";
  table: readonly ExecutionTableRow[];
}

interface ChildTitleIssue {
  number: number;
  parentCandidate: number;
}

type JudgeOutcome = { code: 0; result: RunResult } | { code: 2; diagnostic: string };

/**
 * Root の本文と実行構成表を取得し、実行構成表を持つ親を除いた対象を観測・分類して出力を組む。
 * 実行構成表を持つ親 Issue は提案・waiting・deferred・unobservable のいずれにも入れない。
 */
function judge(ctx: ObservationContext, rootNumbers: readonly number[], childTitleIssues: readonly ChildTitleIssue[], unobservable: UnobservableItem[]): JudgeOutcome {
  const { root, io } = ctx;
  const roots: RootInfo[] = [];
  for (const number of rootNumbers) {
    const read = ghRead(io, root, ARG_ISSUE_VIEW(number));
    if (read.transportFailed) return { code: 2, diagnostic: "collect subprocess unavailable" };
    const view = issueViewOf(read);
    if (view === null) {
      unobservable.push({ target: String(number), reason: "issue-view-failed" });
      continue;
    }
    roots.push({
      number: view.number,
      state: view.state === "CLOSED" ? "CLOSED" : "OPEN",
      table: readExecutionTable(view.body),
    });
  }
  // 子タイトル Issue の親子確定（親本文の実行構成表を正とする。載らないものは観測不能に置く）。
  const tableByRoot = new Map(roots.map((r) => [r.number, r.table] as const));
  for (const child of childTitleIssues) {
    const table = tableByRoot.get(child.parentCandidate);
    if (table === undefined || !table.some((row) => row.childNumber === child.number)) {
      unobservable.push({ target: String(child.number), reason: "execution-table-mismatch" });
    }
  }
  // 実行構成表に載る子の親と前提を組み立てる（同一の子が複数の親に載る場合は初出の親を採り、前提は併合する）。
  const childParent = new Map<number, number>();
  const dependsOnByChild = new Map<number, number[]>();
  for (const r of roots) {
    for (const row of r.table) {
      if (!childParent.has(row.childNumber)) childParent.set(row.childNumber, r.number);
      dependsOnByChild.set(row.childNumber, [...(dependsOnByChild.get(row.childNumber) ?? []), ...row.dependsOn]);
    }
  }
  // 実行構成表に載る子の state を個別に取得する（本文つきの全件取得はしない）。観測で欠けた子は観測不能に置く。
  const childStates = new Map<number, "OPEN" | "CLOSED">();
  for (const childNumber of sortNumbers([...childParent.keys()])) {
    const read = ghRead(io, root, ARG_ISSUE_VIEW(childNumber));
    if (read.transportFailed) return { code: 2, diagnostic: "collect subprocess unavailable" };
    const view = issueViewOf(read);
    if (view === null) {
      unobservable.push({ target: String(childNumber), reason: "issue-view-failed" });
      continue;
    }
    childStates.set(childNumber, view.state === "CLOSED" ? "CLOSED" : "OPEN");
  }
  // 観測対象: 実行構成表を持たない Root と、実行構成表に載る子。実行構成表を持つ親は対象から除外する。
  const targets: TargetObservation[] = [];
  for (const r of roots) {
    if (r.table.length === 0) targets.push(observeTarget(ctx, r.number, r.state, null));
  }
  for (const [childNumber, parent] of [...childParent.entries()].sort((a, b) => a[0] - b[0])) {
    const state = childStates.get(childNumber);
    if (state === undefined) continue;
    targets.push(observeTarget(ctx, childNumber, state, parent));
  }
  // 分類（PR 対象の個別観測を直列に実行する）。
  const classifications: { target: TargetObservation; classification: TargetClassification }[] = [];
  for (const target of targets) {
    let prDetailEntry: PrDetailEntry | null = null;
    const pr = target.prs[0];
    if (target.prs.length === 1 && pr !== undefined && target.failureReason === null) {
      const entry = fetchPrDetail(io, root, pr.number, ctx.prDetailCache);
      if (entry === null) return { code: 2, diagnostic: "collect subprocess unavailable" };
      if (entry.obtainable) prDetailEntry = entry;
      else target.failureReason = "pr-observation-failed";
    }
    classifications.push({ target, classification: classifyTarget(target, prDetailEntry) });
  }
  // 依存順の投入判定（未着手候補）。時刻・スロットの制御は固定で無効化する。
  const candidates: SlotCandidate[] = [];
  for (const { target, classification } of classifications) {
    if (classification.proposal?.task_state !== "unstarted") continue;
    candidates.push({ issue: String(target.number), dependsOn: (dependsOnByChild.get(target.number) ?? []).map((n) => String(n)) });
  }
  const records = new Map<string, ChildExecutionRecord>();
  for (const [childNumber, state] of childStates) records.set(String(childNumber), childRecordOf(childNumber, state));
  for (const deps of dependsOnByChild.values()) {
    for (const dep of deps) {
      if (!records.has(String(dep))) records.set(String(dep), childRecordOf(dep, undefined));
    }
  }
  const slotInput: SlotQueueInput = {
    candidates,
    records,
    activeIssues: [],
    maxActive: Number.MAX_SAFE_INTEGER,
    dependentMergeInFlight: null,
  };
  const admitted = new Set(planSlotAdmissions(slotInput).admissions);
  // 変更集合の交差判定（統合提案と waiting は PR の files、作業フォルダ残存は git の changedPaths）。
  // 観測不能対象は取得不能として交差判定に残す（取得不能が残存する間は交差の不存在を確定しない）。
  const changeSets: ChangeSetEntry[] = [];
  for (const { target, classification } of classifications) {
    if (target.failureReason !== null) {
      if (target.worktree !== null || target.prs.length >= 1) changeSets.push({ issue: target.number, obtainable: false, paths: [] });
      continue;
    }
    if (classification.prDetail !== null) {
      changeSets.push({ issue: target.number, obtainable: true, paths: classification.prDetail.files });
      continue;
    }
    if (target.worktree !== null && target.git !== null && target.git.obtainable) {
      changeSets.push({ issue: target.number, obtainable: true, paths: target.git.changedPaths });
    }
  }
  const siblingSets: SiblingChangedSet[] = changeSets.map((entry) => entry.obtainable
    ? { issue: String(entry.issue), obtainable: true, changedPaths: entry.paths }
    : { issue: String(entry.issue), obtainable: false });
  const siblingReport = detectSiblingIntersections(siblingSets);
  const conflictsBlocked = siblingReport.unobtainable.length > 0;
  const conflictsByIssue = new Map<number, number[]>();
  if (!conflictsBlocked) {
    for (const intersection of siblingReport.intersections) {
      const a = Number(intersection.issues[0] ?? "");
      const b = Number(intersection.issues[1] ?? "");
      if (!Number.isInteger(a) || !Number.isInteger(b)) continue;
      if (!conflictsByIssue.has(a)) conflictsByIssue.set(a, []);
      if (!conflictsByIssue.has(b)) conflictsByIssue.set(b, []);
      const listA = conflictsByIssue.get(a) ?? [];
      const listB = conflictsByIssue.get(b) ?? [];
      if (!listA.includes(b)) listA.push(b);
      if (!listB.includes(a)) listB.push(a);
    }
    for (const list of conflictsByIssue.values()) list.sort((x, y) => x - y);
  }
  // 出力の組立。観測に失敗した対象は unobservable に置き、提案にも deferred にも入れない。
  const proposals: Proposal[] = [];
  const waiting: WaitingItem[] = [];
  for (const { target, classification } of classifications) {
    const failureReason = target.failureReason ?? classification.failureReason;
    if (failureReason !== null) {
      const item: UnobservableItem = { target: String(target.number), reason: failureReason };
      if (failureReason === "task-state-unknown") item.task_state = "unknown";
      unobservable.push(item);
      continue;
    }
    if (classification.waiting !== null) {
      waiting.push(classification.waiting);
      continue;
    }
    const proposal = classification.proposal;
    if (proposal === null) continue;
    if (proposal.task_state === "unstarted") {
      if (!admitted.has(String(proposal.issue))) continue;
    } else {
      proposal.conflicts_with = conflictsBlocked ? null : (conflictsByIssue.get(proposal.issue) ?? []);
    }
    const providers = (dependsOnByChild.get(proposal.issue) ?? [])
      .map((dep) => records.get(String(dep)) ?? childRecordOf(dep, undefined));
    proposal.parallel_safe = computeParallelSafe(
      proposal.conflicts_with,
      isDependencySatisfied({ dependencyProviders: providers }).satisfied,
      proposal.requires_main_lock,
    );
    proposals.push(proposal);
  }
  return { code: 0, result: { exitCode: 0, output: outputJson(assembleOutput(proposals, waiting, unobservable)) } };
}

// ---------------------------------------------------------------------------
// 実行
// ---------------------------------------------------------------------------

export interface RunResult {
  exitCode: 0 | 1 | 2;
  output?: string;
  diagnostic?: string;
}

export function runNext(args: AdfNextArgs, io: AdfNextIo): RunResult {
  const dirs = io.resolveGitDirs(args.root);
  if (dirs === null) return { exitCode: 2, diagnostic: "git rev-parse failed" };
  const absolute = (value: string): string => resolve(args.root, value).replace(/\\/g, "/");
  if (absolute(dirs.gitDir) !== absolute(dirs.commonDir)) {
    // 従属の作業フォルダを --root に渡すと作業フォルダの探索がずれる。観測を始めずに停止する。
    return {
      exitCode: 2,
      diagnostic: "--root must be the main working tree of the repository (a subordinate worktree was given)",
    };
  }
  const root = resolve(args.root);
  const worktrees = buildWorktrees(root, io);
  if (worktrees === null) return { exitCode: 2, diagnostic: "git worktree list failed" };
  const prList = ghRead(io, root, ARG_PR_LIST);
  if (prList.transportFailed) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  const ctx: ObservationContext = {
    root,
    io,
    worktrees,
    prs: prList.unavailable ? [] : parsePrList(prList.items),
    prsUnavailable: prList.unavailable,
    prDetailCache: new Map(),
  };
  const unobservable: UnobservableItem[] = [];
  if (args.caseNumber !== null) {
    const outcome = judge(ctx, [args.caseNumber], [], unobservable);
    return outcome.code === 0 ? outcome.result : { exitCode: 2, diagnostic: outcome.diagnostic };
  }
  const issueList = ghRead(io, root, ARG_ISSUE_LIST);
  if (issueList.transportFailed) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  if (issueList.unavailable) {
    // 一覧の成立しない取得は空を対象なしの証拠に使わない（fail-closed）。0 件（empty）は観測成立。
    unobservable.push({ target: "issue-list", reason: `issue-list-${issueList.unavailableReason}` });
    return { exitCode: 0, output: outputJson(assembleOutput([], [], unobservable)) };
  }
  const rootNumbers: number[] = [];
  const childTitleIssues: ChildTitleIssue[] = [];
  for (const item of issueList.items) {
    const number = item["number"];
    const title = item["title"];
    if (typeof number !== "number" || typeof title !== "string") continue;
    const m = /^\[Case #(\d+)\]/.exec(title);
    if (m === null) rootNumbers.push(number);
    else childTitleIssues.push({ number, parentCandidate: Number(m[1]) });
  }
  const outcome = judge(ctx, sortNumbers(rootNumbers), childTitleIssues, unobservable);
  return outcome.code === 0 ? outcome.result : { exitCode: 2, diagnostic: outcome.diagnostic };
}

// ---------------------------------------------------------------------------
// 入口
// ---------------------------------------------------------------------------

function main(argv: readonly string[]): number {
  const parsed = parseArgs(argv);
  if ("error" in parsed) {
    console.error(`adf-next: ${parsed.error}`);
    return 1;
  }
  const root = resolve(parsed.args.root);
  if (!existsSync(root) || !existsSync(join(root, ".agentdev"))) {
    console.error(`adf-next: --root is not a workspace root (must contain .agentdev/): ${parsed.args.root}`);
    return 2;
  }
  const result = runNext(parsed.args, defaultIo);
  if (result.exitCode === 0 && result.output !== undefined) {
    console.log(result.output);
    return 0;
  }
  console.error(`adf-next: ${result.diagnostic ?? "observation failed"}`);
  return result.exitCode;
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}
