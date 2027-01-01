#!/usr/bin/env bun
//
// adf-next: 変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）の
// 次に起動すべき工程を永続状態（git・Issue・Pull Request・作業フォルダ・要件ドラフト・
// RU・親 Issue 本文の実行構成表）から判定して提案する読み取り専用 CLI。
//
// 起動: bun <skill 解決で得たパス>/adf-next.ts --root <dir> [--case N] [--ru ID] --json
// - 標準出力は 1 つの JSON 文書。診断は標準エラー出力。
// - 終了コード: 0 = JSON を出力した（提案 0 件を含む）。1 = 引数契約違反。
//   2 = --root が workspace root として解決できない、または観測全体が成立しない。
// - 副作用ゼロ。git は worktree list --porcelain と observeGitState（読取専用）のみ。
//   gh は case-open の collect_status_summary.ts を subprocess で起動する経路だけ
//   （監督スキルから gh を直接起動しない。gh 許可リストも定義しない）。
// - 前回実行の結果と工程の進行位置を保存せず、実行のたびに永続状態から導出する。

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { classifyResumePoint } from "../../../agentdev-workflow-case-auto/scripts/src/real-state.ts";
import type { ResumeObservation } from "../../../agentdev-workflow-case-auto/scripts/src/real-state.ts";
import { isDependencySatisfied } from "../../../agentdev-workflow-case-auto/scripts/src/wave-gate.ts";
import type { ChildExecutionRecord } from "../../../agentdev-workflow-case-auto/scripts/src/wave-gate.ts";
import { planSlotAdmissions } from "../../../agentdev-workflow-case-auto/scripts/src/slot_queue.ts";
import type { SlotCandidate, SlotQueueInput } from "../../../agentdev-workflow-case-auto/scripts/src/slot_queue.ts";
import { detectSiblingIntersections } from "../../../agentdev-workflow-case-auto/scripts/src/sibling-changes.ts";
import type { SiblingChangedSet } from "../../../agentdev-workflow-case-auto/scripts/src/sibling-changes.ts";
import { observeGitState } from "../../../agentdev-workflow-case-auto/scripts/src/git-state.ts";
import type { GitState } from "../../../agentdev-workflow-case-auto/scripts/src/git-state.ts";
export type { GitState };
import type { StatusSummaryReport } from "../../../agentdev-workflow-case-open/scripts/lib/status_summary_types.ts";
import { inspectCrossDependencies } from "../../../agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts";
import type {
  CaseDeclaration,
  CrossDependencyInspectionInput,
} from "../../../agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts";
import { EXECUTION_TABLE_HEADER, findChildRow } from "../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts";

/** gh 読取の collect subprocess に毎回明示する報告上限（既定値に頼らない）。 */
const COLLECT_LIMIT = 200;
const COLLECT_MAX_BYTES = 65536;

type Stage = "req-define" | "case-open" | "case-ready" | "case-run" | "case-close";
type TaskState = "unknown" | "pr" | "unstarted";

export interface Proposal {
  stage: Stage;
  issue: number | null;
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
  merge_state: string | null;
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

export interface DraftInfo {
  fileName: string;
  sourceRus: readonly string[];
  autoReady: boolean | null;
  declaredPaths: readonly string[];
}

export interface DraftsObservation {
  drafts: readonly DraftInfo[];
  failures: readonly string[];
}

export interface AdfNextIo {
  /** `git worktree list --porcelain` の worktree パス一覧。失敗は null。 */
  listWorktrees(root: string): readonly string[] | null;
  /** 作業フォルダの実変更集合の観測（読取専用）。 */
  observeGit(cwd: string, comparisonRef: string): GitState;
  /** collect_status_summary.ts を subprocess で起動して StatusSummaryReport を得る。subprocess 層の失敗は null。 */
  runCollect(root: string, issuesArgs: string): StatusSummaryReport | null;
  /** 要件ドラフトの観測。個別読取失敗は failures へ報告する。 */
  listDrafts(root: string): DraftsObservation;
  /** `git rev-parse` の --git-dir と --git-common-dir の値。失敗は null。 */
  resolveGitDirs(root: string): GitDirs | null;
}

/** `git rev-parse` で観測したリポジトリの git ディレクトリの組。 */
export interface GitDirs {
  gitDir: string;
  commonDir: string;
}

/** 1 件の gh 読取（collect subprocess 1 起動）の正規化結果。 */
interface GhIssuesResult {
  /** 観測全体が成立しない（subprocess 層の失敗）。CLI は終了コード 2。 */
  transportFailed: boolean;
  /** report.ok または issues section の status が要件を満たさない（fail-closed）。 */
  unavailable: boolean;
  /** unavailable の理由語（unobservable の reason に透過する）。 */
  unavailableReason: string;
  items: readonly Record<string, unknown>[];
}

interface IssueView {
  number: number;
  title: string;
  state: string;
  body: string;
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

// ---------------------------------------------------------------------------
// 引数解析
// ---------------------------------------------------------------------------

export interface AdfNextArgs {
  root: string;
  caseNumber: number | null;
  ruId: string | null;
}

export function parseArgs(argv: readonly string[]): { args: AdfNextArgs } | { error: string } {
  let root: string | null = null;
  let caseNumber: number | null = null;
  let ruId: string | null = null;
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
    } else if (flag === "--ru") {
      if (/\s/.test(value)) return { error: "--ru must be a single token without whitespace" };
      ruId = value;
    } else {
      return { error: `unknown argument: ${flag}` };
    }
  }
  if (root === null) return { error: "--root <dir> is required" };
  if (caseNumber !== null && ruId !== null) return { error: "--case and --ru are mutually exclusive" };
  return { args: { root, caseNumber, ruId } };
}

// ---------------------------------------------------------------------------
// 既定の観測（実物）
// ---------------------------------------------------------------------------

function parseIssuesResult(report: StatusSummaryReport | null): GhIssuesResult {
  if (report === null) {
    return { transportFailed: true, unavailable: true, unavailableReason: "collect-subprocess-unavailable", items: [] };
  }
  const issues = report.sections.issues;
  if (report.ok !== true) {
    return { transportFailed: false, unavailable: true, unavailableReason: "report-not-ok", items: [] };
  }
  if (issues === undefined || issues.status !== "ok") {
    const reason = issues === undefined ? "issues-section-missing" : `status-${issues.status}`;
    return { transportFailed: false, unavailable: true, unavailableReason: reason, items: [] };
  }
  return { transportFailed: false, unavailable: false, unavailableReason: "", items: issues.items };
}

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
      "../../../agentdev-workflow-case-open/scripts/src/collect_status_summary.ts",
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
  listDrafts(root) {
    const draftsDir = join(root, ".agentdev", "drafts");
    let names: string[];
    try {
      names = readdirSync(draftsDir)
        .filter((name) => /^req-draft-.*\.md$/.test(name))
        .sort();
    } catch {
      return { drafts: [], failures: [] };
    }
    const drafts: DraftInfo[] = [];
    const failures: string[] = [];
    for (const name of names) {
      let content: string;
      try {
        content = readFileSync(join(draftsDir, name), "utf8");
      } catch {
        failures.push(name);
        continue;
      }
      drafts.push(parseDraftContent(name, content));
    }
    return { drafts, failures };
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

/** 要件ドラフトの 1 ファイルを解析する（frontmatter の source_rus・auto_gate.auto_ready と宣言パス）。 */
function parseDraftContent(fileName: string, content: string): DraftInfo {
  const sourceRus: string[] = [];
  let inSourceRusList = false;
  let autoReady: boolean | null = null;
  const declaredPaths: string[] = [];
  for (const rawLine of content.split("\n")) {
    const line = rawLine.replace(/\r$/, "");
    const flow = /^\s*source_rus:\s*\[(.*)\]\s*$/.exec(line);
    if (flow !== null) {
      for (const item of flow[1]?.split(",") ?? []) {
        const value = item.trim();
        if (value !== "") sourceRus.push(value);
      }
      inSourceRusList = false;
      continue;
    }
    if (/^\s*source_rus:\s*$/.test(line)) {
      inSourceRusList = true;
      continue;
    }
    if (inSourceRusList) {
      const item = /^\s*-\s*(\S+)\s*$/.exec(line);
      if (item !== null) {
        sourceRus.push(item[1] ?? "");
        continue;
      }
      inSourceRusList = false;
    }
    const auto = /^\s*auto_ready:\s*(true|false)\s*$/.exec(line);
    if (auto !== null && autoReady === null) autoReady = auto[1] === "true";
    const target = /^\s*target:\s*(\S+)\s*$/.exec(line);
    if (target !== null && (target[1] ?? "").includes("/")) declaredPaths.push(target[1] ?? "");
    const hints = /^\s*ownership_hints:\s*(\S+)\s*$/.exec(line);
    if (hints !== null && (hints[1] ?? "").includes("/")) declaredPaths.push(hints[1] ?? "");
  }
  return { fileName, sourceRus, autoReady, declaredPaths };
}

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

/** 設計 PR（definition・definition-amend ブランチ）は Definition 確定（case-ready）の統合。 */
function integrationStageOf(headRefName: string): Stage {
  if (/^definition\/issue-\d+$/.test(headRefName) || /^definition-amend\/issue-\d+$/.test(headRefName)) {
    return "case-ready";
  }
  return "case-close";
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

function issueViewFromItem(item: Record<string, unknown> | undefined): IssueView | null {
  if (item === undefined) return null;
  const number = item["number"];
  const title = item["title"];
  const state = item["state"];
  const body = item["body"];
  if (typeof number !== "number" || typeof title !== "string" || typeof state !== "string") return null;
  return { number, title, state, body: typeof body === "string" ? body : "" };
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

// ---------------------------------------------------------------------------
// gh 読取（collect subprocess を 1 起動 = 1 gh コマンドで直列に実行する）
// ---------------------------------------------------------------------------

function ghCollect(io: AdfNextIo, root: string, issuesArgs: string): GhIssuesResult {
  return parseIssuesResult(io.runCollect(root, issuesArgs));
}

function ghCollectIssueView(io: AdfNextIo, root: string, issueNumber: number): { transportFailed: boolean; view: IssueView | null } {
  const parsed = ghCollect(io, root, `issue view ${issueNumber} --json number,title,state,body`);
  if (parsed.transportFailed) return { transportFailed: true, view: null };
  const view = issueViewFromItem(parsed.items[0]);
  return { transportFailed: false, view };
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

interface PrDetailEntry {
  obtainable: boolean;
  detail: PrDetail | null;
}

/** pr view の個別観測。subprocess 層の失敗・形式不良は obtainable false（対象の観測不能）。 */
function fetchPrDetail(io: AdfNextIo, root: string, prNumber: number, cache: Map<number, PrDetailEntry>): PrDetailEntry {
  const cached = cache.get(prNumber);
  if (cached !== undefined) return cached;
  const parsed = ghCollect(io, root, `pr view ${prNumber} --json files,mergeStateStatus,headRefName`);
  let detail: PrDetail | null = null;
  if (!parsed.transportFailed && !parsed.unavailable && parsed.items.length === 1) {
    const item = parsed.items[0];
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
  /** case-run 候補の依存先（実行構成表の前提）。 */
  dependsOn: readonly number[];
  /** PR 対象の個別観測結果（統合提案・waiting の根拠と変更集合源）。 */
  prDetail: PrDetail | null;
}

/** 対象を Design の段階判定の規則で分類する（再開点分類は case-auto の classifyResumePoint を再利用）。 */
function classifyTarget(target: TargetObservation, prDetailEntry: PrDetailEntry | null): TargetClassification {
  const n = target.number;
  if (target.failureReason !== null) {
    return { proposal: null, waiting: null, failureReason: target.failureReason, dependsOn: [], prDetail: null };
  }
  const pullRequest: "absent" | "open" = target.prs.length === 1 ? "open" : "absent";
  const git = target.git;
  const worktreeChanges = git !== null && git.obtainable
    ? { obtainable: true, hasCommittedChanges: git.committed.length > 0, hasUncommittedChanges: git.uncommitted.length > 0 }
    : { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: false };
  const resume: ResumeObservation = {
    taskState: "untried",
    issue: String(n),
    delegationResponse: "none",
    worktree: target.worktree === null
      ? { obtainable: true, hasCommittedChanges: false, hasUncommittedChanges: false }
      : worktreeChanges,
    pullRequest,
    recordedOutcome: "none",
    issueClosed: target.state === "CLOSED",
    ownershipConfirmed: true,
  };
  const decision = classifyResumePoint(resume);
  if (decision.resumePoint === "completed-saved" && target.state === "CLOSED") {
    // CLOSED → 完了。提案なし。
    return { proposal: null, waiting: null, failureReason: null, dependsOn: [], prDetail: null };
  }
  if (decision.resumePoint === "partial") {
    // OPEN・Pull Request なし・作業フォルダ残存。新規投入の候補から外し、
    // task_state unknown の報告として観測不能扱いに置く（REQ 側の報告義務）。
    return {
      proposal: null,
      waiting: null,
      failureReason: "task-state-unknown",
      dependsOn: [],
      prDetail: null,
    };
  }
  if (decision.resumePoint === "completed-saved") {
    // OPEN かつ Pull Request あり（classifyResumePoint の collect-result 経路）。
    const detail = prDetailEntry !== null && prDetailEntry.obtainable ? prDetailEntry.detail : null;
    if (detail === null) {
      return { proposal: null, waiting: null, failureReason: "pr-observation-failed", dependsOn: [], prDetail: null };
    }
    const stage = integrationStageOf(detail.headRefName);
    if (detail.mergeStateStatus === "CLEAN") {
      const worktreeNote = target.worktree !== null ? "、作業フォルダ残存（task_state unknown）" : "、作業フォルダなし";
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
        dependsOn: [],
        prDetail: detail,
      };
    }
    // DIRTY / BEHIND / BLOCKED / UNKNOWN 等は統合できない状態として waiting に置く（merge_state は変換しない）。
    return {
      proposal: null,
      waiting: { issue: n, stage, merge_state: detail.mergeStateStatus, reason: "merge-state-not-clean" },
      failureReason: null,
      dependsOn: [],
      prDetail: detail,
    };
  }
  // 未着手（untried）: 作業フォルダなし・Pull Request なし。
  return {
    proposal: {
      stage: "case-run",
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
    dependsOn: [],
    prDetail: null,
  };
}

/** Epic 子の実行観測レコードを合成する（Issue CLOSED の子は完了かつ受入済みと読み替える）。 */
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
  const deferred = sortNumbers(orderedLock.slice(1).map((p) => p.issue ?? 0));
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

function compareProposals(a: Proposal, b: Proposal): number {
  const aParent = a.parent === null ? 1 : 0;
  const bParent = b.parent === null ? 1 : 0;
  if (aParent !== bParent) return aParent - bParent;
  return (a.issue ?? 0) - (b.issue ?? 0);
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
  unobservable: UnobservableItem[];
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
// 対象集合の観測と判定（全体・--case・--ru Root 共通）
// ---------------------------------------------------------------------------

interface RootInfo {
  number: number;
  state: "OPEN" | "CLOSED";
  title: string;
  table: readonly ExecutionTableRow[];
}

interface ChildTitleIssue {
  number: number;
  parentCandidate: number;
}

function classifyAndAssemble(ctx: ObservationContext, rootNumbers: readonly number[], childTitleIssues: readonly ChildTitleIssue[]): { code: 0 | 2; result?: RunResult } {
  const unobservable = ctx.unobservable;
  // Root の本文と実行構成表を取得する。
  const roots: RootInfo[] = [];
  for (const number of rootNumbers) {
    const fetched = ghCollectIssueView(ctx.io, ctx.root, number);
    if (fetched.transportFailed) return { code: 2 };
    if (fetched.view === null) {
      unobservable.push({ target: String(number), reason: "issue-view-failed" });
      continue;
    }
    roots.push({
      number: fetched.view.number,
      state: fetched.view.state === "CLOSED" ? "CLOSED" : "OPEN",
      title: fetched.view.title,
      table: readExecutionTable(fetched.view.body),
    });
  }
  // 子タイトル Issue の親子確定（親本文の実行構成表を正とする。載らないものは観測不能に置く）。
  const tablesByRoot = new Map<number, readonly ExecutionTableRow[]>();
  for (const rootInfo of roots) tablesByRoot.set(rootInfo.number, rootInfo.table);
  const formalChildren: { parent: number; number: number }[] = [];
  for (const childTitle of childTitleIssues) {
    const table = tablesByRoot.get(childTitle.parentCandidate);
    if (table !== undefined && table.some((row) => row.childNumber === childTitle.number)) {
      formalChildren.push({ parent: childTitle.parentCandidate, number: childTitle.number });
    } else {
      unobservable.push({ target: String(childTitle.number), reason: "execution-table-mismatch" });
    }
  }
  // 実行構成表に載る子の state を個別に取得する（本文つきの全件取得はしない）。
  const childStates = new Map<number, "OPEN" | "CLOSED">();
  const tableRows: { parent: number; row: ExecutionTableRow }[] = [];
  for (const rootInfo of roots) {
    for (const row of rootInfo.table) tableRows.push({ parent: rootInfo.number, row });
  }
  for (const entry of tableRows) {
    if (childStates.has(entry.row.childNumber)) continue;
    const fetched = ghCollectIssueView(ctx.io, ctx.root, entry.row.childNumber);
    if (fetched.transportFailed) return { code: 2 };
    if (fetched.view === null) {
      unobservable.push({ target: String(entry.row.childNumber), reason: "issue-view-failed" });
      continue;
    }
    childStates.set(fetched.view.number, fetched.view.state === "CLOSED" ? "CLOSED" : "OPEN");
  }
  // 観測対象（Root と Epic 子）を組み立てて分類する。実行構成表を持つ親 Epic は分類対象から除外する:
  // 子に OPEN がある親は提案を立てず（Design の段階判定 4）、全ての子が CLOSED の親は後段の case-close 判定に任せる。
  const targets: TargetObservation[] = [];
  for (const rootInfo of roots) {
    if (rootInfo.table.length > 0) continue;
    targets.push(observeTarget(ctx, rootInfo.number, rootInfo.state, null));
  }
  const seenChildren = new Set<number>();
  for (const entry of tableRows) {
    const state = childStates.get(entry.row.childNumber);
    if (state === undefined || seenChildren.has(entry.row.childNumber)) continue;
    seenChildren.add(entry.row.childNumber);
    targets.push(observeTarget(ctx, entry.row.childNumber, state, entry.parent));
  }
  // 分類（PR 対象の個別観測を直列に実行する）。
  const classifications: { target: TargetObservation; classification: TargetClassification }[] = [];
  const prDetailsByIssue = new Map<number, PrDetail | null>();
  for (const target of targets) {
    let prDetailEntry: PrDetailEntry | null = null;
    if (target.prs.length === 1 && target.failureReason === null) {
      prDetailEntry = fetchPrDetail(ctx.io, ctx.root, target.prs[0]?.number ?? 0, ctx.prDetailCache);
      if (!prDetailEntry.obtainable) {
        target.failureReason = "pr-observation-failed";
        prDetailEntry = null;
      } else {
        prDetailsByIssue.set(target.number, prDetailEntry.detail);
      }
    }
    if (target.failureReason !== null) {
      prDetailEntry = null;
    }
    classifications.push({ target, classification: classifyTarget(target, prDetailEntry) });
  }
  // 依存判定（未着手候補）: case-auto の planSlotAdmissions を使う（時刻・スロット制御は固定で無効化する）。
  // 前提は実行構成表の前提列から注入する（分類関数は前提を持たない）。
  const dependsOnByChild = new Map<number, number[]>();
  for (const entry of tableRows) {
    const existing = dependsOnByChild.get(entry.row.childNumber) ?? [];
    dependsOnByChild.set(entry.row.childNumber, [...existing, ...entry.row.dependsOn]);
  }
  const candidates: SlotCandidate[] = [];
  const records = new Map<string, ChildExecutionRecord>();
  for (const { target, classification } of classifications) {
    if (target.failureReason !== null || classification.proposal === null || classification.proposal.stage !== "case-run") continue;
    const dependsOn = target.parent !== null ? (dependsOnByChild.get(target.number) ?? []) : [];
    candidates.push({ issue: String(target.number), dependsOn: dependsOn.map((n) => String(n)) });
  }
  for (const [childNumber, state] of childStates.entries()) {
    records.set(String(childNumber), childRecordOf(childNumber, state));
  }
  for (const entry of tableRows) {
    for (const dep of entry.row.dependsOn) {
      if (!records.has(String(dep))) records.set(String(dep), childRecordOf(dep, childStates.get(dep)));
    }
  }
  const slotInput: SlotQueueInput = {
    candidates,
    records,
    activeIssues: [],
    maxActive: Number.MAX_SAFE_INTEGER,
    dependentMergeInFlight: null,
  };
  const slotPlan = planSlotAdmissions(slotInput);
  const admitted = new Set(slotPlan.admissions);
  // 変更集合の観測（統合提案・waiting は PR の files、作業フォルダ残存は git の changedPaths、
  // 観測不能対象は取得不能として交差判定に残す（検出不能が残存する間は交差の不存在を確定しない）。
  const changeSets: ChangeSetEntry[] = [];
  for (const { target, classification } of classifications) {
    if (target.failureReason !== null) {
      if (target.worktree !== null) changeSets.push({ issue: target.number, obtainable: false, paths: [] });
      else if (target.prs.length >= 1) changeSets.push({ issue: target.number, obtainable: false, paths: [] });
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
  // 結果の組立。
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
    if (proposal.stage === "case-run") {
      if (!admitted.has(String(proposal.issue))) continue;
      // 未着手は実変更集合が未確定のため conflicts_with は null（空の一覧ではない）。
      // conflicts_with が null の提案は parallel_safe にならない（Design の算出規則）。
      proposal.conflicts_with = null;
      proposal.parallel_safe = false;
      proposals.push(proposal);
      continue;
    }
    const conflicts = conflictsBlocked ? null : (conflictsByIssue.get(proposal.issue ?? -1) ?? []);
    proposal.conflicts_with = conflicts;
    proposal.parallel_safe = false;
    proposals.push(proposal);
  }
  // 親 Epic の判定（全ての子 Issue が CLOSED のときに限り case-close を提案）。
  for (const rootInfo of roots) {
    const childNumbersOfRoot = rootInfo.table.map((row) => row.childNumber);
    if (childNumbersOfRoot.length === 0) continue;
    if (!childNumbersOfRoot.every((n) => childStates.has(n))) continue; // 観測で欠けた子がある間は提案を立てない。
    const allClosed = childNumbersOfRoot.every((n) => childStates.get(n) === "CLOSED");
    if (!allClosed || rootInfo.state !== "OPEN") continue;
    proposals.push({
      stage: "case-close",
      issue: rootInfo.number,
      parent: null,
      merge_state: null,
      conflicts_with: null,
      parallel_safe: false,
      requires_main_lock: true,
      task_state: "unstarted",
      basis: `すべての子 Issue（${childNumbersOfRoot.map((n) => `#${n}`).join(", ")}）が CLOSED`,
    });
  }
  const result: RunResult = {
    exitCode: 0,
    output: outputJson(assembleOutput(proposals, waiting, unobservable)),
  };
  return { code: 0, result };
}

// ---------------------------------------------------------------------------
// モード別の実行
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
  if (args.ruId !== null) return runRuMode(args, io);
  if (args.caseNumber !== null) return runCaseMode(args, io);
  return runAllMode(args, io);
}

function buildContext(root: string, io: AdfNextIo, unobservable: UnobservableItem[]): { code: 0 | 2; ctx?: ObservationContext; diagnostic?: string } {
  const worktrees = buildWorktrees(root, io);
  if (worktrees === null) return { code: 2, diagnostic: "git worktree list failed" };
  const prList = ghCollect(io, root, "pr list --state open --json number,headRefName");
  if (prList.transportFailed) return { code: 2, diagnostic: "collect subprocess unavailable for pr list" };
  return {
    code: 0,
    ctx: {
      root,
      io,
      worktrees,
      prs: prList.unavailable ? [] : parsePrList(prList.items),
      prsUnavailable: prList.unavailable,
      prDetailCache: new Map(),
      unobservable,
    },
  };
}

/** --ru ID 指定時の判定。draft がある間は前段の工程を案内し、なければ Issue を検索する。 */
function runRuMode(args: AdfNextArgs, io: AdfNextIo): RunResult {
  const root = resolve(args.root);
  const ruId = args.ruId ?? "";
  const unobservable: UnobservableItem[] = [];
  const draftsObs = io.listDrafts(root);
  for (const failure of draftsObs.failures) {
    unobservable.push({ target: `draft:${failure}`, reason: "draft-read-failed" });
  }
  const matched = draftsObs.drafts.filter((d) => d.sourceRus.includes(ruId));
  if (matched.length > 0) return runRuDraftProposal(root, io, ruId, matched, unobservable);
  return runRuIssueSearch(root, io, ruId, unobservable);
}

/** --ru で draft がある間は前段の工程を案内する（未解決の質問が残れば req-define、残らなければ case-open）。 */
function runRuDraftProposal(root: string, io: AdfNextIo, ruId: string, matched: readonly DraftInfo[], unobservable: UnobservableItem[]): RunResult {
  const built = buildContext(root, io, unobservable);
  if (built.code !== 0) return { exitCode: 2, diagnostic: built.diagnostic ?? "observation could not start" };
  const ctx = built.ctx;
  if (ctx === undefined) return { exitCode: 2, diagnostic: "observation could not start" };
  // 交差判定の相手（作業フォルダ・Pull Request を持つ Case）の実変更集合を観測する。
  const changeSets: ChangeSetEntry[] = [];
  for (const pr of ctx.prs) {
    const issueNumber = issueNumberFromBranch(pr.headRefName);
    if (issueNumber === null) continue;
    const sameIssue = ctx.prs.filter((p) => issueNumberFromBranch(p.headRefName) === issueNumber);
    if (sameIssue.length !== 1) continue;
    const entry = fetchPrDetail(io, root, pr.number, ctx.prDetailCache);
    changeSets.push(entry.obtainable && entry.detail !== null
      ? { issue: issueNumber, obtainable: true, paths: entry.detail.files }
      : { issue: issueNumber, obtainable: false, paths: [] });
  }
  const prIssueNumbers = new Set(ctx.prs.map((pr) => issueNumberFromBranch(pr.headRefName) ?? -1));
  for (const worktree of ctx.worktrees) {
    if (prIssueNumbers.has(worktree.issueNumber)) continue;
    const git = io.observeGit(worktree.path, "main");
    changeSets.push(git !== null && git.obtainable
      ? { issue: worktree.issueNumber, obtainable: true, paths: git.changedPaths }
      : { issue: worktree.issueNumber, obtainable: false, paths: [] });
  }
  const unobtainable = changeSets.some((entry) => !entry.obtainable) || ctx.prsUnavailable;
  const allReady = matched.every((d) => d.autoReady === true);
  const stage: Stage = allReady ? "case-open" : "req-define";
  const declaration = [...matched.flatMap((d) => d.declaredPaths)];
  let conflictsWith: number[] | null;
  if (unobtainable) {
    // 比較相手の変更集合が取得できない間は重なりなしと確定しない。
    conflictsWith = null;
  } else if (declaration.length === 0) {
    // 宣言パスを組み立てられない draft は重なりを判定できない。
    conflictsWith = null;
  } else {
    const input: CrossDependencyInspectionInput = {
      mode: "case-open",
      current_case: {
        case_ref: ruId,
        epic_ref: null,
        artifact_paths: declaration,
        target_rows: [],
        is_epic_intake: false,
      },
      unclosed_cases: changeSets.map((entry): CaseDeclaration => ({
        case_ref: String(entry.issue),
        epic_ref: null,
        artifact_paths: [...entry.paths],
        target_rows: [],
      })),
    };
    const report = inspectCrossDependencies(input, () => {
      throw new Error("shared areas are not used by adf-next");
    });
    const conflicts: number[] = [];
    for (const warning of report.condition_a.warnings) {
      if (!warning.cases.includes(ruId)) continue;
      for (const c of warning.cases) {
        if (c === ruId) continue;
        const num = Number(c);
        if (Number.isInteger(num) && !conflicts.includes(num)) conflicts.push(num);
      }
    }
    conflicts.sort((a, b) => a - b);
    conflictsWith = conflicts;
  }
  const basisDrafts = matched.map((d) => `${d.fileName} auto_ready=${d.autoReady === null ? "unknown" : String(d.autoReady)}`).join(", ");
  const parallelSafe = conflictsWith !== null
    && conflictsWith.length === 0
    && isDependencySatisfied({ dependencyProviders: [] }).satisfied;
  const proposal: Proposal = {
    stage,
    issue: null,
    parent: null,
    merge_state: null,
    conflicts_with: conflictsWith,
    parallel_safe: parallelSafe,
    requires_main_lock: false,
    task_state: "unstarted",
    basis: `draft: ${basisDrafts}（RU ${ruId}）`,
  };
  return { exitCode: 0, output: outputJson(assembleOutput([proposal], [], unobservable)) };
}

/** --ru で draft がない場合は本文に RU ID を含む Issue を検索して次の工程を判定する。 */
function runRuIssueSearch(root: string, io: AdfNextIo, ruId: string, unobservable: UnobservableItem[]): RunResult {
  const built = buildContext(root, io, unobservable);
  if (built.code !== 0) return { exitCode: 2, diagnostic: built.diagnostic ?? "observation could not start" };
  const ctx = built.ctx;
  if (ctx === undefined) return { exitCode: 2, diagnostic: "observation could not start" };
  const search = ghCollect(io, root, `issue list --search ${ruId} --state all --json number,title,state`);
  if (search.transportFailed) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  if (search.unavailable) {
    // 検索の成立しない取得は空を対象なしの証拠に使わない。
    const reason = search.unavailableReason === "status-empty" ? "issue-not-found" : `issue-search-${search.unavailableReason}`;
    unobservable.push({ target: ruId, reason });
    return { exitCode: 0, output: outputJson(assembleOutput([], [], unobservable)) };
  }
  // 候補の本文を個別に取得して RU ID の包含で確定する（検索語のトークン化に依存しない）。
  const matched: IssueView[] = [];
  for (const item of search.items) {
    const listed = issueViewFromItem(item);
    if (listed === null) continue;
    const fetched = ghCollectIssueView(io, root, listed.number);
    if (fetched.transportFailed) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
    if (fetched.view === null) {
      unobservable.push({ target: String(listed.number), reason: "issue-view-failed" });
      continue;
    }
    if (fetched.view.body.includes(ruId)) matched.push(fetched.view);
  }
  if (matched.length === 0) {
    unobservable.push({ target: ruId, reason: "issue-not-found" });
    return { exitCode: 0, output: outputJson(assembleOutput([], [], unobservable)) };
  }
  // 該当の整理: 他の該当 Issue の実行構成表に子として載っている Issue はその子、残りを Root とする。
  const childOf = new Map<number, number>();
  for (const view of matched) {
    const table = readExecutionTable(view.body);
    for (const row of table) {
      if (matched.some((m) => m.number === row.childNumber) && !childOf.has(row.childNumber)) {
        childOf.set(row.childNumber, view.number);
      }
    }
  }
  const rootNumbers = matched.filter((view) => !childOf.has(view.number)).map((view) => view.number).sort((a, b) => a - b);
  if (rootNumbers.length === 0) {
    unobservable.push({ target: ruId, reason: "issue-not-found" });
    return { exitCode: 0, output: outputJson(assembleOutput([], [], unobservable)) };
  }
  // 該当 Issue 間で子と確定したものを子として渡す（Root にまとめられ、別の Root として数えられない）。
  const childTitleIssues: ChildTitleIssue[] = [];
  for (const [childNumber, parentNumber] of childOf.entries()) {
    if (rootNumbers.includes(parentNumber)) childTitleIssues.push({ number: childNumber, parentCandidate: parentNumber });
    else unobservable.push({ target: String(childNumber), reason: "execution-table-mismatch" });
  }
  const assembled = classifyAndAssemble(ctx, rootNumbers, childTitleIssues);
  if (assembled.code !== 0) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  return assembled.result ?? { exitCode: 2, diagnostic: "observation failed" };
}

/** --case N 指定時はその Issue とその子に観測と提案を限定する。 */
function runCaseMode(args: AdfNextArgs, io: AdfNextIo): RunResult {
  const root = resolve(args.root);
  const caseNumber = args.caseNumber ?? 0;
  const unobservable: UnobservableItem[] = [];
  const built = buildContext(root, io, unobservable);
  if (built.code !== 0) return { exitCode: 2, diagnostic: built.diagnostic ?? "observation could not start" };
  const ctx = built.ctx;
  if (ctx === undefined) return { exitCode: 2, diagnostic: "observation could not start" };
  const assembled = classifyAndAssemble(ctx, [caseNumber], []);
  if (assembled.code !== 0) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  return assembled.result ?? { exitCode: 2, diagnostic: "observation failed" };
}

/** 全体モード: OPEN の Issue を [Case #N] の N ごとにまとめ、各 Root を対象にする。 */
function runAllMode(args: AdfNextArgs, io: AdfNextIo): RunResult {
  const root = resolve(args.root);
  const unobservable: UnobservableItem[] = [];
  const built = buildContext(root, io, unobservable);
  if (built.code !== 0) return { exitCode: 2, diagnostic: built.diagnostic ?? "observation could not start" };
  const ctx = built.ctx;
  if (ctx === undefined) return { exitCode: 2, diagnostic: "observation could not start" };
  const issueList = ghCollect(io, root, "issue list --state open --json number,title");
  if (issueList.transportFailed) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  if (issueList.unavailable) {
    // 一覧の成立しない取得は空を対象なしの証拠に使わない（fail-closed）。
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
  const assembled = classifyAndAssemble(ctx, sortNumbers(rootNumbers), childTitleIssues);
  if (assembled.code !== 0) return { exitCode: 2, diagnostic: "collect subprocess unavailable" };
  return assembled.result ?? { exitCode: 2, diagnostic: "observation failed" };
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
