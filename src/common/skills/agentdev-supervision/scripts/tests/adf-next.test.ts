//
// adf-next の振る舞いと構造不変条件の検証。
// - TS-001: 起動と引数・出力契約（subprocess + gh shim の統合経路）
// - TS-002: 読み取り専用・無副作用・gh 読取の collect subprocess 統一（統合経路 + ソース構造検査）
// - TS-003: JSON 出力項目の意味（io mock で全分岐）
// - TS-004: fail-closed と状態の読み替え（io mock で全分岐）
// - TS-005: SKILL.md の構造（4 要素の見出しと再実行の不変制約）
// - TS-007: 配布境界（配布物に内部 ID・開発用参照を書かない）
// - TS-008: 構成要素の登録（manifest・トレーサビリティ sidecar）
// - TS-009: 決定性と無保存（統合経路）
// - TS-010: junction 経由と src パスの同一出力
// - TS-011: scripts/ を cwd に tsc --noEmit
// テストは CLI の振る舞いと構造不変条件だけを対象とし、SKILL.md の本文の文言は固定しない。
//

import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, rmdirSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { computeParallelSafe, parseArgs, runNext } from "../src/adf-next.ts";
import type { AdfNextIo, AdfNextOutput } from "../src/adf-next.ts";
import type { GitState } from "../lib/git-state.ts";
import type { StatusSummaryReport } from "../lib/status_summary_types.ts";

const SCRIPTS_DIR = fileURLToPath(new URL("..", import.meta.url)).replace(/[\\/]$/, "");
const SRC_DIR = `${SCRIPTS_DIR}/src`;
const LIB_DIR = `${SCRIPTS_DIR}/lib`;
const SKILL_DIR = fileURLToPath(new URL("../..", import.meta.url)).replace(/[\\/]$/, "");
const REPO_ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url)).replace(/[\\/]$/, "");
const ADF_NEXT_PATH = `${SRC_DIR}/adf-next.ts`;
const MOCK_ROOT = "C:/mock-root";

/** adf-next.ts が collect へ渡す gh 引数（COLLECT_LIMIT 200 の 1 件多い上限を gh 側へ明示する）。 */
const ARG_ISSUE_LIST = "issue list --state open --limit 201 --json number,title";
const ARG_PR_LIST = "pr list --state open --limit 201 --json number,headRefName";
const ARG_ISSUE_VIEW = (n: number): string => `issue view ${n} --json number,title,state,body`;
const ARG_PR_VIEW = (n: number): string => `pr view ${n} --json files,mergeStateStatus,headRefName`;

// ---------------------------------------------------------------------------
// io mock
// ---------------------------------------------------------------------------

interface WorktreeMock {
  issueNumber: number;
  committed: string[];
  uncommitted: string[];
  fail: boolean;
}

type ListStatus = "ok" | "empty" | "partial" | "unavailable" | "skipped";

interface MockSetup {
  worktrees: WorktreeMock[];
  issueViews: Map<number, { title: string; state: string; body: string }>;
  issueViewFailures: Set<number>;
  openIssues: { number: number; title: string }[];
  issueListStatus: ListStatus;
  issueListReportOkFalse: boolean;
  prList: { number: number; headRefName: string }[];
  prListStatus: ListStatus;
  prListReportOkFalse: boolean;
  prViews: Map<number, { mergeStateStatus: string; files: string[]; headRefName: string }>;
  prViewFailures: Set<number>;
  gitDirs: { gitDir: string; commonDir: string } | null;
  listWorktreesFail: boolean;
  /** collect subprocess が起動せず報告が読めない（transportFailed）。 */
  collectUnavailable: boolean;
  collectedArgs: string[];
}

function freshSetup(): MockSetup {
  return {
    worktrees: [],
    issueViews: new Map(),
    issueViewFailures: new Set(),
    openIssues: [],
    issueListStatus: "ok",
    issueListReportOkFalse: false,
    prList: [],
    prListStatus: "ok",
    prListReportOkFalse: false,
    prViews: new Map(),
    prViewFailures: new Set(),
    gitDirs: { gitDir: `${MOCK_ROOT}/.git`, commonDir: `${MOCK_ROOT}/.git` },
    listWorktreesFail: false,
    collectUnavailable: false,
    collectedArgs: [],
  };
}

/** collect_status_summary.ts の報告形式。partial は上限で 1 件切り詰めた形にする。 */
function report(status: ListStatus, items: Record<string, unknown>[] = []): StatusSummaryReport {
  const cut = status === "partial" ? Math.max(items.length - 1, 0) : items.length;
  return {
    ok: true,
    root: MOCK_ROOT,
    sections: { issues: { status, total: items.length, returned: cut, offset: 0, limit: cut, items: items.slice(0, cut) } },
    output_bytes: 100,
  };
}

function okFalseReport(): StatusSummaryReport {
  return { ok: false, root: MOCK_ROOT, sections: {}, output_bytes: 100, error: "mock: report not ok" };
}

function makeIo(setup: MockSetup): AdfNextIo {
  return {
    listWorktrees: () => {
      if (setup.listWorktreesFail) return null;
      return setup.worktrees.map((w) => `${MOCK_ROOT}/.worktrees/${w.issueNumber}-feature`);
    },
    observeGit: (cwd: string): GitState => {
      const m = /\.worktrees\/(\d+)-[a-z]/.exec(cwd.replace(/\\/g, "/"));
      const n = m !== null ? Number(m[1]) : null;
      const w = setup.worktrees.find((entry) => entry.issueNumber === n);
      if (w === undefined || w.fail) return { obtainable: false, reason: "mock: git observation failed" };
      return {
        obtainable: true,
        baseSha: "1111111111111111111111111111111111111111",
        headSha: "2222222222222222222222222222222222222222",
        committed: w.committed,
        uncommitted: w.uncommitted,
        changedPaths: [...new Set([...w.committed, ...w.uncommitted])].sort(),
      };
    },
    runCollect: (_root: string, issuesArgs: string): StatusSummaryReport | null => {
      setup.collectedArgs.push(issuesArgs);
      if (setup.collectUnavailable) return null;
      const viewM = /^issue view (\d+) --json number,title,state,body$/.exec(issuesArgs);
      if (viewM !== null) {
        const n = Number(viewM[1]);
        if (setup.issueViewFailures.has(n)) return okFalseReport();
        const v = setup.issueViews.get(n);
        if (v === undefined) return okFalseReport();
        return report("ok", [{ number: n, title: v.title, state: v.state, body: v.body }]);
      }
      const prViewM = /^pr view (\d+) --json files,mergeStateStatus,headRefName$/.exec(issuesArgs);
      if (prViewM !== null) {
        const n = Number(prViewM[1]);
        if (setup.prViewFailures.has(n)) return okFalseReport();
        const v = setup.prViews.get(n);
        if (v === undefined) return okFalseReport();
        return report("ok", [{ number: n, mergeStateStatus: v.mergeStateStatus, headRefName: v.headRefName, files: v.files.map((p) => ({ path: p })) }]);
      }
      if (issuesArgs === ARG_PR_LIST) {
        if (setup.prListReportOkFalse) return okFalseReport();
        return report(setup.prListStatus, setup.prList.map((p) => ({ number: p.number, headRefName: p.headRefName })));
      }
      if (issuesArgs === ARG_ISSUE_LIST) {
        if (setup.issueListReportOkFalse) return okFalseReport();
        return report(setup.issueListStatus, setup.openIssues.map((i) => ({ number: i.number, title: i.title })));
      }
      return okFalseReport();
    },
    resolveGitDirs: () => setup.gitDirs,
  };
}

interface RunOutcome {
  code: number;
  output: AdfNextOutput | null;
  diagnostic: string | undefined;
}

function runMock(setup: MockSetup, opts?: { caseNumber?: number }): RunOutcome {
  const result = runNext({ root: MOCK_ROOT, caseNumber: opts?.caseNumber ?? null }, makeIo(setup));
  const output = result.exitCode === 0 && result.output !== undefined ? (JSON.parse(result.output) as AdfNextOutput) : null;
  return { code: result.exitCode, output, diagnostic: result.diagnostic };
}

function epicBody(children: { n: number; dep: string }[]): string {
  return [
    "| Wave | Issue | 前提 | 状態 |",
    "|---|---|---|---|",
    ...children.map((c) => `| 1 | #${c.n} | ${c.dep} | pending |`),
  ].join("\n");
}

function addIssue(setup: MockSetup, n: number, title: string, state: "OPEN" | "CLOSED" = "OPEN", body = ""): void {
  setup.issueViews.set(n, { title, state, body });
  if (state === "OPEN") setup.openIssues.push({ number: n, title });
}

function setupPrCase(setup: MockSetup, issueNumber: number, prNumber: number, branch: string, mergeState: string, files: string[]): void {
  addIssue(setup, issueNumber, `Case ${issueNumber}`);
  setup.prList.push({ number: prNumber, headRefName: branch });
  setup.prViews.set(prNumber, { mergeStateStatus: mergeState, files, headRefName: branch });
}

/** 出力に現れた Issue 番号の全体（proposals・waiting・deferred・数値 target の unobservable）。 */
function mentionedIssues(output: AdfNextOutput | null): number[] {
  if (output === null) return [];
  return [
    ...output.proposals.map((p) => p.issue),
    ...output.waiting.map((w) => w.issue),
    ...output.deferred,
    ...output.unobservable.map((u) => Number(u.target)).filter((n) => Number.isInteger(n)),
  ];
}

function unobservableReasons(output: AdfNextOutput | null, target: string): string[] {
  return (output?.unobservable ?? []).filter((u) => u.target === target).map((u) => u.reason);
}

// ---------------------------------------------------------------------------
// 引数契約（TS-001 の引数部分）
// ---------------------------------------------------------------------------

describe("TS-001: parseArgs の引数契約は --root・--case・--json の 3 つだけ", () => {
  test("--root と --json を受理し、--json は値を取らない", () => {
    const parsed = parseArgs(["--root", "C:/x", "--json"]);
    expect("error" in parsed).toBe(false);
    if ("args" in parsed) {
      expect(parsed.args.root).toBe("C:/x");
      expect(parsed.args.caseNumber).toBeNull();
    }
    expect("error" in parseArgs(["--root", "C:/x"])).toBe(false);
    expect("error" in parseArgs(["--json", "--root", "C:/x", "--case", "100"])).toBe(false);
  });

  test("--root 欠落は引数契約違反", () => {
    expect("error" in parseArgs(["--json"])).toBe(true);
    expect("error" in parseArgs([])).toBe(true);
  });

  test("--case は正の整数のみ", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--case", "0"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case", "abc"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case", "1.5"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case", "100"])).toBe(false);
  });

  test("--ru とその他の未知の引数は引数契約違反", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--ru", "RU-0501"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--other"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case"])).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// TS-003: JSON 出力項目の意味
// ---------------------------------------------------------------------------

describe("TS-003: JSON 出力項目の意味", () => {
  test("(a) 変更集合が確定し他の Issue と重なる: conflicts_with に重なる Issue 番号が入り、残りの main 書き込み候補は deferred に入る", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/a.ts"]);
    const { code, output } = runMock(setup);
    expect(code).toBe(0);
    expect(output?.proposals).toHaveLength(1);
    const p = output?.proposals[0];
    expect(p?.issue).toBe(101);
    expect(p?.stage).toBe("case-fast");
    expect(p?.requires_main_lock).toBe(true);
    expect(p?.parallel_safe).toBe(false);
    expect(p?.conflicts_with).toEqual([102]);
    expect(p?.task_state).toBe("pr");
    expect(p?.merge_state).toBe("CLEAN");
    expect(output?.deferred).toEqual([102]);
  });

  test("(b) 変更集合が確定し重ならない: conflicts_with が空配列になる", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.conflicts_with).toEqual([]);
    expect(output?.deferred).toEqual([102]);
  });

  test("(c) 未着手: stage case-fast、conflicts_with は null（空配列ではない）、parallel_safe false、requires_main_lock false、task_state unstarted", () => {
    const setup = freshSetup();
    addIssue(setup, 103, "Case 103");
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    const p = output?.proposals[0];
    expect(p?.stage).toBe("case-fast");
    expect(p?.issue).toBe(103);
    expect(p?.parent).toBeNull();
    expect(p?.conflicts_with).toBeNull();
    expect(p?.parallel_safe).toBe(false);
    expect(p?.requires_main_lock).toBe(false);
    expect(p?.task_state).toBe("unstarted");
    expect(p?.merge_state).toBeNull();
    expect(typeof p?.basis).toBe("string");
    expect(p?.basis.length).toBeGreaterThan(0);
  });

  test("(d) 設計 PR（definition/issue-N）CLEAN は stage case-define で requires_main_lock true、実装 PR は stage case-fast", () => {
    const setup = freshSetup();
    setupPrCase(setup, 111, 10, "definition/issue-111", "CLEAN", ["design/a.md"]);
    setupPrCase(setup, 112, 11, "feature/issue-112", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup);
    const stages = new Map((output?.proposals ?? []).map((p) => [p.issue, p.stage] as const));
    expect(stages.get(111)).toBe("case-define");
    expect(stages.get(112)).toBeUndefined();
    // 同列（親なし）は番号昇順で 111 が選ばれ、112 は deferred に入る。
    expect(output?.deferred).toEqual([112]);
    expect(output?.proposals[0]?.requires_main_lock).toBe(true);
    expect(output?.proposals[0]?.task_state).toBe("pr");
  });

  test("(e) merge_state は GitHub の値のまま透過（CLEAN は提案、それ以外は waiting に変換なしで出る）", () => {
    const setup = freshSetup();
    setupPrCase(setup, 104, 3, "feature/issue-104", "DIRTY", ["src/a.ts"]);
    setupPrCase(setup, 105, 4, "feature/issue-105", "BEHIND", ["src/a.ts"]);
    setupPrCase(setup, 106, 5, "feature/issue-106", "BLOCKED", ["src/a.ts"]);
    setupPrCase(setup, 107, 6, "fix/issue-107", "SOME_UNKNOWN_VALUE", ["src/a.ts"]);
    setupPrCase(setup, 108, 7, "feature/issue-108", "CLEAN", ["src/a.ts"]);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.issue).toBe(108);
    expect(output?.proposals[0]?.merge_state).toBe("CLEAN");
    const waitingByIssue = new Map((output?.waiting ?? []).map((w) => [w.issue, w] as const));
    expect(waitingByIssue.get(104)?.merge_state).toBe("DIRTY");
    expect(waitingByIssue.get(105)?.merge_state).toBe("BEHIND");
    expect(waitingByIssue.get(106)?.merge_state).toBe("BLOCKED");
    expect(waitingByIssue.get(107)?.merge_state).toBe("SOME_UNKNOWN_VALUE");
    expect(waitingByIssue.get(107)?.stage).toBe("case-fast");
    for (const w of output?.waiting ?? []) expect(w.reason).toBe("merge-state-not-clean");
    expect(output?.waiting.map((w) => w.issue)).toEqual([104, 105, 106, 107]);
  });

  test("(f) main 書き込み候補が 2 件以上: requires_main_lock true の提案は 1 件だけで残りは deferred、summary の件数が整合する", () => {
    const setup = freshSetup();
    setupPrCase(setup, 109, 8, "feature/issue-109", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 110, 9, "feature/issue-110", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup);
    const locks = (output?.proposals ?? []).filter((p) => p.requires_main_lock);
    expect(locks).toHaveLength(1);
    expect(output?.deferred).toEqual([110]);
    expect(output?.summary).toEqual({ proposals: 1, main_lock_proposals: 1, waiting: 0, deferred: 1, unobservable: 0 });
  });

  test("(g) 実行構成表の子の統合が Root の統合より優先される（同列は番号昇順）", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }]));
    addIssue(setup, 201, "[Case #200] 子 201");
    setup.prList.push({ number: 12, headRefName: "feature/issue-201" });
    setup.prViews.set(12, { mergeStateStatus: "CLEAN", files: ["src/a.ts"], headRefName: "feature/issue-201" });
    setupPrCase(setup, 500, 13, "feature/issue-500", "CLEAN", ["src/z.ts"]);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.issue).toBe(201);
    expect(output?.proposals[0]?.parent).toBe(200);
    expect(output?.deferred).toEqual([500]);
  });

  test("(h) 兄弟の 1 件の変更集合だけが取得できない場合、取得できた兄弟の conflicts_with も null になる", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/b.ts"]);
    setup.prViewFailures.add(2);
    const { output } = runMock(setup);
    expect(unobservableReasons(output, "102")).toEqual(["pr-observation-failed"]);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.issue).toBe(101);
    expect(output?.proposals[0]?.conflicts_with).toBeNull();
  });

  test("(i) parallel_safe は重なりなし確定・依存充足・main 書き込み不要の 3 条件が全て成り立つときだけ true", () => {
    expect(computeParallelSafe([], true, false)).toBe(true);
    expect(computeParallelSafe(null, true, false)).toBe(false);
    expect(computeParallelSafe([102], true, false)).toBe(false);
    expect(computeParallelSafe([], false, false)).toBe(false);
    expect(computeParallelSafe([], true, true)).toBe(false);
  });

  test("(j) CLOSED の Issue は提案・waiting・deferred・unobservable のいずれにも現れない（一覧取得後に close された場合も同じ）", () => {
    const setup = freshSetup();
    addIssue(setup, 120, "Case 120", "CLOSED");
    setup.openIssues.push({ number: 120, title: "Case 120" });
    addIssue(setup, 121, "Case 121");
    const { output } = runMock(setup);
    expect(mentionedIssues(output)).not.toContain(120);
    expect(mentionedIssues(output)).toContain(121);
  });

  test("(k) 作業フォルダが残り Pull Request が CLEAN の Issue は統合提案に入り、task_state は unknown のまま", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 116, committed: ["src/g.txt"], uncommitted: [], fail: false });
    setupPrCase(setup, 116, 11, "feature/issue-116", "CLEAN", ["src/g.txt"]);
    const { output } = runMock(setup);
    const p = output?.proposals.find((x) => x.issue === 116);
    expect(p?.stage).toBe("case-fast");
    expect(p?.task_state).toBe("unknown");
    expect(p?.requires_main_lock).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// TS-004: fail-closed と状態の読み替え
// ---------------------------------------------------------------------------

describe("TS-004: fail-closed と状態の読み替え", () => {
  test("(a) 作業フォルダが残り Pull Request がない OPEN の Issue は新規投入の提案に含まれず、task_state unknown の報告が現れる", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 113, committed: ["src/f.txt"], uncommitted: [], fail: false });
    addIssue(setup, 113, "Case 113");
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    const item = (output?.unobservable ?? []).find((u) => u.target === "113");
    expect(item).toEqual({ target: "113", reason: "task-state-unknown", task_state: "unknown" });
  });

  test("(a) 作業フォルダに変更がなくても作業フォルダが残れば task_state unknown（実行が戻ったか判別できない）", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 117, committed: [], uncommitted: [], fail: false });
    addIssue(setup, 117, "Case 117");
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(unobservableReasons(output, "117")).toEqual(["task-state-unknown"]);
  });

  test("(b) Issue 本文の gh 取得失敗: 提案 0 件で unobservable に入り、変更なし・完了として扱われない", () => {
    const setup = freshSetup();
    addIssue(setup, 114, "Case 114");
    setup.issueViewFailures.add(114);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(output?.waiting).toHaveLength(0);
    expect(output?.deferred).toHaveLength(0);
    expect(unobservableReasons(output, "114")).toEqual(["issue-view-failed"]);
  });

  test("(b) 作業フォルダの git 観測失敗も観測不能（未試行・変更なしと判定しない）", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 115, committed: [], uncommitted: [], fail: true });
    addIssue(setup, 115, "Case 115");
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(unobservableReasons(output, "115")).toEqual(["git-observation-failed"]);
  });

  test("(c) 子が全て CLOSED の親 Issue は提案・waiting・deferred・unobservable のいずれにも現れず、子も出力に残らない", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }]));
    addIssue(setup, 201, "[Case #200] 子", "CLOSED");
    const { output } = runMock(setup);
    expect(output).toEqual({
      proposals: [], waiting: [], deferred: [], unobservable: [],
      summary: { proposals: 0, main_lock_proposals: 0, waiting: 0, deferred: 0, unobservable: 0 },
    });
  });

  test("(d) 子に OPEN がある親 Issue: 親は出力に現れず、未着手の子は case-fast 候補になる", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }]));
    addIssue(setup, 201, "[Case #200] 子 201");
    const { output } = runMock(setup);
    expect(mentionedIssues(output)).not.toContain(200);
    const child = output?.proposals.find((p) => p.issue === 201);
    expect(child?.stage).toBe("case-fast");
    expect(child?.parent).toBe(200);
    expect(child?.task_state).toBe("unstarted");
  });

  test("(e) 前提の子が CLOSED なら依存充足、OPEN なら未充足（CLOSED の子は受入済みと読み替える）", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }, { n: 202, dep: "" }, { n: 203, dep: "#201" }, { n: 204, dep: "#202" }]));
    addIssue(setup, 201, "[Case #200] 子 201", "CLOSED");
    addIssue(setup, 202, "[Case #200] 子 202");
    addIssue(setup, 203, "[Case #200] 子 203");
    addIssue(setup, 204, "[Case #200] 子 204");
    const { output } = runMock(setup);
    const proposed = (output?.proposals ?? []).map((p) => p.issue);
    expect(proposed).toContain(202);
    expect(proposed).toContain(203);
    expect(proposed).not.toContain(204);
    // 未充足の 204 は提案でも unobservable でもない（前提は親本文からだけ得ており、受入評価は入力していない）。
    expect(mentionedIssues(output)).not.toContain(204);
  });

  test("(f) 観測で欠けた子がある場合、その子は観測不能になり、前提に持つ兄弟は投入されない（fail-closed）", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }, { n: 205, dep: "" }, { n: 206, dep: "#205" }]));
    addIssue(setup, 201, "[Case #200] 子 201", "CLOSED");
    setup.issueViewFailures.add(205);
    addIssue(setup, 206, "[Case #200] 子 206");
    const { output } = runMock(setup);
    expect(unobservableReasons(output, "205")).toEqual(["issue-view-failed"]);
    expect(mentionedIssues(output)).not.toContain(206);
    expect(mentionedIssues(output)).not.toContain(200);
  });

  test("(g) 子タイトルの Issue が親の実行構成表に載らない場合、別の Root として数えられず観測不能に置く", () => {
    const setup = freshSetup();
    addIssue(setup, 210, "Case 210", "OPEN", epicBody([{ n: 212, dep: "" }]));
    addIssue(setup, 211, "[Case #210] 表外の子");
    addIssue(setup, 212, "[Case #210] 子 212");
    const { output } = runMock(setup);
    expect(unobservableReasons(output, "211")).toEqual(["execution-table-mismatch"]);
    expect((output?.proposals ?? []).some((p) => p.issue === 211)).toBe(false);
    expect((output?.proposals ?? []).some((p) => p.issue === 212 && p.parent === 210)).toBe(true);
  });

  test("(h) 親の本文取得に失敗した場合、親は観測不能になり、その子タイトルの Issue は親子を確定できず観測不能になる", () => {
    const setup = freshSetup();
    addIssue(setup, 220, "Epic 220");
    setup.issueViewFailures.add(220);
    addIssue(setup, 221, "[Case #220] 子 221");
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(unobservableReasons(output, "220")).toEqual(["issue-view-failed"]);
    expect(unobservableReasons(output, "221")).toEqual(["execution-table-mismatch"]);
  });

  test("(i) 同一 Issue に複数の OPEN PR がある場合、どの PR が正か判定できず観測不能に置く", () => {
    const setup = freshSetup();
    addIssue(setup, 230, "Case 230");
    setup.prList.push({ number: 20, headRefName: "feature/issue-230" }, { number: 21, headRefName: "fix/issue-230" });
    setup.prViews.set(20, { mergeStateStatus: "CLEAN", files: ["src/x.ts"], headRefName: "feature/issue-230" });
    setup.prViews.set(21, { mergeStateStatus: "CLEAN", files: ["src/x.ts"], headRefName: "fix/issue-230" });
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(unobservableReasons(output, "230")).toEqual(["multiple-prs"]);
  });

  test("(j) issue list の status partial は観測不能として扱い、空の結果を対象なしの証拠に使わない", () => {
    const setup = freshSetup();
    addIssue(setup, 101, "Case 101");
    setup.issueListStatus = "partial";
    const { code, output } = runMock(setup);
    expect(code).toBe(0);
    expect(output?.proposals).toHaveLength(0);
    expect(output?.unobservable).toEqual([{ target: "issue-list", reason: "issue-list-status-partial" }]);
  });

  test("(j) issue list の status unavailable・skipped、ok: false も観測不能", () => {
    for (const [status, reason] of [["unavailable", "issue-list-status-unavailable"], ["skipped", "issue-list-status-skipped"]] as const) {
      const setup = freshSetup();
      setup.issueListStatus = status;
      const { output } = runMock(setup);
      expect(output?.proposals).toHaveLength(0);
      expect(output?.unobservable).toEqual([{ target: "issue-list", reason }]);
    }
    const okFalse = freshSetup();
    okFalse.issueListReportOkFalse = true;
    const { output } = runMock(okFalse);
    expect(output?.proposals).toHaveLength(0);
    expect(output?.unobservable).toEqual([{ target: "issue-list", reason: "issue-list-report-not-ok" }]);
  });

  test("(j) issue list が 0 件（empty）は観測成立: 提案 0 件で unobservable も空、終了コード 0", () => {
    const setup = freshSetup();
    setup.issueListStatus = "empty";
    const { code, output } = runMock(setup);
    expect(code).toBe(0);
    expect(output?.proposals).toEqual([]);
    expect(output?.unobservable).toEqual([]);
    expect(output?.summary.proposals).toBe(0);
    expect(output?.summary.unobservable).toBe(0);
  });

  test("(k) pr list が 0 件（empty）は観測成立: 全対象を Pull Request なしとして扱い、未着手の提案が出る", () => {
    const setup = freshSetup();
    addIssue(setup, 101, "Case 101");
    setup.prListStatus = "empty";
    const { code, output } = runMock(setup);
    expect(code).toBe(0);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.issue).toBe(101);
    expect(output?.proposals[0]?.task_state).toBe("unstarted");
    expect(output?.unobservable).toEqual([]);
  });

  test("(k) pr list が成立しない場合、全対象の PR 観測を成立しなかったものとして扱い、各対象を pr-observation-failed で unobservable に置く", () => {
    for (const kind of ["unavailable", "ok-false"] as const) {
      const setup = freshSetup();
      addIssue(setup, 101, "Case 101");
      addIssue(setup, 102, "Case 102");
      if (kind === "unavailable") setup.prListStatus = "unavailable";
      else setup.prListReportOkFalse = true;
      const { code, output } = runMock(setup);
      expect(code).toBe(0);
      expect(output?.proposals).toHaveLength(0);
      expect(output?.unobservable).toEqual([
        { target: "101", reason: "pr-observation-failed" },
        { target: "102", reason: "pr-observation-failed" },
      ]);
    }
  });

  test("(l) pr view の取得失敗は当該対象だけを pr-observation-failed にし、他の対象の判定は続く", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/b.ts"]);
    setup.prViewFailures.add(1);
    addIssue(setup, 103, "Case 103");
    const { output } = runMock(setup);
    expect(unobservableReasons(output, "101")).toEqual(["pr-observation-failed"]);
    const proposed = (output?.proposals ?? []).map((p) => p.issue);
    expect(proposed).toContain(102);
    expect(proposed).toContain(103);
  });

  test("(m) --case N は N とその子に観測と提案を限定し、N の実行構成表を持つ親は出力に含めない", () => {
    const setup = freshSetup();
    addIssue(setup, 300, "Epic 300", "OPEN", epicBody([{ n: 301, dep: "" }]));
    addIssue(setup, 301, "[Case #300] 子 301");
    addIssue(setup, 400, "Case 400");
    const { code, output } = runMock(setup, { caseNumber: 300 });
    expect(code).toBe(0);
    expect(mentionedIssues(output)).toEqual([301]);
    expect(setup.collectedArgs).not.toContain(ARG_ISSUE_LIST);
  });

  test("(m) --case N で N が実行構成表を持たない場合、N 自身が対象になる", () => {
    const setup = freshSetup();
    addIssue(setup, 400, "Case 400");
    addIssue(setup, 401, "Case 401");
    const { output } = runMock(setup, { caseNumber: 400 });
    expect(mentionedIssues(output)).toEqual([400]);
    expect(output?.proposals[0]?.parent).toBeNull();
  });

  test("(n) --case N で N の本文取得に失敗した場合は観測不能で終了コード 0", () => {
    const setup = freshSetup();
    addIssue(setup, 400, "Case 400");
    setup.issueViewFailures.add(400);
    const { code, output } = runMock(setup, { caseNumber: 400 });
    expect(code).toBe(0);
    expect(output?.proposals).toHaveLength(0);
    expect(unobservableReasons(output, "400")).toEqual(["issue-view-failed"]);
  });

  test("(o) --root に従属の作業フォルダのパスが渡されたときは観測を始めず終了コード 2 で停止する", () => {
    const setup = freshSetup();
    setup.gitDirs = { gitDir: `${MOCK_ROOT}/.git/worktrees/113-feature`, commonDir: `${MOCK_ROOT}/.git` };
    addIssue(setup, 113, "Case 113");
    const { code, output, diagnostic } = runMock(setup);
    expect(code).toBe(2);
    expect(output).toBeNull();
    expect(diagnostic).toBeDefined();
    expect(setup.collectedArgs).toEqual([]);
  });

  test("(p) collect subprocess の報告が読めない場合（起動しない・空・JSON 不正）は終了コード 2", () => {
    const setup = freshSetup();
    addIssue(setup, 113, "Case 113");
    setup.collectUnavailable = true;
    const { code, output } = runMock(setup);
    expect(code).toBe(2);
    expect(output).toBeNull();
  });

  test("(q) git worktree list が失敗した場合は終了コード 2", () => {
    const setup = freshSetup();
    setup.listWorktreesFail = true;
    const { code } = runMock(setup);
    expect(code).toBe(2);
  });

  test("(r) unobservable は target の数値昇順で並び、task_state は task-state-unknown のときだけ併記される", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 113, committed: [], uncommitted: [], fail: false });
    addIssue(setup, 113, "Case 113");
    setup.issueViewFailures.add(120);
    addIssue(setup, 120, "Case 120");
    const { output } = runMock(setup);
    expect(output?.unobservable).toEqual([
      { target: "113", reason: "task-state-unknown", task_state: "unknown" },
      { target: "120", reason: "issue-view-failed" },
    ]);
  });
});

// ---------------------------------------------------------------------------
// TS-002: gh 読取は collect subprocess 経路に統一され、起動引数に境界がある
// ---------------------------------------------------------------------------

describe("TS-002: gh 読取は collect subprocess 経路に統一され、gh 許可リストは collect_status_summary.ts が持つ", () => {
  test("io mock: 起動引数は issue/pr × list/view に限定され、一覧に body を含まず、検索を使わない", () => {
    const setup = freshSetup();
    addIssue(setup, 200, "Epic 200", "OPEN", epicBody([{ n: 201, dep: "" }]));
    addIssue(setup, 201, "[Case #200] 子 201");
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setup.worktrees.push({ issueNumber: 102, committed: ["src/f.txt"], uncommitted: [], fail: false });
    addIssue(setup, 102, "Case 102");
    runMock(setup);
    expect(setup.collectedArgs).toContain(ARG_ISSUE_LIST);
    expect(setup.collectedArgs).toContain(ARG_PR_LIST);
    for (const args of setup.collectedArgs) {
      expect(/^(?:issue|pr) (?:list|view) /.test(args)).toBe(true);
      expect(args).not.toContain("--search");
      if (args.startsWith("issue list") || args.startsWith("pr list")) {
        expect(args).not.toContain("body");
        expect(args).toContain("--limit ");
      }
    }
    // issue view は Root と実行構成表の子だけ（本文つきの全件取得はしない）。各 1 回。
    const views = setup.collectedArgs.filter((args) => args.startsWith("issue view")).map((args) => Number(/issue view (\d+)/.exec(args)?.[1]));
    expect([...views].sort((a, b) => a - b)).toEqual([101, 102, 200, 201]);
    expect(new Set(views).size).toBe(views.length);
    expect(setup.collectedArgs).toContain(ARG_PR_VIEW(1));
  });

  test("ソース構造不変条件: gh の直接起動が 0 件、write 系の処理が 0 件、collect 起動が 1 箇所で --limit と --max-bytes を明示する", () => {
    const src = readFileSync(ADF_NEXT_PATH, "utf8");
    expect(src.includes('spawnSync("gh"')).toBe(false);
    expect(src.includes("Bun.spawn")).toBe(false);
    expect(src.includes("writeFileSync")).toBe(false);
    expect(src.includes("appendFileSync")).toBe(false);
    expect(src.includes("rmSync")).toBe(false);
    expect(src.includes("mkdirSync")).toBe(false);
    expect(src.includes("fetch(")).toBe(false);
    expect(src.includes("git commit")).toBe(false);
    expect(src.includes("git push")).toBe(false);
    expect(src.includes("git checkout")).toBe(false);
    expect(src.includes("git fetch")).toBe(false);
    expect((src.match(/collect_status_summary\.ts",\s*import\.meta\.url/g) ?? []).length).toBe(1);
    expect(src.includes('"--limit", String(COLLECT_LIMIT)')).toBe(true);
    expect(src.includes('"--max-bytes", String(COLLECT_MAX_BYTES)')).toBe(true);
    expect(src.includes('spawnSync(process.execPath, [')).toBe(true);
    expect(src.includes('"git", ["worktree", "list", "--porcelain"]')).toBe(true);
  });

  test("ソース構造不変条件: gh 許可リストは collect_status_summary.ts だけが持ち、adf-next.ts は持たない", () => {
    const collect = readFileSync(`${LIB_DIR}/collect_status_summary.ts`, "utf8");
    const next = readFileSync(ADF_NEXT_PATH, "utf8");
    expect(collect.includes('new Set(["issue", "pr"])')).toBe(true);
    expect(collect.includes('new Set(["list", "view"])')).toBe(true);
    expect(next.includes("GH_READ_RESOURCES")).toBe(false);
    expect(next.includes("GH_READ_ACTIONS")).toBe(false);
  });

  test("再利用する部品の棚卸し: lib/ に adf-next.ts が使わないモジュールが残らない", () => {
    const libs = readdirSync(LIB_DIR).filter((name) => name.endsWith(".ts")).sort();
    expect(libs).toEqual([
      "collect_status_summary.ts",
      "git-state.ts",
      "preparation.ts",
      "real-state.ts",
      "sibling-changes.ts",
      "slot_queue.ts",
      "status_summary.ts",
      "status_summary_types.ts",
      "wave-gate.ts",
    ]);
    const waveGate = readFileSync(`${LIB_DIR}/wave-gate.ts`, "utf8");
    for (const name of ["canCloseEpic", "canDispatchNewExecution", "canRedelegateLevel2", "isWaveConverged"]) {
      expect(waveGate.includes(name)).toBe(false);
    }
    const preparation = readFileSync(`${LIB_DIR}/preparation.ts`, "utf8");
    expect(preparation.includes("planNextDispatch")).toBe(false);
    expect(preparation.includes("verifyPreparation")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// TS-005: SKILL.md の構造
// ---------------------------------------------------------------------------

describe("TS-005: SKILL.md は 4 要素の見出しと再実行の不変制約を持つ薄いハンドブック", () => {
  const skill = readFileSync(`${SKILL_DIR}/SKILL.md`, "utf8");
  const lines = skill.replace(/\r\n/g, "\n").trimEnd().split("\n");

  test("frontmatter は name と description のみ、description は 600 字以内", () => {
    expect(lines[0]).toBe("---");
    const end = lines.indexOf("---", 1);
    expect(end).toBeGreaterThan(0);
    const keys = lines.slice(1, end).filter((l) => l.trim() !== "").map((l) => /^([A-Za-z_]+):/.exec(l)?.[1]);
    expect(keys).toEqual(["name", "description"]);
    const description = lines.slice(1, end).find((l) => l.startsWith("description:"))?.slice("description:".length).trim() ?? "";
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(600);
  });

  test("基本ループ・停止条件・不変制約・裁量と学習の領域の 4 見出しを含む", () => {
    for (const heading of ["## 基本ループ", "## 停止条件", "## 不変制約", "## 裁量と学習の領域"]) {
      expect(lines).toContain(heading);
    }
  });

  test("不変制約に毎回の再実行と前回提案の再利用禁止が記載されている", () => {
    const start = lines.indexOf("## 不変制約");
    const end = lines.indexOf("## 裁量と学習の領域");
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const invariants = lines.slice(start, end).join("\n");
    expect(invariants).toContain("再実行");
    expect(invariants).toContain("再利用しない");
  });

  test("30〜40 行・10 KB 以内", () => {
    expect(lines.length).toBeGreaterThanOrEqual(30);
    expect(lines.length).toBeLessThanOrEqual(40);
    expect(Buffer.byteLength(skill, "utf8")).toBeLessThanOrEqual(10 * 1024);
  });
});

// ---------------------------------------------------------------------------
// TS-007: 配布境界
// ---------------------------------------------------------------------------

describe("TS-007: 配布境界", () => {
  const distributionFiles = [
    ADF_NEXT_PATH,
    ...readdirSync(LIB_DIR).filter((name) => name.endsWith(".ts")).sort().map((name) => `${LIB_DIR}/${name}`),
    `${SKILL_DIR}/SKILL.md`,
  ];

  test("配布物に大文字接頭辞の ID、宣言マーカー、開発用の文書パスが含まれない", () => {
    const idPattern = /\b[A-Z]{2,}-\d+\b/g;
    const markerPattern = new RegExp(`${["ADF", "COVERS"].join("-")}\\s*\\(`);
    const docsPattern = /docs[\\/](?:adr|requirements|specs|decisions)[\\/]/g;
    for (const file of distributionFiles) {
      const text = readFileSync(file, "utf8");
      expect({ file, hits: [...text.matchAll(idPattern)].map((m) => String(m[0])) }).toEqual({ file, hits: [] });
      expect({ file, hits: text.match(markerPattern) ?? [] }).toEqual({ file, hits: [] });
      expect({ file, hits: text.match(docsPattern) ?? [] }).toEqual({ file, hits: [] });
    }
  });
});

// ---------------------------------------------------------------------------
// TS-008: 構成要素の登録
// ---------------------------------------------------------------------------

describe("TS-008: 構成要素の登録", () => {
  test("配布 manifest の skills に agentdev-supervision が載る", () => {
    const manifest = readFileSync(`${REPO_ROOT}/src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml`, "utf8");
    expect(/^\s*-\s+agentdev-supervision\s*$/m.test(manifest)).toBe(true);
  });

  test("トレーサビリティ sidecar が CLI と試験を実装・検証として指し、指されたファイルが実在する", () => {
    const sidecarPath = `${REPO_ROOT}/traceability/agentdev-supervision.yaml`;
    expect(existsSync(sidecarPath)).toBe(true);
    const sidecar = readFileSync(sidecarPath, "utf8");
    expect(sidecar).toContain("component: agentdev-supervision");
    expect(sidecar).toContain("src/common/skills/agentdev-supervision/scripts/src/adf-next.ts:");
    expect(sidecar).toContain("src/common/skills/agentdev-supervision/scripts/tests/adf-next.test.ts:");
    expect(sidecar).toContain("src/common/skills/agentdev-supervision/SKILL.md:");
    expect(existsSync(ADF_NEXT_PATH)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 統合テスト（subprocess + gh shim）: TS-001・TS-002・TS-009・TS-010
// ---------------------------------------------------------------------------

let fixtureDir: string | null = null;
let shimDir: string | null = null;
let noBinDir: string | null = null;
let junctionPath: string | null = null;

function configFile(): string {
  return join(shimDir ?? "", "gh-config.json");
}

function setResponses(responses: { args: string; items?: unknown[]; fail?: boolean; stderr?: string }[]): void {
  writeFileSync(configFile(), JSON.stringify({ responses }, null, 2), "utf8");
}

function shimEnv(): Record<string, string | undefined> {
  const pathSep = process.platform === "win32" ? ";" : ":";
  return {
    ...process.env,
    PATH: `${shimDir ?? ""}${pathSep}${process.env.PATH ?? ""}`,
    ADF_NEXT_TEST_DIR: shimDir ?? "",
  };
}

function runCli(entry: string, args: string[], env: Record<string, string | undefined> = shimEnv()): { status: number; stdout: string; stderr: string } {
  const r = spawnSync(process.execPath, [entry, ...args], { encoding: "utf8", env, timeout: 240_000 });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function runNextCli(args: string[]): { status: number; stdout: string; stderr: string } {
  return runCli(ADF_NEXT_PATH, ["--root", fixtureDir ?? "", ...args]);
}

/** 作業ツリーのファイル集合（.git 内部は git 自身の管理領域なので比較対象から外す）。 */
function walkFiles(dir: string, base: string = dir): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === join(base, ".git")) continue;
      out.push(...walkFiles(full, base));
    } else {
      out.push(full.slice(base.length + 1).replace(/\\/g, "/"));
    }
  }
  return out.sort();
}

function ghRecordFile(): string {
  return join(shimDir ?? "", "gh-record.jsonl");
}

function readGhRecord(): string[][] {
  if (!existsSync(ghRecordFile())) return [];
  return readFileSync(ghRecordFile(), "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as string[]);
}

function clearGhRecord(): void {
  rmSync(ghRecordFile(), { force: true });
}

function gitIn(args: string[]): { status: number; stdout: string; stderr: string } {
  const r = spawnSync("git", args, { cwd: fixtureDir ?? "", encoding: "utf8" });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function basename(p: string): string {
  return p.replace(/[\\/]+$/, "").split(/[\\/]/).pop() ?? "";
}

const TABLE_300 = "| Wave | Issue | 前提 | 状態 |\n|---|---|---|---|\n| 1 | #301 |  | pending |";
const ISSUE_LIST_300 = [
  { number: 300, title: "Epic 300" },
  { number: 301, title: "[Case #300] 子 301" },
];
const RESPONSES_300 = [
  { args: ARG_ISSUE_VIEW(300), items: [{ number: 300, title: "Epic 300", state: "OPEN", body: TABLE_300 }] },
  { args: ARG_ISSUE_VIEW(301), items: [{ number: 301, title: "[Case #300] 子 301", state: "OPEN", body: "" }] },
  { args: ARG_PR_LIST, items: [] },
];

describe("統合: TS-001・TS-002・TS-009・TS-010（subprocess + gh shim）", () => {
  beforeAll(() => {
    fixtureDir = mkdtempSync(join(tmpdir(), "adf-next-fix-"));
    shimDir = mkdtempSync(join(tmpdir(), "adf-next-shim-"));
    noBinDir = join(shimDir ?? "", "no-bin");
    mkdirSync(join(fixtureDir ?? "", ".agentdev"), { recursive: true });
    mkdirSync(noBinDir, { recursive: true });
    writeFileSync(join(shimDir ?? "", "gh-config.json"), JSON.stringify({ responses: [] }), "utf8");
    const shimScript = [
      'import { appendFileSync, readFileSync } from "node:fs";',
      'import { join } from "node:path";',
      "const args = process.argv.slice(2);",
      'const testDir = process.env.ADF_NEXT_TEST_DIR ?? "";',
      'if (testDir === "") { process.stderr.write("gh shim: no test dir"); process.exit(1); }',
      'appendFileSync(join(testDir, "gh-record.jsonl"), JSON.stringify(args) + "\\n");',
      'const verbs = new Set(["edit", "close", "comment", "create", "label", "merge", "reopen", "delete"]);',
      'if (verbs.has(args[0] ?? "") || verbs.has(args[1] ?? "")) { process.stderr.write("gh shim: write denied: " + args.join(" ")); process.exit(1); }',
      'const config = JSON.parse(readFileSync(join(testDir, "gh-config.json"), "utf8"));',
      'const key = args.join(" ");',
      'const match = (config.responses ?? []).find((r) => r.args === key);',
      'if (match === undefined) { process.stderr.write("gh shim: no response for " + key); process.exit(1); }',
      'if (match.fail === true) { process.stderr.write(match.stderr ?? "gh shim: simulated failure"); process.exit(1); }',
      'process.stdout.write(JSON.stringify(match.items ?? []));',
      "process.exit(0);",
    ].join("\n");
    writeFileSync(join(shimDir ?? "", "gh-shim.mjs"), shimScript, "utf8");
    if (process.platform === "win32") {
      const bunPath = process.execPath.replace(/"/g, "");
      const shimPath = join(shimDir ?? "", "gh-shim.mjs").replace(/"/g, "");
      writeFileSync(join(shimDir ?? "", "gh.cmd"), `@echo off\r\n"${bunPath}" "${shimPath}" %*\r\n`, "utf8");
    } else {
      writeFileSync(join(shimDir ?? "", "gh"), `#!/bin/sh\nexec "${process.execPath}" "${join(shimDir ?? "", "gh-shim.mjs")}" "$@"\n`, "utf8");
      spawnSync("chmod", ["+x", join(shimDir ?? "", "gh")]);
    }
    const init = spawnSync("git", ["init", "-q", "-b", "main"], { cwd: fixtureDir ?? "", encoding: "utf8" });
    if (init.status !== 0) throw new Error(`git init failed: ${init.stderr}`);
    const commit = spawnSync(
      "git", ["-c", "user.email=adf-next-test@example", "-c", "user.name=adf-next-test", "commit", "-q", "--allow-empty", "-m", "init"],
      { cwd: fixtureDir ?? "", encoding: "utf8" },
    );
    if (commit.status !== 0) throw new Error(`git commit failed: ${commit.stderr}`);
  });

  afterAll(() => {
    // junction のエントリだけを先に外し、参照先を破壊しない。
    if (junctionPath !== null && existsSync(junctionPath)) rmdirSync(junctionPath);
    junctionPath = null;
    if (fixtureDir !== null) rmSync(fixtureDir, { recursive: true, force: true });
    if (shimDir !== null) rmSync(shimDir, { recursive: true, force: true });
    fixtureDir = null;
    shimDir = null;
    noBinDir = null;
  });

  test("TS-001: 全体モードは Issue 一覧から Root を集め、実行構成表を持つ親を出力に含めず、子を case-fast として提案する", () => {
    setResponses([{ args: ARG_ISSUE_LIST, items: ISSUE_LIST_300 }, ...RESPONSES_300]);
    const r = runNextCli(["--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(1);
    expect(output.proposals[0]).toMatchObject({ stage: "case-fast", issue: 301, parent: 300, task_state: "unstarted", requires_main_lock: false });
    expect(output.summary).toEqual({ proposals: 1, main_lock_proposals: 0, waiting: 0, deferred: 0, unobservable: 0 });
    const record = readGhRecord();
    expect(record).toContainEqual(ARG_ISSUE_LIST.split(" "));
    expect(record).toContainEqual(ARG_PR_LIST.split(" "));
  });

  test("TS-001: --json を省略した起動でも標準出力は単一の JSON として解析できる", () => {
    setResponses([{ args: ARG_ISSUE_LIST, items: [] }, { args: ARG_PR_LIST, items: [] }]);
    const r = runNextCli([]);
    expect(r.status).toBe(0);
    expect(r.stdout.trim().startsWith("{")).toBe(true);
    expect(() => JSON.parse(r.stdout)).not.toThrow();
  });

  test("TS-001: --case N は N とその子以外の Issue を出力に含めない（Issue 一覧は取得しない）", () => {
    clearGhRecord();
    setResponses(RESPONSES_300);
    const r = runNextCli(["--case", "300", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(mentionedIssues(output)).toEqual([301]);
    expect(readGhRecord().some((args) => args.join(" ") === ARG_ISSUE_LIST)).toBe(false);
  });

  test("TS-001: 引数契約違反は終了コード 1（--ru・未知の引数・--case 不正・--root 欠落）、--root 不正は 2、標準出力は空", () => {
    for (const args of [["--ru", "RU-0501"], ["--other", "x"], ["--case", "abc"]]) {
      const r = runNextCli(args);
      expect({ args, status: r.status, stdout: r.stdout }).toEqual({ args, status: 1, stdout: "" });
    }
    const noRoot = spawnSync(process.execPath, [ADF_NEXT_PATH, "--json"], { encoding: "utf8", env: shimEnv(), timeout: 60_000 });
    expect(noRoot.status).toBe(1);
    expect(noRoot.stdout).toBe("");
    const badRoot = runCli(ADF_NEXT_PATH, ["--root", join(fixtureDir ?? "", "nowhere"), "--json"]);
    expect(badRoot.status).toBe(2);
    expect(badRoot.stdout).toBe("");
  });

  test("TS-001: 従属の作業フォルダを --root に渡すと観測を始めず終了コード 2（gh を呼ばない）", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    const linked = join(fixtureDir, "..", `${basename(fixtureDir)}-linked`);
    const add = spawnSync("git", ["worktree", "add", "-q", "-b", "linked", linked], { cwd: fixtureDir, encoding: "utf8" });
    if (add.status !== 0) throw new Error(`git worktree add failed: ${add.stderr}`);
    try {
      mkdirSync(join(linked, ".agentdev"), { recursive: true });
      clearGhRecord();
      const r = runCli(ADF_NEXT_PATH, ["--root", linked, "--json"]);
      expect(r.status).toBe(2);
      expect(r.stdout).toBe("");
      expect(r.stderr).toContain("main working tree");
      expect(readGhRecord()).toEqual([]);
    } finally {
      spawnSync("git", ["worktree", "remove", "--force", linked], { cwd: fixtureDir, encoding: "utf8" });
      spawnSync("git", ["branch", "-D", "linked"], { cwd: fixtureDir, encoding: "utf8" });
    }
  });

  test("TS-002: gh shim の記録に書き込み系の操作がなく、list に body がなく、許可した読取の形だけが現れる", () => {
    clearGhRecord();
    setResponses([{ args: ARG_ISSUE_LIST, items: ISSUE_LIST_300 }, ...RESPONSES_300]);
    const r = runNextCli(["--json"]);
    expect(r.status).toBe(0);
    const record = readGhRecord();
    expect(record.length).toBeGreaterThan(0);
    for (const args of record) {
      expect(args[0] === "issue" || args[0] === "pr").toBe(true);
      expect(args[1] === "list" || args[1] === "view").toBe(true);
      if (args[1] === "list") expect(args.join(" ")).not.toContain("body");
    }
    const verbs = record.map((args) => `${args[0]} ${args[1]}`);
    expect([...new Set(verbs)].sort()).toEqual(["issue list", "issue view", "pr list"]);
    expect(record).toContainEqual(ARG_PR_LIST.split(" "));
  });

  test("TS-002: collect_status_summary.ts は許可外の操作（edit・close・comment 等）を gh を起動する前に拒否する", () => {
    clearGhRecord();
    const collect = `${LIB_DIR}/collect_status_summary.ts`;
    for (const issuesArgs of ["issue edit 1 --body x", "pr close 1", "issue comment 1 --body x", "pr merge 1", "issue create --title x", "api repos/x/y"]) {
      const r = spawnSync(process.execPath, [collect, "--sections", "issues", "--issues-args", issuesArgs, "--root", fixtureDir ?? "", "--limit", "10", "--max-bytes", "15360"], {
        encoding: "utf8", env: shimEnv(), timeout: 60_000,
      });
      expect({ issuesArgs, status: r.status }).toEqual({ issuesArgs, status: 1 });
      expect(r.stderr).toContain("read subcommands");
    }
    expect(readGhRecord()).toEqual([]);
  });

  test("TS-002: collect_status_summary.ts は gh の起動に失敗すると unavailable（ok: false・終了コード 1）を報告し、0 件は empty として報告する", () => {
    const collect = `${LIB_DIR}/collect_status_summary.ts`;
    const noGhEnv = { ...process.env, PATH: noBinDir ?? "" };
    const failed = spawnSync(process.execPath, [collect, "--sections", "issues", "--issues-args", "issue list --state open", "--root", fixtureDir ?? "", "--limit", "10", "--max-bytes", "15360"], {
      encoding: "utf8", env: noGhEnv, timeout: 60_000,
    });
    expect(failed.status).toBe(1);
    const failedReport = JSON.parse(failed.stdout) as { ok: boolean; sections: { issues: { status: string } } };
    expect(failedReport.ok).toBe(false);
    expect(failedReport.sections.issues.status).toBe("unavailable");
    setResponses([{ args: "issue list --state open", items: [] }]);
    const empty = spawnSync(process.execPath, [collect, "--sections", "issues", "--issues-args", "issue list --state open", "--root", fixtureDir ?? "", "--limit", "10", "--max-bytes", "15360"], {
      encoding: "utf8", env: shimEnv(), timeout: 60_000,
    });
    expect(empty.status).toBe(0);
    const report = JSON.parse(empty.stdout) as { ok: boolean; sections: { issues: { status: string; items: unknown[] } } };
    expect(report.ok).toBe(true);
    expect(report.sections.issues.status).toBe("empty");
    expect(report.sections.issues.items).toEqual([]);
  });

  test("TS-002: 実行の前後で .agentdev/ 配下のファイル集合と作業ツリーの状態に差分がない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([{ args: ARG_ISSUE_LIST, items: ISSUE_LIST_300 }, ...RESPONSES_300]);
    const statusBefore = gitIn(["status", "--porcelain"]).stdout;
    const agentdevBefore = walkFiles(join(fixtureDir, ".agentdev"));
    const treeBefore = walkFiles(fixtureDir);
    const headBefore = gitIn(["rev-parse", "HEAD"]).stdout;
    const r = runNextCli(["--json"]);
    expect(r.status).toBe(0);
    expect(walkFiles(join(fixtureDir, ".agentdev"))).toEqual(agentdevBefore);
    expect(walkFiles(fixtureDir)).toEqual(treeBefore);
    expect(gitIn(["status", "--porcelain"]).stdout).toBe(statusBefore);
    expect(gitIn(["rev-parse", "HEAD"]).stdout).toBe(headBefore);
  });

  test("TS-009: 同一の状態に対する 2 回の連続実行の出力が byte 一致し、.agentdev/ 配下のファイルが増えない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([{ args: ARG_ISSUE_LIST, items: ISSUE_LIST_300 }, ...RESPONSES_300]);
    const filesBefore = walkFiles(join(fixtureDir, ".agentdev"));
    const r1 = runNextCli(["--json"]);
    const r2 = runNextCli(["--json"]);
    expect(r1.status).toBe(0);
    expect(r2.status).toBe(0);
    expect(r1.stdout).toBe(r2.stdout);
    expect(walkFiles(join(fixtureDir, ".agentdev"))).toEqual(filesBefore);
  });

  test("TS-010: junction 経由のパスと src パスで起動した出力が同一", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([{ args: ARG_ISSUE_LIST, items: ISSUE_LIST_300 }, ...RESPONSES_300]);
    const skillsDir = join(fixtureDir, ".agents", "skills");
    mkdirSync(skillsDir, { recursive: true });
    const link = join(skillsDir, "agentdev-supervision");
    symlinkSync(SKILL_DIR, link, process.platform === "win32" ? "junction" : "dir");
    junctionPath = link;
    const viaJunction = runCli(join(link, "scripts", "src", "adf-next.ts"), ["--root", fixtureDir, "--json"]);
    const viaSrc = runNextCli(["--json"]);
    expect(viaJunction.status).toBe(0);
    expect(viaSrc.status).toBe(0);
    expect(viaJunction.stdout).toBe(viaSrc.stdout);
  });
});

// ---------------------------------------------------------------------------
// TS-011: scripts/ を cwd に tsc --noEmit
// ---------------------------------------------------------------------------

describe("TS-011: scripts/ を cwd に tsc --noEmit が合格する", () => {
  test("bun run typecheck（package.json の typecheck script）が終了コード 0", () => {
    const r = spawnSync(process.execPath, ["run", "typecheck"], { cwd: SCRIPTS_DIR, encoding: "utf8", timeout: 240_000 });
    // bun run は実行する script 行（$ tsc --noEmit）を stderr へ echo する。tsc 自身は合格時は無音。
    expect(r.status).toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("tsc --noEmit");
    expect(`${r.stdout}${r.stderr}`).not.toContain("error TS");
  });
});
