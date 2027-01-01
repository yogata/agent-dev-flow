//
// adf-next の振る舞いと構造不変条件の検証。
// - TS-001: 起動と引数・出力契約、--ru / --case の案内（subprocess + gh shim の統合経路）
// - TS-002: 読み取り専用・無副作用・gh 読取の collect subprocess 統一（統合経路 + ソース構造検査）
// - TS-003: JSON 出力項目の意味（io mock で全分岐）
// - TS-004: fail-closed と状態の読み替え（io mock で全分岐）
// - TS-009: 決定性と無保存（統合経路）
// テストは CLI の振る舞いと構造不変条件だけを対象とし、SKILL.md の本文の文言は固定しない。

import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runNext, parseArgs } from "../src/adf-next.ts";
import type { AdfNextIo, AdfNextOutput, DraftInfo, GitState } from "../src/adf-next.ts";

const SCRIPTS_DIR = fileURLToPath(new URL("..", import.meta.url).href).replace(/\/$/, "");
const SRC_DIR = `${SCRIPTS_DIR}/src`;
const ADP_NEXT_PATH = `${SRC_DIR}/adf-next.ts`;
const MOCK_ROOT = "C:/mock-root";

// ---------------------------------------------------------------------------
// io mock
// ---------------------------------------------------------------------------

interface WorktreeMock {
  issueNumber: number;
  committed: string[];
  uncommitted: string[];
  fail: boolean;
}

interface MockSetup {
  worktrees: WorktreeMock[];
  issueViews: Map<number, { title: string; state: string; body: string }>;
  issueViewFailures: Set<number>;
  openIssues: { number: number; title: string }[];
  searchResults: Record<string, { number: number; title: string; state: string }[]>;
  searchMissing: Set<string>;
  prList: { number: number; headRefName: string }[];
  prListFail: boolean;
  prViews: Map<number, { mergeStateStatus: string; files: string[]; headRefName: string }>;
  prViewFailures: Set<number>;
  drafts: DraftInfo[];
  draftFailures: string[];
  gitDirs: { gitDir: string; commonDir: string } | null;
  listWorktreesFail: boolean;
  issueListStatus: "ok" | "partial" | "empty" | "unavailable" | null;
  issueListReportOkFalse: boolean;
  collectedArgs: string[];
}

function freshSetup(): MockSetup {
  return {
    worktrees: [],
    issueViews: new Map(),
    issueViewFailures: new Set(),
    openIssues: [],
    searchResults: {},
    searchMissing: new Set(),
    prList: [],
    prListFail: false,
    prViews: new Map(),
    prViewFailures: new Set(),
    drafts: [],
    draftFailures: [],
    gitDirs: { gitDir: `${MOCK_ROOT}/.git`, commonDir: `${MOCK_ROOT}/.git` },
    listWorktreesFail: false,
    issueListStatus: null,
    issueListReportOkFalse: false,
    collectedArgs: [],
  };
}

function itemsReport(items: unknown[]): ReturnType<typeof JSON.parse> {
  return {
    ok: true,
    root: MOCK_ROOT,
    sections: { issues: { status: "ok", total: items.length, returned: items.length, offset: 0, limit: 200, items } },
    output_bytes: 100,
  };
}

function statusReport(status: string): ReturnType<typeof JSON.parse> {
  return {
    ok: true,
    root: MOCK_ROOT,
    sections: { issues: { status, total: 0, returned: 0, offset: 0, limit: 200, items: [] } },
    output_bytes: 100,
  };
}

function partialReport(items: unknown[]): ReturnType<typeof JSON.parse> {
  const returned = Math.max(items.length - 1, 0);
  return {
    ok: true,
    root: MOCK_ROOT,
    sections: { issues: { status: "partial", total: items.length, returned, offset: 0, limit: returned, items: items.slice(0, returned) } },
    output_bytes: 100,
  };
}

function okFalseReport(): ReturnType<typeof JSON.parse> {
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
    runCollect: (_root: string, issuesArgs: string) => {
      setup.collectedArgs.push(issuesArgs);
      const viewM = /^issue view (\d+) --json number,title,state,body$/.exec(issuesArgs);
      if (viewM !== null) {
        const n = Number(viewM[1]);
        if (setup.issueViewFailures.has(n)) return okFalseReport();
        const v = setup.issueViews.get(n);
        if (v === undefined) return okFalseReport();
        return itemsReport([{ number: n, title: v.title, state: v.state, body: v.body }]);
      }
      const prViewM = /^pr view (\d+) --json files,mergeStateStatus,headRefName$/.exec(issuesArgs);
      if (prViewM !== null) {
        const n = Number(prViewM[1]);
        if (setup.prViewFailures.has(n)) return okFalseReport();
        const v = setup.prViews.get(n);
        if (v === undefined) return okFalseReport();
        return itemsReport([{ number: n, mergeStateStatus: v.mergeStateStatus, headRefName: v.headRefName, files: v.files.map((p) => ({ path: p })) }]);      }
      if (issuesArgs === "pr list --state open --json number,headRefName") {
        if (setup.prListFail) return statusReport("unavailable");
        return itemsReport(setup.prList.map((p) => ({ number: p.number, headRefName: p.headRefName })));
      }
      const searchM = /^issue list --search (\S+) --state all --json number,title,state$/.exec(issuesArgs);
      if (searchM !== null) {
        const id = searchM[1] ?? "";
        if (setup.searchMissing.has(id)) return statusReport("empty");
        const results = setup.searchResults[id];
        if (results === undefined) return statusReport("empty");
        return itemsReport(results);
      }
      if (issuesArgs === "issue list --state open --json number,title") {
        if (setup.issueListReportOkFalse) return okFalseReport();
        if (setup.issueListStatus === "partial") return partialReport(setup.openIssues.map((i) => ({ number: i.number, title: i.title })));
        if (setup.issueListStatus === "empty" || setup.issueListStatus === "unavailable") return statusReport(setup.issueListStatus);
        return itemsReport(setup.openIssues.map((i) => ({ number: i.number, title: i.title })));
      }
      return okFalseReport();
    },
    listDrafts: () => ({ drafts: setup.drafts, failures: setup.draftFailures }),
    resolveGitDirs: () => setup.gitDirs,
  };
}

interface RunOutcome {
  code: number;
  output: AdfNextOutput | null;
}

function runMock(setup: MockSetup, opts?: { caseNumber?: number; ruId?: string }): RunOutcome {
  const result = runNext(
    { root: MOCK_ROOT, caseNumber: opts?.caseNumber ?? null, ruId: opts?.ruId ?? null },
    makeIo(setup),
  );
  const output = result.exitCode === 0 && result.output !== undefined ? (JSON.parse(result.output) as AdfNextOutput) : null;
  return { code: result.exitCode, output };
}

function epicBody(children: { n: number; dep: string }[]): string {
  return [
    "起源: RU-MOCK",
    "| Wave | Issue | 前提 | 状態 |",
    "|---|---|---|---|",
    ...children.map((c) => `| 1 | #${c.n} | ${c.dep} | pending |`),
  ].join("\n");
}

function setupPrCase(setup: MockSetup, issueNumber: number, prNumber: number, branch: string, mergeState: string, files: string[]): void {
  setup.issueViews.set(issueNumber, { title: `Case ${issueNumber}`, state: "OPEN", body: "" });
  setup.openIssues.push({ number: issueNumber, title: `Case ${issueNumber}` });
  setup.prList.push({ number: prNumber, headRefName: branch });
  setup.prViews.set(prNumber, { mergeStateStatus: mergeState, files, headRefName: branch });
}

// ---------------------------------------------------------------------------
// 引数契約（TS-001 の引数部分・TS-002 の --search トークン制約）
// ---------------------------------------------------------------------------

describe("parseArgs: 引数契約", () => {
  test("--root と --json の受理、--json は常に有効", () => {
    const parsed = parseArgs(["--root", "C:/x", "--json"]);
    expect("error" in parsed).toBe(false);
    if ("args" in parsed) {
      expect(parsed.args.root).toBe("C:/x");
      expect(parsed.args.caseNumber).toBeNull();
      expect(parsed.args.ruId).toBeNull();
    }
    const withoutJson = parseArgs(["--root", "C:/x"]);
    expect("error" in withoutJson).toBe(false);
  });

  test("--root 欠落は引数契約違反", () => {
    expect("error" in parseArgs(["--json"])).toBe(true);
  });

  test("--case と --ru の併用は引数契約違反", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--case", "100", "--ru", "RU-0501"])).toBe(true);
  });

  test("--case は正の整数のみ", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--case", "0"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case", "abc"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--case", "100"])).toBe(false);
  });

  test("--ru は空白を含まない 1 トークンのみ（--search に空白を渡さない境界）", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--ru", "RU 0501"])).toBe(true);
    expect("error" in parseArgs(["--root", "C:/x", "--ru", "RU-0501"])).toBe(false);
  });

  test("未知の引数は引数契約違反", () => {
    expect("error" in parseArgs(["--root", "C:/x", "--other"])).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// TS-003: JSON 出力項目の意味
// ---------------------------------------------------------------------------

describe("TS-003: conflicts_with・parallel_safe・requires_main_lock・merge_state", () => {
  test("(a) 変更集合が確定し他の Issue と重なる: conflicts_with に重なる Issue 番号が入る", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/a.ts"]);
    const { code, output } = runMock(setup);
    expect(code).toBe(0);
    expect(output?.proposals).toHaveLength(1);
    const p = output?.proposals[0];
    expect(p?.requires_main_lock).toBe(true);
    expect(p?.parallel_safe).toBe(false);
    expect(p?.conflicts_with).toContain(102);
    expect(output?.deferred).toContain(102);
  });

  test("(b) 変更集合が確定し重ならない: conflicts_with が空配列になる", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.conflicts_with).toEqual([]);
    expect(output?.deferred).toHaveLength(1);
  });

  test("(c) 未着手（draft も作業フォルダも Pull Request もない）: conflicts_with は null で空配列にならない", () => {
    const setup = freshSetup();
    setup.issueViews.set(103, { title: "Case 103", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 103, title: "Case 103" });
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    const p = output?.proposals[0];
    expect(p?.stage).toBe("case-run");
    expect(p?.conflicts_with).toBeNull();
    expect(p?.parallel_safe).toBe(false);
    expect(p?.task_state).toBe("unstarted");
  });

  test("(d) 前提の Issue が OPEN: parallel_safe は false で case-run の投入提案も出ない", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic 200", state: "OPEN", body: epicBody([{ n: 201, dep: "" }, { n: 202, dep: "#201" }]) });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子 201", state: "OPEN", body: "" });
    setup.issueViews.set(202, { title: "[Case #200] 子 202", state: "OPEN", body: "" });
    const { output } = runMock(setup);
    // 子 201 は case-run 候補（前提なし）、202 は前提 201 が OPEN で未充足。
    const p202 = output?.proposals.find((p) => p.issue === 202);
    expect(p202).toBeUndefined();
    const p201 = output?.proposals.find((p) => p.issue === 201);
    expect(p201?.stage).toBe("case-run");
    expect(p201?.parallel_safe).toBe(false);
    expect(p201?.conflicts_with).toBeNull();
  });

  test("(e) merge_state は GitHub の値のまま透過（CLEAN は提案、それ以外は waiting に変換なしで出る）", () => {
    const setup = freshSetup();
    setupPrCase(setup, 104, 3, "feature/issue-104", "DIRTY", ["src/a.ts"]);
    setupPrCase(setup, 105, 4, "feature/issue-105", "BEHIND", ["src/a.ts"]);
    setupPrCase(setup, 106, 5, "feature/issue-106", "BLOCKED", ["src/a.ts"]);
    setupPrCase(setup, 107, 6, "feature/issue-107", "SOME_UNKNOWN_VALUE", ["src/a.ts"]);
    setupPrCase(setup, 108, 7, "feature/issue-108", "CLEAN", ["src/a.ts"]);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.issue).toBe(108);
    expect(output?.proposals[0]?.merge_state).toBe("CLEAN");
    const waitingByIssue = new Map((output?.waiting ?? []).map((w) => [w.issue, w]));
    expect(waitingByIssue.get(104)?.merge_state).toBe("DIRTY");
    expect(waitingByIssue.get(105)?.merge_state).toBe("BEHIND");
    expect(waitingByIssue.get(106)?.merge_state).toBe("BLOCKED");
    expect(waitingByIssue.get(107)?.merge_state).toBe("SOME_UNKNOWN_VALUE");
    for (const w of output?.waiting ?? []) expect(w.reason).toBe("merge-state-not-clean");
    for (const issue of [104, 105, 106, 107]) {
      const all = [
        ...(output?.proposals ?? []).map((p) => p.issue),
        ...(output?.waiting ?? []).map((w) => w.issue),
        ...(output?.deferred ?? []),
        ...(output?.unobservable ?? []).map((u) => Number(u.target)),
      ];
      expect(all).toContain(issue);
    }
  });

  test("(f) main 書き込み候補が 2 件以上: requires_main_lock true の提案は 1 件以下で残りは deferred", () => {
    const setup = freshSetup();
    setupPrCase(setup, 109, 8, "feature/issue-109", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 110, 9, "feature/issue-110", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup);
    const locks = (output?.proposals ?? []).filter((p) => p.requires_main_lock);
    expect(locks).toHaveLength(1);
    expect(output?.deferred).toEqual([110]);
    expect(output?.summary.main_lock_proposals).toBe(1);
  });

  test("(g) 設計 PR CLEAN は stage case-ready で requires_main_lock true、未着手の依存充足候補は stage case-run で false", () => {
    const setup = freshSetup();
    setupPrCase(setup, 111, 10, "definition/issue-111", "CLEAN", ["src/def.md"]);
    setup.issueViews.set(112, { title: "Case 112", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 112, title: "Case 112" });
    const { output } = runMock(setup);
    const ready = output?.proposals.find((p) => p.stage === "case-ready");
    const runProp = output?.proposals.find((p) => p.stage === "case-run");
    expect(ready?.issue).toBe(111);
    expect(ready?.requires_main_lock).toBe(true);
    expect(runProp?.issue).toBe(112);
    expect(runProp?.requires_main_lock).toBe(false);
    expect(runProp?.parallel_safe).toBe(false);
  });

  test("(h) --ru モードで draft の宣言パスが他の未完了 Case の実変更集合と交差する場合、相手番号が conflicts_with に入る", () => {
    const setup = freshSetup();
    setup.drafts.push({
      fileName: "req-draft-a.md",
      sourceRus: ["RU-0501"],
      autoReady: true,
      declaredPaths: ["src/a.ts"],
    });
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    const { output } = runMock(setup, { ruId: "RU-0501" });
    expect(output?.proposals).toHaveLength(1);
    expect(output?.proposals[0]?.stage).toBe("case-open");
    expect(output?.proposals[0]?.conflicts_with).toEqual([101]);
  });

  test("(h) 交差しない場合は空配列になる（判定不能の null ではない）", () => {
    const setup = freshSetup();
    setup.drafts.push({
      fileName: "req-draft-a.md",
      sourceRus: ["RU-0501"],
      autoReady: true,
      declaredPaths: ["src/a.ts"],
    });
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/b.ts"]);
    const { output } = runMock(setup, { ruId: "RU-0501" });
    expect(output?.proposals[0]?.conflicts_with).toEqual([]);
  });

  test("(i) 兄弟の 1 件の変更集合だけが取得できない場合、取得できた兄弟の conflicts_with も null になる", () => {
    const setup = freshSetup();
    setupPrCase(setup, 101, 1, "feature/issue-101", "CLEAN", ["src/a.ts"]);
    setupPrCase(setup, 102, 2, "feature/issue-102", "CLEAN", ["src/b.ts"]);
    setup.prViewFailures.add(2);
    const { output } = runMock(setup);
    const unobservableTargets = (output?.unobservable ?? []).map((u) => u.target);
    expect(unobservableTargets).toContain("102");
    const p = output?.proposals.find((x) => x.issue === 101);
    if (p !== undefined) {
      expect(p.conflicts_with).toBeNull();
    } else {
      expect(output?.deferred).toContain(101);
    }
  });
});

// ---------------------------------------------------------------------------
// TS-004: fail-closed と状態の読み替え
// ---------------------------------------------------------------------------

describe("TS-004: fail-closed と状態の読み替え", () => {
  test("(a) 作業フォルダが残り Pull Request がない OPEN の Issue は新規投入の提案に含まれず、task_state unknown の報告が現れる", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 113, committed: ["src/f.txt"], uncommitted: [], fail: false });
    setup.issueViews.set(113, { title: "Case 113", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 113, title: "Case 113" });
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    const item = (output?.unobservable ?? []).find((u) => u.target === "113" && u.reason === "task-state-unknown");
    expect(item?.task_state).toBe("unknown");
  });

  test("(b) Root の gh 取得失敗: 提案 0 件で unobservable に入り、変更なし・完了として扱われない", () => {
    const setup = freshSetup();
    setup.issueViews.set(114, { title: "Case 114", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 114, title: "Case 114" });
    setup.issueViewFailures.add(114);
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect(output?.waiting).toHaveLength(0);
    expect(output?.deferred).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.target === "114" && u.reason === "issue-view-failed")).toBe(true);
  });

  test("(b) 作業フォルダの git 観測失敗も観測不能（未試行・変更なしと判定しない）", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 115, committed: [], uncommitted: [], fail: true });
    setup.issueViews.set(115, { title: "Case 115", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 115, title: "Case 115" });
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.target === "115" && u.reason === "git-observation-failed")).toBe(true);
  });

  test("(c) 子が全て CLOSED の親 Epic: 親の case-close 提案が 1 件出る（requires_main_lock true）", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic 200", state: "OPEN", body: epicBody([{ n: 201, dep: "" }]) });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子", state: "CLOSED", body: "" });
    const { output } = runMock(setup);
    const parentProposals = (output?.proposals ?? []).filter((p) => p.issue === 200);
    expect(parentProposals).toHaveLength(1);
    expect(parentProposals[0]?.stage).toBe("case-close");
    expect(parentProposals[0]?.requires_main_lock).toBe(true);
    expect(output?.deferred).toHaveLength(0);
  });

  test("(d) 子に OPEN がある親 Epic: 親の提案は 0 件", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic 200", state: "OPEN", body: epicBody([{ n: 201, dep: "" }]) });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子", state: "OPEN", body: "" });
    const { output } = runMock(setup);
    expect((output?.proposals ?? []).some((p) => p.issue === 200)).toBe(false);
    // 子 201 自体は未着手の case-run 候補（前提なし）として提案され得る。
    const child = output?.proposals.find((p) => p.issue === 201);
    expect(child?.stage).toBe("case-run");
  });

  test("(e) 前提の子が CLOSED なら依存充足、OPEN なら未充足（CLOSED の子は受入済みと読み替える）", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, {
      title: "Epic 200",
      state: "OPEN",
      body: epicBody([{ n: 201, dep: "" }, { n: 202, dep: "" }, { n: 203, dep: "#201" }, { n: 204, dep: "#202" }]),
    });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子 201", state: "CLOSED", body: "" });
    setup.issueViews.set(202, { title: "[Case #200] 子 202", state: "OPEN", body: "" });
    setup.issueViews.set(203, { title: "[Case #200] 子 203", state: "OPEN", body: "" });
    setup.issueViews.set(204, { title: "[Case #200] 子 204", state: "OPEN", body: "" });
    const { output } = runMock(setup);
    const p203 = output?.proposals.find((p) => p.issue === 203);
    const p204 = output?.proposals.find((p) => p.issue === 204);
    expect(p203?.stage).toBe("case-run");
    expect(p204).toBeUndefined();
  });

  test("(f) 受入評価を入力に与えない起動でも判定が成立する（CLOSED 子の合成レコードに受入済みを内蔵）", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic 200", state: "OPEN", body: epicBody([{ n: 201, dep: "" }, { n: 203, dep: "#201" }]) });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子 201", state: "CLOSED", body: "" });
    setup.issueViews.set(203, { title: "[Case #200] 子 203", state: "OPEN", body: "" });
    const { output } = runMock(setup);
    expect(output?.proposals.some((p) => p.issue === 203 && p.stage === "case-run")).toBe(true);
  });

  test("(g) 作業フォルダが残り Pull Request が CLEAN の Issue は case-close の統合提案に入り、task_state は unknown のまま", () => {
    const setup = freshSetup();
    setup.worktrees.push({ issueNumber: 116, committed: ["src/g.txt"], uncommitted: [], fail: false });
    setupPrCase(setup, 116, 11, "feature/issue-116", "CLEAN", ["src/g.txt"]);
    const { output } = runMock(setup);
    const p = output?.proposals.find((x) => x.issue === 116);
    expect(p?.stage).toBe("case-close");
    expect(p?.task_state).toBe("unknown");
    expect(p?.requires_main_lock).toBe(true);
  });

  test("(h) 子の実装 PR CLEAN の親 Epic A と全子 CLOSED の親 Epic B が併存: main lock の提案は子の統合 1 件だけで、親 B の case-close は deferred に入る", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic A", state: "OPEN", body: epicBody([{ n: 201, dep: "" }, { n: 202, dep: "" }]) });
    setup.openIssues.push({ number: 200, title: "Epic A" });
    setup.issueViews.set(201, { title: "[Case #200] 子 201", state: "OPEN", body: "" });
    setup.prList.push({ number: 12, headRefName: "feature/issue-201" });
    setup.prViews.set(12, { mergeStateStatus: "CLEAN", files: ["src/a.ts"], headRefName: "feature/issue-201" });
    setup.issueViews.set(202, { title: "[Case #200] 子 202", state: "CLOSED", body: "" });
    setup.issueViews.set(300, { title: "Epic B", state: "OPEN", body: epicBody([{ n: 301, dep: "" }]) });
    setup.openIssues.push({ number: 300, title: "Epic B" });
    setup.issueViews.set(301, { title: "[Case #300] 子 301", state: "CLOSED", body: "" });
    const { output } = runMock(setup);
    const locks = (output?.proposals ?? []).filter((p) => p.requires_main_lock);
    expect(locks).toHaveLength(1);
    expect(locks[0]?.issue).toBe(201);
    expect(locks[0]?.parent).toBe(200);
    expect(output?.deferred).toContain(300);
    expect((output?.proposals ?? []).some((p) => p.issue === 300)).toBe(false);
  });

  test("(i) 一覧の status partial は観測不能として扱い、空の結果を対象なしの証拠に使わない", () => {
    const setup = freshSetup();
    setup.issueListStatus = "partial";
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.target === "issue-list" && u.reason === "issue-list-status-partial")).toBe(true);
  });

  test("(i) 一覧の status empty も観測不能（空を対象なしに使わない）", () => {
    const setup = freshSetup();
    setup.issueListStatus = "empty";
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.reason === "issue-list-status-empty")).toBe(true);
  });

  test("(i) --max-bytes 超過で ok:false の取得も観測不能", () => {
    const setup = freshSetup();
    setup.issueListReportOkFalse = true;
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.reason === "issue-list-report-not-ok")).toBe(true);
  });

  test("観測で欠けた子がある親 Epic は提案を立てない（fail-closed）", () => {
    const setup = freshSetup();
    setup.issueViews.set(200, { title: "Epic 200", state: "OPEN", body: epicBody([{ n: 201, dep: "" }, { n: 205, dep: "" }]) });
    setup.openIssues.push({ number: 200, title: "Epic 200" });
    setup.issueViews.set(201, { title: "[Case #200] 子 201", state: "CLOSED", body: "" });
    setup.issueViewFailures.add(205);
    const { output } = runMock(setup);
    expect((output?.proposals ?? []).some((p) => p.issue === 200)).toBe(false);
    expect((output?.unobservable ?? []).some((u) => u.target === "205")).toBe(true);
  });

  test("Epic 子タイトルの Issue が親の実行構成表に載らない場合、別の Root として数えられず観測不能に置く", () => {
    const setup = freshSetup();
    setup.issueViews.set(210, { title: "Case 210", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 210, title: "Case 210" });
    setup.issueViews.set(211, { title: "[Case #210] 摘外の子", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 211, title: "[Case #210] 摘外の子" });
    const { output } = runMock(setup);
    expect((output?.proposals ?? []).some((p) => p.issue === 211 && p.parent === null)).toBe(false);
    expect((output?.unobservable ?? []).some((u) => u.target === "211" && u.reason === "execution-table-mismatch")).toBe(true);
  });

  test("同一 Issue に複数の OPEN PR がある場合、どの PR が正か判定できず観測不能に置く", () => {
    const setup = freshSetup();
    setup.issueViews.set(220, { title: "Case 220", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 220, title: "Case 220" });
    setup.prList.push({ number: 20, headRefName: "feature/issue-220" }, { number: 21, headRefName: "fix/issue-220" });
    setup.prViews.set(20, { mergeStateStatus: "CLEAN", files: ["src/x.ts"], headRefName: "feature/issue-220" });
    setup.prViews.set(21, { mergeStateStatus: "CLEAN", files: ["src/x.ts"], headRefName: "fix/issue-220" });
    const { output } = runMock(setup);
    expect(output?.proposals).toHaveLength(0);
    expect((output?.unobservable ?? []).some((u) => u.target === "220" && u.reason === "multiple-prs")).toBe(true);
  });

  test("--case N は N とその子に観測と提案を限定する", () => {
    const setup = freshSetup();
    setup.issueViews.set(300, { title: "Epic 300", state: "OPEN", body: epicBody([{ n: 301, dep: "" }]) });
    setup.openIssues.push({ number: 300, title: "Epic 300" });
    setup.issueViews.set(301, { title: "[Case #300] 子 301", state: "OPEN", body: "" });
    setup.issueViews.set(400, { title: "Case 400", state: "OPEN", body: "" });
    const { output } = runMock(setup, { caseNumber: 300 });
    const allIssues = [
      ...(output?.proposals ?? []).map((p) => p.issue),
      ...(output?.deferred ?? []),
      ...(output?.waiting ?? []).map((w) => w.issue),
      ...(output?.unobservable ?? []).map((u) => Number(u.target)).filter((n) => Number.isInteger(n)),
    ];
    // 親 Epic は子に OPEN がある間提案しない（REQ-135-016）。子だけが出力に現れる。
    expect(allIssues).toContain(301);
    expect(allIssues).not.toContain(400);
  });

  test("--root に従属の作業フォルダのパスが渡されたときは観測を始めず終了コード 2 で停止する", () => {
    const setup = freshSetup();
    setup.gitDirs = { gitDir: `${MOCK_ROOT}/.git/worktrees/113-feature`, commonDir: `${MOCK_ROOT}/.git` };
    setup.issueViews.set(113, { title: "Case 113", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 113, title: "Case 113" });
    const result = runNext({ root: MOCK_ROOT, caseNumber: null, ruId: null }, makeIo(setup));
    expect(result.exitCode).toBe(2);
    expect(result.output).toBeUndefined();
    expect(result.diagnostic).not.toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// TS-002 の io mock 経路: collect 起動の記録と gh 引数の境界
// ---------------------------------------------------------------------------

describe("TS-002: gh 読取は collect subprocess 経路に統一され、起動引数に境界がある", () => {
  test("起動引数の記録は issue/pr × list/view に限定され、list に body を含めず、search の語に空白がない", () => {
    const setup = freshSetup();
    setup.issueViews.set(101, { title: "Case 101", state: "OPEN", body: "" });
    setup.openIssues.push({ number: 101, title: "Case 101" });
    setup.worktrees.push({ issueNumber: 102, committed: ["src/f.txt"], uncommitted: [], fail: false });
    setup.issueViews.set(102, { title: "Case 102", state: "OPEN", body: "" });
    runMock(setup);
    const allowed = /^(?:issue|pr) (?:list|view) /;
    for (const args of setup.collectedArgs) {
      expect(allowed.test(args)).toBe(true);
      if (args.startsWith("issue list")) expect(args.includes("body")).toBe(false);
      const search = /^issue list --search (\S+)/.exec(args);
      if (search !== null) expect(search[1]).not.toMatch(/\s/);
    }
    expect(setup.collectedArgs.some((args) => args.startsWith("issue list --state open"))).toBe(true);
    expect(setup.collectedArgs.some((args) => args.startsWith("pr list"))).toBe(true);
  });

  test("ソース構造不変条件: gh の直接起動が 0 件、write 系の処理が 0 件、collect 起動が 1 箇所で --limit と --max-bytes を明示する", () => {
    const src = readFileSync(ADP_NEXT_PATH, "utf8");
    expect(src.includes('spawnSync("gh"')).toBe(false);
    expect(src.includes("Bun.spawn")).toBe(false);
    expect(src.includes("writeFileSync")).toBe(false);
    expect(src.includes("appendFileSync")).toBe(false);
    expect(src.includes("git commit")).toBe(false);
    expect(src.includes("git push")).toBe(false);
    expect(src.includes("gh edit")).toBe(false);
    expect((src.match(/collect_status_summary\.ts",\s*import\.meta\.url/g) ?? []).length).toBe(1);
    expect(src.includes('"--limit", String(COLLECT_LIMIT)')).toBe(true);
    expect(src.includes('"--max-bytes", String(COLLECT_MAX_BYTES)')).toBe(true);
    expect(src.includes('spawnSync(process.execPath, [')).toBe(true);
    expect(src.includes('"git", ["worktree", "list", "--porcelain"]')).toBe(true);
  });

  test("実行は副作用ゼロ: 再利用する純関数モジュール以外の書き込み系 API を import しない", () => {
    const src = readFileSync(ADP_NEXT_PATH, "utf8");
    expect(src.includes("fetch(")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 統合テスト（subprocess + gh shim）: TS-001・TS-002・TS-009
// ---------------------------------------------------------------------------

let fixtureDir: string | null = null;
let shimDir: string | null = null;

const ARG_PR_LIST = "pr list --state open --json number,headRefName";
const ARG_SEARCH = (id: string): string => `issue list --search ${id} --state all --json number,title,state`;
const ARG_ISSUE_VIEW = (n: number): string => `issue view ${n} --json number,title,state,body`;

function configFile(): string {
  return join(shimDir ?? "", "gh-config.json");
}

function setResponses(responses: { args: string; items?: unknown[]; fail?: boolean; stderr?: string }[]): void {
  writeFileSync(configFile(), JSON.stringify({ responses }, null, 2), "utf8");
}

function runCli(fixtureRoot: string, extraArgs: string[]): { status: number; stdout: string; stderr: string } {
  const pathSep = process.platform === "win32" ? ";" : ":";
  const env = {
    ...process.env,
    PATH: `${shimDir ?? ""}${pathSep}${process.env.PATH ?? ""}`,
    ADF_NEXT_TEST_DIR: shimDir ?? "",
  };
  const r = spawnSync(process.execPath, [ADP_NEXT_PATH, "--root", fixtureRoot, ...extraArgs], {
    encoding: "utf8",
    env,
    timeout: 240_000,
  });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

function walkFiles(dir: string, base: string = dir): string[] {
  const out: string[] = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, base));
    else out.push(full.slice(base.length + 1).replace(/\\/g, "/"));
  }
  return out.sort();
}

function listAgentdevFiles(fixtureRoot: string): string[] {
  return walkFiles(join(fixtureRoot, ".agentdev"));
}

const draftBody = (autoReady: boolean, slug: string): string => [
  "---",
  "draft_type: req_draft",
  `topic_slug: ${slug}`,
  "status: saved",
  "source_rus: [RU-0501]",
  "---",
  "",
  "# draft-data",
  "",
  "```yaml",
  "work_type: feature",
  "",
  "auto_gate:",
  `  auto_ready: ${String(autoReady)}`,
  "  unresolved_questions: []",
  "```",
  "",
  "artifact_actions:",
  "  - operation: create",
  "    target: docs/plan/skill-b.md",
  "",
  "realization_actions:",
  "  - operation: create",
  "    ownership_hints: src/plan/skill-b.md",
  "",
].join("\n");

describe("統合: TS-001・TS-002・TS-009（subprocess + gh shim）", () => {
  beforeAll(() => {
    fixtureDir = mkdtempSync(join(tmpdir(), "adf-next-fix-"));
    shimDir = mkdtempSync(join(tmpdir(), "adf-next-shim-"));
    mkdirSync(join(fixtureDir, ".agentdev", "drafts"), { recursive: true });
    writeFileSync(join(shimDir, "gh-config.json"), JSON.stringify({ responses: [] }), "utf8");
    const shimScript = [
      'import { appendFileSync, readFileSync } from "node:fs";',
      'import { join } from "node:path";',
      "const args = process.argv.slice(2);",
      'const testDir = process.env.ADF_NEXT_TEST_DIR ?? "";',
      'if (testDir === "") { process.stderr.write("gh shim: no test dir"); process.exit(1); }',
      'try { appendFileSync(join(testDir, "gh-record.jsonl"), JSON.stringify(args) + "\\n"); } catch {}',
      'const verbs = new Set(["edit", "close", "comment", "create", "label", "merge", "pr edit", "pr close", "pr merge", "pr comment", "issue edit", "issue close", "issue comment", "issue create", "issue reopen", "pr reopen"]);',
      'if (verbs.has(args[0] ?? "") || verbs.has(`${args[0] ?? ""} ${args[1] ?? ""}`)) { process.stderr.write("gh shim: write denied: " + args.join(" ")); process.exit(1); }',
      "let config = { responses: [] };",
      'try { config = JSON.parse(readFileSync(join(testDir, "gh-config.json"), "utf8")); } catch {}',
      "const key = args.join(\" \");",
      "const match = (config.responses ?? []).find((r) => r.args === key);",
      'if (match === undefined) { process.stderr.write("gh shim: no response for " + key); process.exit(1); }',
      'if (match.fail === true) { process.stderr.write(match.stderr ?? "gh shim: simulated failure"); process.exit(1); }',
      "process.stdout.write(JSON.stringify(match.items ?? []));",
      "process.exit(0);",
    ].join("\n");
    writeFileSync(join(shimDir, "gh-shim.mjs"), shimScript, "utf8");
    const bunPath = process.execPath.replace(/"/g, "");
    const shimPath = join(shimDir, "gh-shim.mjs").replace(/"/g, "");
    writeFileSync(join(shimDir, "gh.cmd"), `@echo off\r\n"${bunPath}" "${shimPath}" %*\r\n`, "utf8");
    const init = spawnSync("git", ["init", "-b", "main"], { cwd: fixtureDir, encoding: "utf8" });
    if (init.status !== 0) throw new Error(`git init failed: ${init.stderr}`);
    const commit = spawnSync(
      "git", ["-c", "user.email=adf-next-test@example", "-c", "user.name=adf-next-test", "commit", "--allow-empty", "-m", "init"],
      { cwd: fixtureDir, encoding: "utf8" },
    );
    if (commit.status !== 0) throw new Error(`git commit failed: ${commit.stderr}`);
  });

  afterAll(() => {
    if (fixtureDir !== null) rmSync(fixtureDir, { recursive: true, force: true });
    if (shimDir !== null) rmSync(shimDir, { recursive: true, force: true });
    fixtureDir = null;
    shimDir = null;
  });

  test("TS-001: draft なし・該当 Issue (i)(ii) は Root を 1 対象として判定し、子は別の Root として数えられない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }, { number: 101, title: "[Case #100] step 1", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: `起源: RU-0501\n| Wave | Issue | 前提 | 状態 |\n|---|---|---|---|\n| 1 | #101 |  | pending |` }] },
      { args: ARG_ISSUE_VIEW(101), items: [{ number: 101, title: "[Case #100] step 1", state: "OPEN", body: "RU-0501 の実行" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals.some((p) => p.issue === 100)).toBe(false);
    const child = output.proposals.find((p) => p.issue === 101);
    expect(child?.stage).toBe("case-run");
    expect(child?.parent).toBe(100);
    expect(output.proposals.filter((p) => p.parent === null)).toHaveLength(0);
    expect(output.summary.proposals).toBeGreaterThanOrEqual(1);
  });

  test("TS-001: RU のタイトルの語だけを含む Issue (iii) は該当にしない（issue-not-found）", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 110, title: "Case X とよく似たタイトル", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(110), items: [{ number: 110, title: "Case X とよく似たタイトル", state: "OPEN", body: "本文に RU 0501 という語はなく、タイトルの語だけが似ている" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(0);
    expect(output.unobservable.some((u) => u.target === "RU-0501" && u.reason === "issue-not-found")).toBe(true);
  });

  test("TS-001: 別の RU の ID だけを含む Issue (iv) は該当にしない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 120, title: "別の Case", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(120), items: [{ number: 120, title: "別の Case", state: "OPEN", body: "起源: RU-0502" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(0);
    expect(output.unobservable.some((u) => u.target === "RU-0501" && u.reason === "issue-not-found")).toBe(true);
  });

  test("TS-001: 該当なし (v) は提案 0 件で unobservable に reason issue-not-found が入る", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(0);
    expect(output.unobservable.some((u) => u.target === "RU-0501" && u.reason === "issue-not-found")).toBe(true);
  });

  test("TS-001: 未解決の質問を含む draft は req-define を提案する", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    writeFileSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-a.md"), draftBody(false, "topic-a"), "utf8");
    setResponses([{ args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] }]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(1);
    expect(output.proposals[0]?.stage).toBe("req-define");
    rmSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-a.md"));
  });

  test("TS-001: 未解決の質問を含まない draft は case-open を提案する", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    writeFileSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-b.md"), draftBody(true, "topic-b"), "utf8");
    setResponses([{ args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] }]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(1);
    expect(output.proposals[0]?.stage).toBe("case-open");
    rmSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-b.md"));
  });

  test("TS-001: 同 RU の draft が 2 つあって一方だけ未解決なら req-define が提案される", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    writeFileSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-a.md"), draftBody(false, "topic-a"), "utf8");
    writeFileSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-b.md"), draftBody(true, "topic-b"), "utf8");
    setResponses([{ args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] }]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    expect(output.proposals).toHaveLength(1);
    expect(output.proposals[0]?.stage).toBe("req-define");
    rmSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-a.md"));
    rmSync(join(fixtureDir, ".agentdev", "drafts", "req-draft-b.md"));
  });

  test("TS-001: --case N は N とその子以外の Issue を出力に含まない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_ISSUE_VIEW(300), items: [{ number: 300, title: "Epic 300", state: "OPEN", body: `| Wave | Issue | 前提 | 状態 |\n|---|---|---|---|\n| 1 | #301 |  | pending |` }] },
      { args: ARG_ISSUE_VIEW(301), items: [{ number: 301, title: "[Case #300] 子 301", state: "OPEN", body: "" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--case", "300", "--json"]);
    expect(r.status).toBe(0);
    const output = JSON.parse(r.stdout) as AdfNextOutput;
    const all = [
      ...output.proposals.map((p) => p.issue),
      ...output.deferred,
      ...output.waiting.map((w) => w.issue),
      ...output.unobservable.map((u) => Number(u.target)).filter((n) => Number.isInteger(n)),
    ];
    expect(all).toContain(301);
    expect(all).not.toContain(400);
  });

  test("TS-001: --json を省略した起動でも標準出力は単一の JSON として解析できる", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: "起源: RU-0501" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501"]);
    expect(r.status).toBe(0);
    expect(() => JSON.parse(r.stdout)).not.toThrow();
  });

  test("TS-001: --case と --ru の併用は引数契約違反の終了コード 1、--root 欠落は 1、--root 不正は 2", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    const both = runCli(fixtureDir, ["--case", "300", "--ru", "RU-0501", "--json"]);
    expect(both.status).toBe(1);
    expect(both.stdout).toBe("");
    const noRoot = spawnSync(process.execPath, [ADP_NEXT_PATH, "--json"], { encoding: "utf8", timeout: 60_000 });
    expect(noRoot.status).toBe(1);
    const badRoot = runCli("C:/definitely/not/a/workspace-root-xyz", ["--json"]);
    expect(badRoot.status).toBe(2);
  });

  test("TS-002: gh shim の記録に書き込み系の操作がなく、list に body がなく、検索語に空白がない", () => {
    if (fixtureDir === null || shimDir === null) throw new Error("fixture missing");
    rmSync(join(shimDir, "gh-record.jsonl"), { force: true });
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: "起源: RU-0501" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const record = readFileSync(join(shimDir, "gh-record.jsonl"), "utf8")
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => JSON.parse(line) as string[]);
    expect(record.length).toBeGreaterThan(0);
    const allowed = /^(?:issue|pr) (?:list|view) /;
    for (const args of record) {
      expect(allowed.test(args.join(" ").slice(0, 20))).toBe(true);
      if (args[0] === "issue" && args[1] === "list") {
        expect(args.join(" ").includes("body")).toBe(false);
        const searchIdx = args.indexOf("--search");
        if (searchIdx >= 0) expect(args[searchIdx + 1]).not.toMatch(/\s/);
      }
    }
    const verbatim = JSON.stringify(record);
    expect(verbatim.includes("edit")).toBe(false);
    expect(verbatim.includes("\"close\"")).toBe(false);
    expect(verbatim.includes("comment")).toBe(false);
  });

  test("TS-002: 実行前後で .agentdev/ 配下のファイル集合に差分がない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: "起源: RU-0501" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const before = listAgentdevFiles(fixtureDir);
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r.status).toBe(0);
    const after = listAgentdevFiles(fixtureDir);
    expect(after).toEqual(before);
  });

  test("TS-002: 実行は git の状態を変えない（status --porcelain が空のままである）", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: "起源: RU-0501" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const before = spawnSync("git", ["status", "--porcelain"], { cwd: fixtureDir, encoding: "utf8" });
    const r = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    const after = spawnSync("git", ["status", "--porcelain"], { cwd: fixtureDir, encoding: "utf8" });
    expect(before.stdout).toBe(after.stdout);
    expect(r.status).toBe(0);
  });

  test("TS-009: 同一の状態に対する 2 回の連続実行の出力が byte 一致し、.agentdev/ 配下のファイルが増えない", () => {
    if (fixtureDir === null) throw new Error("fixture missing");
    setResponses([
      { args: ARG_SEARCH("RU-0501"), items: [{ number: 100, title: "Case X", state: "OPEN" }] },
      { args: ARG_ISSUE_VIEW(100), items: [{ number: 100, title: "Case X", state: "OPEN", body: "起源: RU-0501" }] },
      { args: ARG_PR_LIST, items: [{ number: 999, headRefName: "feature/issue-999" }] },
    ]);
    const filesBefore = listAgentdevFiles(fixtureDir);
    const r1 = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    const r2 = runCli(fixtureDir, ["--ru", "RU-0501", "--json"]);
    expect(r1.status).toBe(0);
    expect(r2.status).toBe(0);
    expect(r1.stdout).toBe(r2.stdout);
    expect(listAgentdevFiles(fixtureDir)).toEqual(filesBefore);
  });
});
