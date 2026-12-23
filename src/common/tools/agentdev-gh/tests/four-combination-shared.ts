// TS-003 全組合せ統合試験の共有 helper（REQ-099-007）。
//
// 4組合せ（OpenCode×GitHub、OpenCode×ローカルIssue、Senpi×GitHub、
// Senpi×ローカルIssue）で共通の Tool 操作契約の主要操作一連
// （起票・読取・更新・状態遷移・コメントと読み戻し検証）を実行する。
// GitHub バックエンドは gh CLI を実行しないステートフルスタブで置き換え、
// Local バックエンドは一時 issuesDir の実ファイルで検証する。
// engine（runAgentdevGhOperation）の VERIFY を通過した操作だけが
// ok:true を返すため、ok:true の連なりが読み戻し検証の証跡になる。
//
// TS-007 終了経路シナリオ（issue_close の終了前提検証）も本 helper が共有する。
// Case Issue の終了は、main repo root 固定の機械受理の終了判定記録
// （.agentdev/close-acceptance/issue-{NNNN}.json）を経由しない限り拒否される
// （fail-closed）。記録の書出し本体は case-close 機械工程（別実行単位）の責務であり、
// 本シナリオは書出し相当の fixture で記録を用意して読み取り検証側を検証する。

import { expect } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import type { CloseAcceptanceIo } from "../close-acceptance.ts";
import type { GhExec, GhSpawnError } from "../runner-cli.ts";

interface StubIssue {
  readonly number: number;
  title: string;
  body: string;
  state: "open" | "closed";
  state_reason: string | null;
  labels: string[];
  /** GitHub API 準拠の updated_at（終了判定記録の判定対象版照合に使用）。 */
  updated_at?: string;
}

interface StubComment {
  readonly id: number;
  readonly number: number;
  body: string;
  readonly created_at: string;
  updated_at: string;
}

function issueJson(issue: StubIssue): Record<string, unknown> {
  return {
    number: issue.number,
    title: issue.title,
    body: issue.body,
    state: issue.state.toUpperCase(),
    state_reason: issue.state_reason,
    labels: issue.labels.map((name) => ({ name })),
    updated_at: issue.updated_at ?? "2026-10-01T00:00:00Z",
    html_url: `https://example/i/${issue.number}`,
  };
}

function commentJson(comment: StubComment): Record<string, unknown> {
  return {
    id: comment.id,
    body: comment.body,
    created_at: comment.created_at,
    updated_at: comment.updated_at,
    html_url: `https://example/c/${comment.id}`,
    issue_url: `https://api.github.com/repos/owner/repo/issues/${comment.number}`,
  };
}

export interface GitHubStub {
  readonly exec: GhExec;
  readonly issues: StubIssue[];
  readonly comments: StubComment[];
}

const NOT_FOUND = { status: 1, stdout: "", stderr: "gh: Not Found (HTTP 404)" };

/** gh REST 相当のステートフルスタブ（issue/comment 系の主要操作のみ）。 */
export function createGitHubStub(init: { issues?: StubIssue[]; comments?: StubComment[] } = {}): GitHubStub {
  const issues = init.issues ?? [];
  const comments = init.comments ?? [];
  const nextIssueNumber = () => issues.reduce((m, i) => Math.max(m, i.number), 0) + 1;
  const exec: GhExec = (_file, args) => {
    if (args[0] !== "api") {
      return { status: 1, stdout: "", stderr: `stub: unexpected command ${args.join(" ")}` };
    }
    const method = args[1] === "-X" ? (args[2] as string) : "GET";
    const rawPath = args[1] === "-X" ? (args[3] as string) : (args[1] as string);
    const [path] = rawPath.split("?");
    const inputFlag = args.indexOf("--input");
    const inputBody = inputFlag >= 0
      ? (JSON.parse(fs.readFileSync(args[inputFlag + 1] as string, "utf8")) as Record<string, unknown>)
      : {};
    if (path === "repos/owner/repo/issues" && method === "POST") {
      const issue: StubIssue = {
        number: nextIssueNumber(),
        title: String(inputBody.title ?? ""),
        body: String(inputBody.body ?? ""),
        state: "open",
        state_reason: null,
        labels: (inputBody.labels as string[] | undefined ?? []).filter((l) => typeof l === "string"),
        updated_at: "2026-10-01T00:00:00Z",
      };
      issues.push(issue);
      return {
        status: 0,
        stdout: JSON.stringify({ ...issueJson(issue), number: issue.number, html_url: `https://example/i/${issue.number}` }),
        stderr: "",
      };
    }
    const issueMatch = /^repos\/owner\/repo\/issues\/(\d+)$/.exec(path ?? "");
    if (issueMatch !== null) {
      const n = Number.parseInt(issueMatch[1] ?? "", 10);
      const issue = issues.find((i) => i.number === n);
      if (issue === undefined) return NOT_FOUND;
      if (method === "PATCH") {
        if (typeof inputBody.title === "string") issue.title = inputBody.title;
        if (typeof inputBody.body === "string") issue.body = inputBody.body;
        if (Array.isArray(inputBody.labels)) {
          issue.labels = inputBody.labels.filter((l): l is string => typeof l === "string");
        }
        if (inputBody.state === "open" || inputBody.state === "closed") {
          issue.state = inputBody.state;
          issue.state_reason = (inputBody.state_reason as string | null) ?? null;
        }
        issue.updated_at = "2026-10-01T01:00:00Z";
      }
      return { status: 0, stdout: JSON.stringify(issueJson(issue)), stderr: "" };
    }
    const commentsOfMatch = /^repos\/owner\/repo\/issues\/(\d+)\/comments$/.exec(path ?? "");
    if (commentsOfMatch !== null) {
      const n = Number.parseInt(commentsOfMatch[1] ?? "", 10);
      if (method === "GET") {
        const list = comments.filter((c) => c.number === n);
        return { status: 0, stdout: JSON.stringify(list.map(commentJson)), stderr: "" };
      }
      if (method === "POST") {
        const comment: StubComment = {
          id: comments.length + 1,
          number: n,
          body: String(inputBody.body ?? ""),
          created_at: "2026-10-02T00:00:00Z",
          updated_at: "2026-10-02T00:00:00Z",
        };
        comments.push(comment);
        return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
      }
      return { status: 1, stdout: "", stderr: `stub: unhandled ${method} comments` };
    }
    const commentMatch = /^repos\/owner\/repo\/issues\/comments\/(\d+)$/.exec(path ?? "");
    if (commentMatch !== null) {
      const id = Number.parseInt(commentMatch[1] ?? "", 10);
      const comment = comments.find((c) => c.id === id);
      if (comment === undefined) return NOT_FOUND;
      if (method === "PATCH") {
        if (typeof inputBody.body === "string") {
          comment.body = inputBody.body;
          comment.updated_at = "2026-10-02T01:00:00Z";
        }
        return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
      }
      if (method === "DELETE") {
        comments.splice(comments.indexOf(comment), 1);
        return { status: 0, stdout: "", stderr: "" };
      }
      return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
    }
    return { status: 1, stdout: "", stderr: `stub: unhandled ${method} ${rawPath}` };
  };
  return { exec, issues, comments };
}

export interface OperationStep {
  readonly operation: string;
  readonly args: Record<string, unknown>;
}

export interface StepResult {
  readonly operation: string;
  readonly ok: boolean;
  readonly payload: Record<string, unknown> | null;
  readonly failure: { kind: string; detail: string } | null;
}

/**
 * Tool 操作契約の主要操作一連（起票・読取・更新・コメント）を
 * 呼び出し順序依存の系列として返す。tracking Issue 1 件を起票してから
 * 読取 → 部分更新（role 不変条件）→ コメント CRUD → クローズ → 再オープンの順に
 * 遷移する。commentId の物理形はバックエンドごとに異なるため、commentRef で与える。
 * 本文は body_file で渡す（本文ファイルは worktree 配下に作る。「作業ツリー配下」の
 * パス境界を通し、worktree の削除で回収される）。
 */
export function mainOperationSequence(commentRef: string, worktree: string): OperationStep[] {
  const bodyDir = fs.mkdtempSync(path.join(worktree, "four-comb-body-"));
  const writeFile = (name: string, content: string): string => {
    const file = path.join(bodyDir, name);
    fs.writeFileSync(file, content, "utf8");
    return file;
  };
  const issueBody = writeFile("issue-body.md", sequenceBody());
  const commentCreateBody = writeFile("comment-create.md", "検討経過 1 件目");
  const commentUpdateBody = writeFile("comment-update.md", "検討経過 更新後");
  return [
    { operation: "issue_create", args: { title: "統合試験 追跡Issue", body_file: issueBody, labels: [], role: "tracking" } },
    { operation: "issue_read", args: { number: 1 } },
    { operation: "issue_update", args: { number: 1, title: "統合試験 追跡Issue 更新後" } },
    { operation: "comment_create", args: { number: 1, body_file: commentCreateBody } },
    { operation: "comment_list", args: { number: 1 } },
    { operation: "comment_update", args: { commentId: commentRef, body_file: commentUpdateBody } },
    { operation: "issue_close", args: { number: 1, reason: "completed" } },
    { operation: "issue_reopen", args: { number: 1 } },
    { operation: "comment_delete", args: { commentId: commentRef } },
  ];
}

export function sequenceBody(): string {
  return "TS-003 本文";
}

export interface StepOutcome {
  readonly step: OperationStep;
  readonly result: StepResult;
}

export function toStepResult(operation: string, raw: unknown): StepResult {
  const parsed = raw as { ok: boolean; success?: Record<string, unknown>; failure?: { kind: string; detail?: string } };
  if (parsed.ok) {
    return { operation, ok: true, payload: parsed.success ?? null, failure: null };
  }
  return {
    operation,
    ok: false,
    payload: null,
    failure: { kind: parsed.failure?.kind ?? "unknown", detail: parsed.failure?.detail ?? "" },
  };
}

/** 一時ディレクトリ（テスト終了後に削除する呼び出し側の責務）。 */
export function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

export type { GhSpawnError };

// -------------------------------------------------------------------------
// TS-007 終了経路シナリオ（issue_close の終了前提検証・Case Issue）
// -------------------------------------------------------------------------

/** 終了判定記録 fixture（main repo root 固定の保存場所と I/O 注入）。 */
export interface CloseAcceptanceFixture {
  /** fixture のメイン repo root（記録の保存場所の基準）。 */
  readonly mainRoot: string;
  /** main root の .git を指す I/O（engine の終了前提検証へ注入する）。 */
  readonly io: CloseAcceptanceIo;
}

/** 終了判定記録 fixture の作成（実 fs + gitCommonDir を main root の .git に固定）。 */
export function makeCloseAcceptanceFixture(prefix: string): CloseAcceptanceFixture {
  const mainRoot = fs.mkdtempSync(path.join(import.meta.dir, prefix));
  fs.mkdirSync(path.join(mainRoot, ".git"), { recursive: true });
  return {
    mainRoot,
    io: {
      exists: (p) => fs.existsSync(p),
      readTextFile: (p) => fs.readFileSync(p, "utf8"),
      gitCommonDir: () => path.join(mainRoot, ".git"),
    },
  };
}

function closeAcceptanceRecordPath(fixture: CloseAcceptanceFixture, issueNumber: number): string {
  return path.join(
    fixture.mainRoot,
    ".agentdev",
    "close-acceptance",
    `issue-${String(issueNumber).padStart(4, "0")}.json`,
  );
}

/** 終了判定記録の書出し（機械工程の書出し相当 fixture）。 */
export function writeCloseAcceptanceRecord(
  fixture: CloseAcceptanceFixture,
  issueNumber: number,
  record: Record<string, unknown>,
): void {
  const file = closeAcceptanceRecordPath(fixture, issueNumber);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(record), "utf8");
}

/** 生テキストの終了判定記録書出し（形式不正 fixture 用）。 */
export function writeRawCloseAcceptanceRecord(
  fixture: CloseAcceptanceFixture,
  issueNumber: number,
  raw: string,
): void {
  const file = closeAcceptanceRecordPath(fixture, issueNumber);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, raw, "utf8");
}

/** ローカルIssueファイルの updated_at（frontmatter）を読む（Local 組合せの判定対象版の観測値）。 */
export function localIssueUpdatedAt(issuesDir: string, issueNumber: number): string {
  const file = path.join(issuesDir, `issue-${String(issueNumber).padStart(4, "0")}.md`);
  const raw = fs.readFileSync(file, "utf8");
  const m = /^updated_at: "?([^"\n]+)"?$/m.exec(raw);
  if (m === null) throw new Error(`updated_at not found in ${file}`);
  return m[1]?.trim() ?? "";
}

export interface CaseCloseRouteOutcome {
  readonly label: string;
  readonly result: StepResult;
  readonly stateAfterRefusal?: unknown;
}

/**
 * Case Issue の終了経路シナリオ（TS-007）。
 * 起票 → 記録なし拒否 → 形式不正拒否 → 対象不一致拒否 → 判定不成立拒否 →
 * 判定対象版不一致（過去の合格結果の再利用）拒否 → 旧様式（台帳照合結果のみ）の
 * 受理なし拒否 → 検証成立時の終了 → 読み戻し、の順に実行する。記録の書出しは
 * 判定対象版（currentRevision の観測値）を用いて各拒否ケースごとに差し替える。
 * 〔6〕は旧台帳照合の結果のみを含み、判定内容（accepted・必須完了条件の評価結果）
 * を含まない旧様式相当の記録が様式不正として受理されないことを対照検証する。
 */
export async function runCaseIssueCloseRoute(
  execute: (step: OperationStep) => Promise<StepResult>,
  fixture: CloseAcceptanceFixture,
  currentRevision: () => string,
  worktree: string,
): Promise<CaseCloseRouteOutcome[]> {
  const outcomes: CaseCloseRouteOutcome[] = [];
  const run = async (label: string, step: OperationStep): Promise<StepResult> => {
    const result = await execute(step);
    if (step.operation === "issue_close" && !result.ok) {
      const read = await execute({ operation: "issue_read", args: { number: step.args.number } });
      outcomes.push({ label, result, stateAfterRefusal: read.payload?.state });
    } else {
      outcomes.push({ label, result });
    }
    return result;
  };
  // 本文は body_file で渡す（本文ファイルは worktree 配下に作る。worktree の削除で回収される）。
  const bodyDir = fs.mkdtempSync(path.join(worktree, "ts007-body-"));
  const writeBodyFile = (name: string, content: string): string => {
    const file = path.join(bodyDir, name);
    fs.writeFileSync(file, content, "utf8");
    return file;
  };
  const caseBodyFile = writeBodyFile(
    "case-body.md",
    "## Design確定候補\n\n該当なし\n\n## Findings / Capture候補\n\n### intake\n\n該当なし\n\n### learning\n\n該当なし\n",
  );
  const created = await run("起票(case)", {
    operation: "issue_create",
    args: {
      title: "統合試験 Case Issue",
      body_file: caseBodyFile,
      labels: ["feature"],
      role: "case",
    },
  });
  if (!created.ok || created.payload === null) return outcomes;
  const issueNumber = Number(created.payload.number);
  const initialRead = await execute({ operation: "issue_read", args: { number: issueNumber } });
  const initialBody = typeof initialRead.payload?.body === "string" ? initialRead.payload.body : "";
  if (initialBody.startsWith("---\n") && initialBody.includes("\nstatus: open\n")) {
    for (const [from, to] of [["open", "ready"], ["ready", "running"], ["running", "review"]] as const) {
      const r = await execute({ operation: "issue_read", args: { number: issueNumber } });
      const b = typeof r.payload?.body === "string" ? r.payload.body : "";
      await execute({
        operation: "issue_update",
        args: { number: issueNumber, body_file: writeBodyFile(`status-${to}.md`, b.replace(`status: ${from}`, `status: ${to}`)) },
      });
    }
  }
  const close = (reason = "completed"): OperationStep => ({
    operation: "issue_close",
    args: { number: issueNumber, reason },
  });
  await run("〔1〕記録なし拒否", close());
  writeRawCloseAcceptanceRecord(fixture, issueNumber, "not-json{{{");
  await run("〔2〕形式不正拒否", close());
  writeCloseAcceptanceRecord(fixture, issueNumber, {
    issueNumber: issueNumber + 1,
    targetRevision: currentRevision(),
    generatedAt: "2026-11-05T00:00:00Z",
    accepted: true,
  });
  await run("〔3〕対象不一致拒否", close());
  writeCloseAcceptanceRecord(fixture, issueNumber, {
    issueNumber,
    targetRevision: currentRevision(),
    generatedAt: "2026-11-05T00:00:00Z",
    accepted: false,
  });
  await run("〔4〕判定不成立拒否", close());
  writeCloseAcceptanceRecord(fixture, issueNumber, {
    issueNumber,
    targetRevision: "2020-01-01T00:00:00Z",
    generatedAt: "2026-11-05T00:00:00Z",
    accepted: true,
  });
  await run("〔5〕判定対象版不一致（過去の合格結果の再利用）拒否", close());
  // 旧様式相当: 旧台帳照合の結果のみを含み、判定内容（accepted）を含まない記録は
  // 様式不正として受理しない（旧台帳照合結果による終了は通過しない）。
  writeCloseAcceptanceRecord(fixture, issueNumber, {
    issueNumber,
    targetRevision: currentRevision(),
    generatedAt: "2026-11-05T00:00:00Z",
    verificationResources: { state: "confirmed-empty", entries: [] },
  });
  await run("〔6〕旧様式（台帳照合結果のみ）の受理なし拒否", close());
  writeCloseAcceptanceRecord(fixture, issueNumber, {
    issueNumber,
    targetRevision: currentRevision(),
    generatedAt: "2026-11-05T00:00:00Z",
    accepted: true,
  });
  await run("検証成立時の終了", close());
  await run("読み戻し(closed)", { operation: "issue_read", args: { number: issueNumber } });
  return outcomes;
}

// -------------------------------------------------------------------------
// B3-5e ホスト接続の同等試験・共通判定部分（移設先: 共通原本領域の既存共通試験資産）。
//
// OpenCode（src/opencode/plugins/agentdev-gh-tool/tests/）と Senpi
// （src/senpi/tools/agentdev-gh-tool/tests/）の four-combination.test.ts が
// 独立保持していた同一判定（主要操作一連の読み戻し検証、物理ラベル写像、
// 終了経路の fail-closed）を一箇所へ集約する。各ホスト試験は接続差の試験のみを
// 保持し（登録 surface の構築、実行 context 形、ホスト向け投影パスの解決）、
// 同一判定の二重保守（J-001 型の更新漏れ構造）を解消する。
// -------------------------------------------------------------------------

/** ホスト接続の登録 surface（各ホストの登録単位 execute を worktree 注入で呼ぶ共通形）。 */
export type HostToolSurface = (
  args: { request: Record<string, unknown> },
  worktree: string,
) => Promise<{ output: string; metadata?: Record<string, unknown> }>;

/** 1操作を登録 surface 経由で実行し StepResult へ正規化する（共通判定）。 */
export async function executeStepOnSurface(
  surface: HostToolSurface,
  worktree: string,
  step: OperationStep,
): Promise<StepResult> {
  const raw = await surface({ request: { operation: step.operation, ...step.args } }, worktree);
  return toStepResult(step.operation, JSON.parse(raw.output));
}

/** TS-003 の主要操作一連を登録 surface 経由で実行する（共通判定）。 */
export async function runSurfaceSequence(
  surface: HostToolSurface,
  worktree: string,
  commentRef: string,
): Promise<StepOutcome[]> {
  const outcomes: StepOutcome[] = [];
  for (const step of mainOperationSequence(commentRef, worktree)) {
    outcomes.push({ step, result: await executeStepOnSurface(surface, worktree, step) });
  }
  return outcomes;
}

/** TS-003 GitHub 組合せの共通判定（読み戻し検証・物理ラベル写像・Comment 操作・削除後の残存なし）。 */
export function assertGitHubSequenceOutcomes(outcomes: StepOutcome[], stub: GitHubStub): void {
  const failed = outcomes.filter((o) => !o.result.ok);
  expect(failed).toEqual([]);
  const read = outcomes.find((o) => o.step.operation === "issue_read")?.result.payload as Record<string, unknown>;
  expect(read?.title).toBe("統合試験 追跡Issue");
  expect(read?.role).toBe("tracking");
  expect(read?.closeReason).toBeNull();
  const update = outcomes.find((o) => o.step.operation === "issue_update")?.result.payload as Record<string, unknown>;
  expect(update?.number).toBe(1);
  const close = outcomes.find((o) => o.step.operation === "issue_close")?.result.payload as Record<string, unknown>;
  expect(close?.state).toBe("closed");
  const reopen = outcomes.find((o) => o.step.operation === "issue_reopen")?.result.payload as Record<string, unknown>;
  expect(reopen?.state).toBe("open");
  const commentCreate = outcomes.find((o) => o.step.operation === "comment_create")?.result.payload as Record<string, unknown>;
  expect(String(commentCreate?.commentId)).toBe("1");
  const commentList = outcomes.find((o) => o.step.operation === "comment_list")?.result.payload as Record<string, unknown>;
  expect((commentList?.comments as unknown[]).length).toBe(1);
  const commentDelete = outcomes.find((o) => o.step.operation === "comment_delete")?.result;
  expect(commentDelete?.ok).toBe(true);
  expect(stub.comments.length).toBe(0);
  expect(stub.issues[0]?.labels).toContain("tracking");
  expect(stub.issues[0]?.labels).not.toContain("agentdev-tracking");
  expect(stub.issues[0]?.labels.filter((l: string) => l.startsWith("agentdev-"))).toEqual([]);
}

/** TS-003 ローカルIssue組合せの共通判定（実ファイルの読み書き・LF・BOM なし・読み戻し検証）。 */
export function assertLocalSequenceOutcomes(outcomes: StepOutcome[], worktree: string): void {
  const failed = outcomes.filter((o) => !o.result.ok);
  expect(failed).toEqual([]);
  const issueFile = path.join(worktree, ".agentdev", "issues", "issue-0001.md");
  expect(fs.existsSync(issueFile)).toBe(true);
  const raw = fs.readFileSync(issueFile, "utf8");
  expect(raw).toContain("title: \"統合試験 追跡Issue 更新後\"");
  expect(raw).toContain("status: in-discussion");
  expect(raw).toContain("labels: []");
  expect(raw).toContain("## 検討経過");
  expect(raw.includes("\r\n")).toBe(false);
  const bytes = fs.readFileSync(issueFile);
  expect(bytes[0]).toBe(0x2d);
  const read = outcomes.find((o) => o.step.operation === "issue_read")?.result.payload as Record<string, unknown>;
  expect(read?.role).toBe("tracking");
  expect(read?.closeReason).toBeNull();
  const update = outcomes.find((o) => o.step.operation === "issue_update")?.result.payload as Record<string, unknown>;
  expect(update?.number).toBe(1);
  const close = outcomes.find((o) => o.step.operation === "issue_close")?.result.payload as Record<string, unknown>;
  expect(close?.state).toBe("closed");
  const reopen = outcomes.find((o) => o.step.operation === "issue_reopen")?.result.payload as Record<string, unknown>;
  expect(reopen?.state).toBe("open");
  const commentList = outcomes.find((o) => o.step.operation === "comment_list")?.result.payload as Record<string, unknown>;
  expect((commentList?.comments as unknown[]).length).toBe(1);
}

/** TS-007 終了経路シナリオのラベル列（共通判定。両ホストで同一経路を固定する）。 */
export const TS007_ROUTE_LABELS: readonly string[] = [
  "起票(case)",
  "〔1〕記録なし拒否",
  "〔2〕形式不正拒否",
  "〔3〕対象不一致拒否",
  "〔4〕判定不成立拒否",
  "〔5〕判定対象版不一致（過去の合格結果の再利用）拒否",
  "〔6〕旧様式（台帳照合結果のみ）の受理なし拒否",
  "検証成立時の終了",
  "読み戻し(closed)",
];

const TS007_REFUSED_LABELS: readonly string[] = TS007_ROUTE_LABELS.slice(1, 7);

/** assertCaseIssueCloseRoute の組合せ別追加判定（接続差に依存しないバックエンド実測の確認）。 */
export interface CaseIssueCloseRouteAssertions {
  /** GitHub 組合せの追加判定（起票ラベルの残存確認）。 */
  readonly githubStub?: GitHubStub;
  /** ローカル組合せの追加判定（終了後のローカルIssue状態確認）。issuesDir を指定する。 */
  readonly localIssuesDir?: string;
}

function expectRefused(outcomes: CaseCloseRouteOutcome[], label: string, kind: string): void {
  const refused = outcomes.find((o) => o.label === label);
  expect(refused).toBeDefined();
  expect(refused?.result.ok).toBe(false);
  expect(refused?.result.failure?.kind).toBe(kind);
  expect(refused?.stateAfterRefusal).toBe("open");
}

/** TS-007 終了経路の共通判定（全拒否ラベルの fail-closed・検証成立時の終了・読み戻し）。 */
export function assertCaseIssueCloseRoute(
  outcomes: CaseCloseRouteOutcome[],
  opts: CaseIssueCloseRouteAssertions = {},
): void {
  expect(outcomes.map((o) => o.label)).toEqual([...TS007_ROUTE_LABELS]);
  for (const label of TS007_REFUSED_LABELS) {
    expectRefused(outcomes, label, "verification-incomplete");
  }
  const closed = outcomes.find((o) => o.label === "検証成立時の終了");
  expect(closed?.result.ok).toBe(true);
  const read = outcomes.find((o) => o.label === "読み戻し(closed)");
  expect((read?.result.payload as Record<string, unknown> | null)?.state).toBe("closed");
  if (opts.githubStub !== undefined) {
    expect(opts.githubStub.issues[0]?.labels).toContain("feature");
  }
  if (opts.localIssuesDir !== undefined) {
    const issueFile = path.join(opts.localIssuesDir, "issue-0001.md");
    expect(fs.readFileSync(issueFile, "utf8")).toContain("status: closed");
  }
}
