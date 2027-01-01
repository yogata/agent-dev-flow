// ADF-COVERS(verification): REQ-011-024, REQ-011-025, REQ-011-026, REQ-011-027, REQ-011-030
// ADF-COVERS(verification): REQ-009-015, REQ-099-008, REQ-099-009
// ADF-COVERS(verification): REQ-111-017, REQ-111-018
// ADF-COVERS(verification): REQ-047-012
// ADF-COVERS(verification): REQ-011-038
// ADF-COVERS(verification): REQ-011-036, REQ-011-037, REQ-011-039, REQ-011-040
// ADF-COVERS(verification): REQ-134-001, REQ-134-004
// Local 実装（LocalRunner）のテスト。
//
// 一時ディレクトリでローカルIssue（.agentdev/issues/issue-{NNNN}.md）の読み書きを
// 検証する（実環境に触れない）。検証観点: 単一採番空間、role 条件付きスキーマ
// （status 値域、labels 値域、closed_at 条件、許可操作）、Comment CRUD の c{NN}
// 物理写像（commentId、comment_seq 最高水位標、採番なし旧形式と無区切り作業ログの
// operation-failed 拒否、原子的書込み、
// UTF-8 BOM なし）、論理 PR 本文（3セクション直列化と PR タイトル行）の round-trip、
// PR 系操作の role: case 限定、engine 経由の VERIFY 読み戻し。


import { afterAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {
  createLocalRunner,
  validateLocalIssue,
  type LocalIssueFrontmatter,
} from "../runner-local.ts";
import { loadLocalCaseSchema } from "../local-schema-loader.ts";
import { buildGhToolEnv, type GhToolEnv } from "../../engine.ts";
import { AGENTDEV_GH_OPERATION_SPECS, runAgentdevGhOperation } from "../../index.ts";
import { prNumber, issueNumber } from "../../contracts.ts";
import type { CloseAcceptanceIo } from "../../close-acceptance.ts";
import {
  localIssueUpdatedAt,
  makeCloseAcceptanceFixture,
  writeCloseAcceptanceRecord,
  writeRawCloseAcceptanceRecord,
} from "../../tests/four-combination-shared.ts";
import type { GhRunnerReply, GhRunnerRequest } from "../../runner.ts";

function makeIssuesDir(): string {
  return fs.mkdtempSync(path.join(import.meta.dir, "tmp-local-runner-"));
}

const bodyDirs: string[] = [];

function makeBodyFile(content: string): string {
  const dir = fs.mkdtempSync(path.join(import.meta.dir, "tmp-local-body-"));
  const file = path.join(dir, "body.md");
  fs.writeFileSync(file, content, "utf8");
  bodyDirs.push(dir);
  return file;
}

afterAll(() => {
  for (const dir of bodyDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 30000);

/**
 * 実運用構造（`<repoRoot>/.agentdev/issues/`）の一時 git リポジトリを作成し、
 * init commit を 1 件作成してそのハッシュを返す（pr_merge のコミット実在 VERIFY 用）。
 */
function makeGitIssuesDir(): { root: string; issuesDir: string; commitHash: string } {
  const root = fs.mkdtempSync(path.join(import.meta.dir, "tmp-local-git-"));
  fs.mkdirSync(path.join(root, ".agentdev", "issues"), { recursive: true });
  const git = (args: string[]): string => {
    const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${r.stderr}`);
    return typeof r.stdout === "string" ? r.stdout.trim() : "";
  };
  git(["init"]);
  git(["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "--allow-empty", "-m", "init"]);
  return { root, issuesDir: path.join(root, ".agentdev", "issues"), commitHash: git(["rev-parse", "HEAD"]) };
}

function makeEnv(issuesDir: string): GhToolEnv {
  const runner = createLocalRunner({ issuesDir });
  const result = buildGhToolEnv(
    { repo: "local/issues" },
    { tempDir: () => path.join(issuesDir, "..", "tmp") },
    runner,
  );
  if (!result.ok) throw new Error("env build failed");
  return result.env;
}

async function run(
  issuesDir: string,
  request: GhRunnerRequest,
  closeAcceptanceIo?: CloseAcceptanceIo,
): Promise<GhRunnerReply> {
  const runner = createLocalRunner({ issuesDir, ...(closeAcceptanceIo ? { closeAcceptanceIo } : {}) });
  return runner.run(request);
}

function readIssueFile(issuesDir: string, n: number): string {
  return fs.readFileSync(path.join(issuesDir, `issue-${String(n).padStart(4, "0")}.md`), "utf8");
}

const CASE_REQUIRED_BODY = [
  "## Design確定候補",
  "",
  "該当なし",
  "",
  "## Findings / Capture候補",
  "",
  "### intake",
  "",
  "該当なし",
  "",
  "### learning",
  "",
  "該当なし",
  "",
].join("\n");

async function advanceCaseToReview(
  runner: { run(req: GhRunnerRequest): Promise<GhRunnerReply> },
  number: number,
): Promise<void> {
  for (const [from, to] of [["open", "ready"], ["ready", "running"], ["running", "review"]] as const) {
    const r = await runner.run({ operation: "issue_read", args: { number } });
    if (!r.ok) throw new Error("issue_read failed");
    const u = await runner.run({
      operation: "issue_update",
      args: { number, body: String((r.payload as Record<string, unknown>).body).replace(`status: ${from}`, `status: ${to}`) },
    });
    if (!u.ok) throw new Error(`issue_update ${from}->${to} failed: ${u.error}`);
  }
}

function baseFm(overrides: Partial<LocalIssueFrontmatter>): LocalIssueFrontmatter {
  return {
    id: "issue-0001",
    title: "件名",
    role: "case",
    status: "open",
    created_at: "2026-08-25T00:00:00Z",
    updated_at: "2026-08-25T00:00:00Z",
    closed_at: "",
    labels: [],
    ...overrides,
  };
}

describe("LocalRunner: ローカルIssueの作成と採番", () => {
  test("issue_create は role: case のローカルIssueを採番どおり作成する（LF、BOM なし）", async () => {
    const issuesDir = makeIssuesDir();
    const reply = await run(issuesDir, {
      operation: "issue_create",
      args: { title: "件名", body: `## 目的\n\n本文\n\n${CASE_REQUIRED_BODY}`, labels: ["feature"], role: "case" },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.number).toBe(1);
      expect(String(payload.url)).toContain("issue-0001.md");
    }
    const raw = readIssueFile(issuesDir, 1);
    expect(raw.startsWith("---\n")).toBe(true);
    expect(raw).toContain("id: issue-0001");
    expect(raw).toContain('title: "件名"');
    expect(raw).toContain("role: case");
    expect(raw).toContain("status: open");
    expect(raw).toContain('closed_at: ""');
    expect(raw).toContain("labels: [feature]");
    expect(raw).toContain("## 目的");
    expect(raw.includes("\r\n")).toBe(false);
    const bytes = fs.readFileSync(path.join(issuesDir, "issue-0001.md"));
    expect(bytes[0]).toBe(0x2d); // '-'（BOM 0xEF でない）
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_create は role: tracking を初期状態 起票 で作成する", async () => {
    const issuesDir = makeIssuesDir();
    const reply = await run(issuesDir, {
      operation: "issue_create",
      args: { title: "リスク", body: "本文", labels: [], role: "tracking" },
    });
    expect(reply.ok).toBe(true);
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toContain("role: tracking");
    expect(raw).toContain("status: created");
    expect(raw).toContain("labels: []");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("tracking の issue_create は通常ラベル指定を受理する（値域の列挙拘束の適用外）", async () => {
    const issuesDir = makeIssuesDir();
    const reply = await run(issuesDir, {
      operation: "issue_create",
      args: { title: "無印", body: "本文", labels: ["feature"], role: "tracking" },
    });
    expect(reply.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("labels: [feature]");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("tracking の labels は空配列と通常ラベル付与の双方を受理する（issue_create / issue_update）", async () => {
    const issuesDir = makeIssuesDir();
    const created = await run(issuesDir, {
      operation: "issue_create",
      args: { title: "課題", body: "本文", labels: ["docs", "chore"], role: "tracking" },
    });
    expect(created.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("labels: [docs, chore]");
    const cleared = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, labels: [] },
    });
    expect(cleared.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("labels: []");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("採番は role をまたぐ単一空間（既存最大 + 1、欠番再利用なし）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "A", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "B", body: "b", labels: [], role: "tracking" } });
    fs.rmSync(path.join(issuesDir, "issue-0001.md"));
    const reply = await run(issuesDir, {
      operation: "issue_create",
      args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect((reply.payload as Record<string, unknown>).number).toBe(3);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: role 条件付きスキーマの機械検証", () => {
  test("tracking の status は 6状態値域からのみ選択される", () => {
    for (const status of ["created", "in-discussion", "on-hold", "ready", "resolved"]) {
      expect(
        validateLocalIssue(baseFm({ role: "tracking", status, labels: ["problem"] }), "issue-0001.md").valid,
      ).toBe(true);
    }
    expect(
      validateLocalIssue(
        baseFm({ role: "tracking", status: "closed", labels: ["problem"], closed_at: "2026-08-25T00:00:00Z" }),
        "issue-0001.md",
      ).valid,
    ).toBe(true);
    expect(
      validateLocalIssue(baseFm({ role: "tracking", status: "running", labels: ["problem"] }), "issue-0001.md").valid,
    ).toBe(false);
  });

  test("tracking の labels 値域検証は廃止済みで既存 kind トークン付き資産の読取を壊さない", () => {
    expect(
      validateLocalIssue(baseFm({ role: "tracking", status: "created", labels: [] }), "issue-0001.md").valid,
    ).toBe(true);
    expect(
      validateLocalIssue(baseFm({ role: "tracking", status: "created", labels: ["risk"] }), "issue-0001.md").valid,
    ).toBe(true);
    expect(
      validateLocalIssue(baseFm({ role: "tracking", status: "created", labels: ["risk", "task"] }), "issue-0001.md").valid,
    ).toBe(true);
  });

  test("case の status と labels は case 値域から選択される", () => {
    expect(validateLocalIssue(baseFm({ status: "open", labels: ["epic"] }), "issue-0001.md").valid).toBe(true);
    expect(validateLocalIssue(baseFm({ status: "created", labels: [] }), "issue-0001.md").valid).toBe(false);
    expect(validateLocalIssue(baseFm({ status: "running", labels: ["risk"] }), "issue-0001.md").valid).toBe(false);
  });

  test("closed_at は role ごとの終端状態でのみ値を持つ", () => {
    expect(
      validateLocalIssue(
        baseFm({ role: "tracking", status: "closed", labels: ["idea"], closed_at: "2026-08-25T00:00:00Z" }),
        "issue-0001.md",
      ).valid,
    ).toBe(true);
    expect(
      validateLocalIssue(baseFm({ role: "tracking", status: "created", labels: ["idea"], closed_at: "x" }), "issue-0001.md")
        .valid,
    ).toBe(false);
    expect(
      validateLocalIssue(baseFm({ status: "cancelled", closed_at: "2026-08-25T00:00:00Z" }), "issue-0001.md").valid,
    ).toBe(true);
    expect(validateLocalIssue(baseFm({ status: "open", closed_at: "x" }), "issue-0001.md").valid).toBe(false);
  });

  test("id は issue-{NNNN} 形式でファイル名と一致する", () => {
    expect(validateLocalIssue(baseFm({ id: "issue-0042" }), "issue-0042.md").valid).toBe(true);
    expect(validateLocalIssue(baseFm({ id: "case-0042" }), "issue-0042.md").valid).toBe(false);
    expect(validateLocalIssue(baseFm({ id: "issue-42" }), "issue-0042.md").valid).toBe(false);
  });
});

describe("frontmatter.yaml の実行時消費（G-007 解消）", () => {
  /** tools の書込み経路を使わず、frontmatter を直接書いたローカルIssueを用意する。 */
  function writeRawIssue(issuesDir: string, frontmatterLines: readonly string[]): void {
    const content = ["---", ...frontmatterLines, "---", "", "本文", ""].join("\n");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), content, "utf8");
  }

  const validFrontmatter = [
    `id: issue-0001`,
    `title: "件名"`,
    `role: tracking`,
    `status: created`,
    `created_at: "2026-08-25T00:00:00Z"`,
    `updated_at: "2026-08-25T00:00:00Z"`,
    `closed_at: ""`,
    `labels: []`,
  ];

  test("forbidden_fields（frontmatter.yaml 禁止フィールド）を含む前書きの読取は fail-closed で拒否される", async () => {
    const issuesDir = makeIssuesDir();
    writeRawIssue(issuesDir, [
      ...validFrontmatter.slice(0, 6),
      `branch: feature/probe`,
      ...validFrontmatter.slice(6),
    ]);
    const reply = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(reply.ok).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("required: true フィールド（labels）の欠落は frontmatter.yaml の必須定義により読取を拒否される", async () => {
    const issuesDir = makeIssuesDir();
    writeRawIssue(issuesDir, validFrontmatter.filter((line) => !line.startsWith("labels:")));
    const reply = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(reply.ok).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("required 全充足・forbidden なしの前書きは読取できる（対照）", async () => {
    const issuesDir = makeIssuesDir();
    writeRawIssue(issuesDir, validFrontmatter);
    const reply = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.role).toBe("tracking");
      expect(payload.state).toBe("open");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: issue_read / issue_update / issue_list", () => {
  test("issue_read は全文と role メタデータを state 写像付きで返す", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "保留中", body: "本文", labels: [], role: "tracking" },
    });
    await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, title: "保留中 更新後" },
    });
    const reply = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.state).toBe("open");
      expect(payload.role).toBe("tracking");
      expect(payload.closeReason).toBeNull();
      expect(String(payload.body).startsWith("---\n")).toBe(true);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_update は status を変更せず、role: tracking への通常ラベル指定を受理する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "b", labels: [], role: "tracking" },
    });
    const tracked = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 2, labels: ["feature"] },
    });
    expect(tracked.ok).toBe(true);
    const updated = readIssueFile(issuesDir, 2);
    expect(updated).toContain("status: created");
    expect(updated).toContain("labels: [feature]");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_update の body はローカルIssue全文を反映し、スキーマ違反を拒否する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    const current = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(current.ok).toBe(true);
    const raw = (current.ok ? current.payload as Record<string, unknown> : {}).body as string;
    const next = raw
      .replace("status: open", "status: cancelled")
      .replace('closed_at: ""', 'closed_at: "2026-08-25T01:00:00Z"');
    const updated = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, body: next },
    });
    expect(updated.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("status: cancelled");

    const invalid = next.replace("role: case", "role: tracking");
    const rejected = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, body: invalid },
    });
    expect(rejected.ok).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_update の labels は role 値域で検証される", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    const ok = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, labels: ["maintenance"] },
    });
    expect(ok.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("labels: [maintenance]");
    const ng = await run(issuesDir, {
      operation: "issue_update",
      args: { number: 1, labels: ["risk"] },
    });
    expect(ng.ok).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_list は role/state で絞り込む", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case A", body: CASE_REQUIRED_BODY, labels: ["feature"], role: "case" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "保留", body: "b", labels: [], role: "tracking" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "解決", body: "b", labels: [], role: "tracking" } });

    const tracking = await run(issuesDir, { operation: "issue_list", args: { role: "tracking" } });
    expect(tracking.ok).toBe(true);
    if (tracking.ok) {
      const issues = (tracking.payload as Record<string, unknown>).issues as Record<string, unknown>[];
      expect(issues.map((i) => i.number)).toEqual([2, 3]);
    }
    const openOnly = await run(issuesDir, {
      operation: "issue_list",
      args: { role: "tracking", state: "open" },
    });
    expect(openOnly.ok).toBe(true);
    if (openOnly.ok) {
      const issues = (openOnly.payload as Record<string, unknown>).issues as Record<string, unknown>[];
      expect(issues.map((i) => i.number)).toEqual([2, 3]);
    }
    const cases = await run(issuesDir, { operation: "issue_list", args: { role: "case" } });
    expect(cases.ok).toBe(true);
    if (cases.ok) {
      const issues = (cases.payload as Record<string, unknown>).issues as Record<string, unknown>[];
      expect(issues.map((i) => i.number)).toEqual([1]);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("issue_list の search は title の substring 照合（includes）で絞り込む（Local 版契約・REQ-011-033）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "issue_list search pushdown", body: CASE_REQUIRED_BODY, labels: [], role: "case" },
    });
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "無関係なタイトル", body: CASE_REQUIRED_BODY, labels: [], role: "case" },
    });
    const reply = await run(issuesDir, { operation: "issue_list", args: { search: "pushdown" } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const issues = (reply.payload as Record<string, unknown>).issues as Record<string, unknown>[];
      expect(issues.map((i) => i.number)).toEqual([1]);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: Comment CRUD（c{NN} 物理写像）", () => {
  test("comment_create は commentId（文字列）を返し、comment_list で本文が読み戻し一致する（TS-004）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    const created = await run(issuesDir, {
      operation: "comment_create",
      args: { number: 1, body: "1件目の検討\n複数行" },
    });
    expect(created.ok).toBe(true);
    if (created.ok) {
      const payload = created.payload as Record<string, unknown>;
      expect(typeof payload.commentId).toBe("string");
      expect(payload.commentId).toBe("issue-0001-c01");
      expect(String(payload.url)).toContain("issue-0001.md");
    }
    const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
      expect(comments.length).toBe(1);
      expect(comments[0]?.commentId).toBe("issue-0001-c01");
      expect(comments[0]?.body).toBe("1件目の検討\n複数行");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("comment_list の要素は commentId/body/createdAt/updatedAt/url を過不足なく返し、未更新は updatedAt=createdAt（TS-005・両 role）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "C", body: CASE_REQUIRED_BODY, labels: ["feature"], role: "case" },
    });
    for (const number of [1, 2]) {
      await run(issuesDir, { operation: "comment_create", args: { number, body: "コメント" } });
      const listed = await run(issuesDir, { operation: "comment_list", args: { number } });
      expect(listed.ok).toBe(true);
      if (listed.ok) {
        const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
        expect(comments.length).toBe(1);
        expect(Object.keys(comments[0] ?? {}).sort()).toEqual(
          ["body", "commentId", "createdAt", "updatedAt", "url"].sort(),
        );
        expect(comments[0]?.createdAt).toBe(comments[0]?.updatedAt);
      }
    }
    const trackingRaw = readIssueFile(issuesDir, 1);
    expect(trackingRaw).toContain("### c01 ");
    expect(trackingRaw).toContain("## 検討経過");
    const caseRaw = readIssueFile(issuesDir, 2);
    expect(caseRaw).toContain("### c01 ");
    expect(caseRaw).toContain("## 作業ログ");
    expect(caseRaw).toContain("comment_seq: 1");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("comment_update は対象 commentId のみ更新し、他コメントは不変で読み戻し一致する（TS-006）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "1件目" } });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "2件目" } });
    const updated = await run(issuesDir, {
      operation: "comment_update",
      args: { commentId: "issue-0001-c01", body: "1件目（修正）" },
    });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      const payload = updated.payload as Record<string, unknown>;
      expect(payload.commentId).toBe("issue-0001-c01");
      expect(payload.number).toBe(1);
    }
    const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
      expect(comments.map((c) => c.commentId)).toEqual(["issue-0001-c01", "issue-0001-c02"]);
      expect(comments[0]?.body).toBe("1件目（修正）");
      expect(comments[1]?.body).toBe("2件目");
      expect(String(comments[1]?.createdAt)).toBe(String(comments[1]?.updatedAt));
    }
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toMatch(/### c01 \S+ \(updated \S+\)/);
    expect(raw).toContain("comment_seq: 2");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("comment_delete 後に対象が comment_list に存在せず他は保持され、欠番は再利用されない（TS-007）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "1件目" } });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "2件目" } });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "3件目" } });
    const removed = await run(issuesDir, {
      operation: "comment_delete",
      args: { commentId: "issue-0001-c02" },
    });
    expect(removed.ok).toBe(true);
    const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
      expect(comments.map((c) => c.commentId)).toEqual(["issue-0001-c01", "issue-0001-c03"]);
    }
    const next = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "4件目" } });
    expect(next.ok).toBe(true);
    if (next.ok) {
      expect((next.payload as Record<string, unknown>).commentId).toBe("issue-0001-c04");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("実ファイルで35件コメントのローカルIssueから comment_list が全件返却する（TS-008 Local 分）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" },
    });
    for (let i = 1; i <= 35; i++) {
      const reply = await run(issuesDir, {
        operation: "comment_create",
        args: { number: 1, body: `作業ログ ${i}` },
      });
      expect(reply.ok).toBe(true);
    }
    const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
      expect(comments.length).toBe(35);
      expect(comments[0]?.commentId).toBe("issue-0001-c01");
      expect(comments[34]?.commentId).toBe("issue-0001-c35");
      expect(comments[34]?.body).toBe("作業ログ 35");
    }
    expect(readIssueFile(issuesDir, 1)).toContain("comment_seq: 35");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("コメント書込は原子的（一時ファイル残留なし）で UTF-8（BOM なし）・LF を保持する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "日本語コメント" } });
    await run(issuesDir, { operation: "comment_update", args: { commentId: "issue-0001-c01", body: "修正コメント" } });
    await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "追加" } });
    await run(issuesDir, { operation: "comment_delete", args: { commentId: "issue-0001-c02" } });
    const residue = fs.readdirSync(issuesDir).filter((f) => f.endsWith(".tmp"));
    expect(residue).toEqual([]);
    const file = path.join(issuesDir, "issue-0001.md");
    const bytes = fs.readFileSync(file);
    expect(bytes[0]).toBe(0x2d); // '-'（BOM 0xEF でない）
    const raw = fs.readFileSync(file, "utf8");
    expect(raw).toContain("修正コメント");
    expect(raw).not.toContain("追加");
    expect(raw.includes("\r\n")).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("採番なし旧形式エントリがあるローカルIssueの Comment 操作は operation-failed で拒否され、ファイルを変更しない", async () => {
    const issuesDir = makeIssuesDir();
    fs.writeFileSync(
      path.join(issuesDir, "issue-0001.md"),
      [
        "---",
        'id: issue-0001',
        'title: "旧形式"',
        "role: tracking",
        "status: in-discussion",
        'created_at: "2026-08-25T00:00:00Z"',
        'updated_at: "2026-08-25T00:00:00Z"',
        'closed_at: ""',
        "labels: [problem]",
        "---",
        "",
        "## 本文",
        "",
        "内容",
        "",
        "## 検討経過",
        "",
        "### 2026-08-25T01:00:00Z",
        "",
        "1件目（旧形式）",
        "",
        "### 2026-08-25T02:00:00Z",
        "",
        "2件目（旧形式）",
        "",
      ].join("\n") + "\n",
      "utf8",
    );
    const before = readIssueFile(issuesDir, 1);
    const list = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(list.ok).toBe(false);
    if (!list.ok) {
      expect(list.failureClass).toBe("operation-failed");
      expect(list.error).toContain("/agentdev/migrate");
    }
    const created = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "3件目" } });
    expect(created.ok).toBe(false);
    if (!created.ok) {
      expect(created.failureClass).toBe("operation-failed");
      expect(created.error).toContain("/agentdev/migrate");
    }
    // ファイルは解釈も移行もされず元のまま（comment_seq も付与されない）。
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    // issue_read はコメント相当セクションを解釈しないため影響を受けない。
    const read = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("現行形式と採番なし旧形式の混在も Comment 操作を operation-failed で拒否する", async () => {
    const issuesDir = makeIssuesDir();
    fs.writeFileSync(
      path.join(issuesDir, "issue-0001.md"),
      [
        "---",
        'id: issue-0001',
        'title: "混在"',
        "role: tracking",
        "status: in-discussion",
        'created_at: "2026-08-25T00:00:00Z"',
        'updated_at: "2026-08-25T00:00:00Z"',
        'closed_at: ""',
        "labels: [problem]",
        "comment_seq: 1",
        "---",
        "",
        "## 本文",
        "",
        "内容",
        "",
        "## 検討経過",
        "",
        "### c01 2026-08-25T00:30:00Z",
        "",
        "現行形式",
        "",
        "### 2026-08-25T01:00:00Z",
        "",
        "旧形式",
        "",
      ].join("\n") + "\n",
      "utf8",
    );
    const before = readIssueFile(issuesDir, 1);
    const list = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(list.ok).toBe(false);
    if (!list.ok) expect(list.failureClass).toBe("operation-failed");
    const updated = await run(issuesDir, {
      operation: "comment_update",
      args: { commentId: "issue-0001-c01", body: "修正" },
    });
    expect(updated.ok).toBe(false);
    if (!updated.ok) expect(updated.failureClass).toBe("operation-failed");
    const deleted = await run(issuesDir, {
      operation: "comment_delete",
      args: { commentId: "issue-0001-c01" },
    });
    expect(deleted.ok).toBe(false);
    if (!deleted.ok) expect(deleted.failureClass).toBe("operation-failed");
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("role: case の無区切り作業ログがあるローカルIssueの Comment 操作は operation-failed で拒否される", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: {
        title: "C",
        body: ["## 背景", "", "本文", "", "## 作業ログ", "", "過去の作業記録A", "過去の作業記録B", "", CASE_REQUIRED_BODY].join("\n"),
        labels: ["feature"],
        role: "case",
      },
    });
    const before = readIssueFile(issuesDir, 1);
    const list = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(list.ok).toBe(false);
    if (!list.ok) {
      expect(list.failureClass).toBe("operation-failed");
      expect(list.error).toContain("/agentdev/migrate");
    }
    const created = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "新規コメント" } });
    expect(created.ok).toBe(false);
    if (!created.ok) expect(created.failureClass).toBe("operation-failed");
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("role: case で c{NN} 形式コメントだけが追記済みの作業ログは Comment 操作が成功する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: {
        title: "C",
        body: ["## 背景", "", "本文", "", "## 作業ログ", "", CASE_REQUIRED_BODY].join("\n"),
        labels: ["feature"],
        role: "case",
      },
    });
    const created = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "現行形式のみ" } });
    expect(created.ok).toBe(true);
    if (created.ok) expect((created.payload as Record<string, unknown>).commentId).toBe("issue-0001-c01");
    const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const comments = (listed.payload as Record<string, unknown>).comments as Record<string, unknown>[];
      expect(comments.map((c) => c.commentId)).toEqual(["issue-0001-c01"]);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("存在しない対象への Comment 操作は operation-failed、commentId 形式違反は invalid-input", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "本文", labels: [], role: "tracking" },
    });
    const missingIssue = await run(issuesDir, { operation: "comment_list", args: { number: 9 } });
    expect(missingIssue.ok).toBe(false);
    if (!missingIssue.ok) expect(missingIssue.failureClass).toBe("operation-failed");
    const missingComment = await run(issuesDir, {
      operation: "comment_update",
      args: { commentId: "issue-0001-c99", body: "x" },
    });
    expect(missingComment.ok).toBe(false);
    if (!missingComment.ok) expect(missingComment.failureClass).toBe("operation-failed");
    const badFormat = await run(issuesDir, {
      operation: "comment_delete",
      args: { commentId: "999" },
    });
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) expect(badFormat.failureClass).toBe("invalid-input");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: 論理 PR 本文（3セクション直列化と PR タイトル行）", () => {
  function caseIssueBody(): string {
    return [
      "## 背景",
      "",
      "Case 本文",
      "",
      "## Design確定候補",
      "",
      "- 候補1",
      "",
      "## Findings / Capture候補",
      "",
      "### intake",
      "",
      "- なし",
      "",
      "### learning",
      "",
      "- なし",
      "",
    ].join("\n");
  }

  async function setupPrIssue(issuesDir: string): Promise<void> {
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "C", body: caseIssueBody(), labels: ["feature"], role: "case" },
    });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "旧タイトル", body: "マージ前確認本文", base: "main", head: "feature/x", number: 1 },
    });
  }

  test("pr_read は3セクションの定義順直列化を body として返す（TS-010 前提）", async () => {
    const issuesDir = makeIssuesDir();
    await setupPrIssue(issuesDir);
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.title).toBe("旧タイトル");
      expect(payload.isDraft).toBe(false);
      const body = String(payload.body);
      expect(body.indexOf("## マージ前確認")).toBeLessThan(body.indexOf("## Design確定候補"));
      expect(body.indexOf("## Design確定候補")).toBeLessThan(body.indexOf("## Findings / Capture候補"));
      expect(body).toContain("### PR title: 旧タイトル");
      expect(body).toContain("マージ前確認本文");
      expect(body).toContain("### intake");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("Local backend の pr_read は isDraft: false を固定で返す（GitHub Draft PR 相当状態を持たない）", async () => {
    const issuesDir = makeIssuesDir();
    await setupPrIssue(issuesDir);
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.isDraft).toBe(false);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("Local backend の pr_read は CI 検査結果を検査なし（一覧は空、集約は none）で返す", async () => {
    const issuesDir = makeIssuesDir();
    await setupPrIssue(issuesDir);
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.checks).toEqual([]);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("(a) title のみ / (b) body のみ / (c) 両方の pr_update が pr_read で round-trip 保持する（TS-010 Local 分）", async () => {
    const issuesDir = makeIssuesDir();
    await setupPrIssue(issuesDir);

    const before = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(before.ok).toBe(true);
    const beforeBody = String((before.ok ? before.payload as Record<string, unknown> : {}).body);

    const titleOnly = await run(issuesDir, {
      operation: "pr_update",
      args: { number: 1, title: "新タイトル" },
    });
    expect(titleOnly.ok).toBe(true);
    const afterTitle = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(afterTitle.ok).toBe(true);
    if (afterTitle.ok) {
      const payload = afterTitle.payload as Record<string, unknown>;
      expect(payload.title).toBe("新タイトル");
      expect(String(payload.body)).toBe(
        beforeBody.replace("### PR title: 旧タイトル", "### PR title: 新タイトル"),
      );
    }

    const expectedAfterBody = beforeBody
      .replace("### PR title: 旧タイトル", "### PR title: 新タイトル")
      .replace("マージ前確認本文", "更新後本文");
    const bodyOnly = await run(issuesDir, {
      operation: "pr_update",
      args: { number: 1, body: expectedAfterBody },
    });
    expect(bodyOnly.ok).toBe(true);
    const afterBody = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(afterBody.ok).toBe(true);
    if (afterBody.ok) {
      const payload = afterBody.payload as Record<string, unknown>;
      expect(payload.title).toBe("新タイトル");
      expect(String(payload.body)).toBe(expectedAfterBody);
    }

    const nextBody = String((afterBody.ok ? afterBody.payload as Record<string, unknown> : {}).body);
    const expectedAfterBoth = nextBody
      .replace("### PR title: 新タイトル", "### PR title: 最終タイトル")
      .replace("- 候補1", "- 候補1（確定）");
    const both = await run(issuesDir, {
      operation: "pr_update",
      args: { number: 1, title: "最終タイトル", body: expectedAfterBoth },
    });
    expect(both.ok).toBe(true);
    const afterBoth = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(afterBoth.ok).toBe(true);
    if (afterBoth.ok) {
      const payload = afterBoth.payload as Record<string, unknown>;
      expect(payload.title).toBe("最終タイトル");
      expect(String(payload.body)).toBe(expectedAfterBoth);
    }
    // PR タイトル行の置換は frontmatter の title（ローカルIssue側タイトル）を変更しない。
    expect(readIssueFile(issuesDir, 1)).toContain('title: "C"');
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("マージ前確認セクション不在時は pr_read / pr_update が operation-failed になる", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "C", body: caseIssueBody(), labels: ["feature"], role: "case" },
    });
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(false);
    if (!read.ok) expect(read.failureClass).toBe("operation-failed");
    const update = await run(issuesDir, { operation: "pr_update", args: { number: 1, title: "x" } });
    expect(update.ok).toBe(false);
    if (!update.ok) expect(update.failureClass).toBe("operation-failed");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("PR タイトルの正は最後の マージ前確認 セクション内のタイトル行に統一される", async () => {
    const issuesDir = makeIssuesDir();
    await setupPrIssue(issuesDir);
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "2回目タイトル", body: "2回目本文", base: "main", head: "feature/y", number: 1 },
    });
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.title).toBe("2回目タイトル");
      const body = String(payload.body);
      expect(body).toContain("2回目本文");
      expect(body).not.toContain("マージ前確認本文");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: クローズと再オープン", () => {
  test("tracking の close は両 reason で クローズ済み へ遷移する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "b", labels: [], role: "tracking" },
    });
    const completed = await run(issuesDir, {
      operation: "issue_close",
      args: { number: 1, reason: "completed" },
    });
    expect(completed.ok).toBe(true);
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toContain("status: closed");
    expect(raw).not.toContain('closed_at: ""');
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("case の close は reason で closed / cancelled を書き分ける", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-reasons-");
    try {
      const runner = createLocalRunner({ issuesDir, closeAcceptanceIo: fixture.io });
      await runner.run({ operation: "issue_create", args: { title: "A", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
      await runner.run({ operation: "issue_create", args: { title: "B", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
      await advanceCaseToReview(runner, 2);
      for (const number of [1, 2]) {
        writeCloseAcceptanceRecord(fixture, number, { issueNumber: number, targetRevision: localIssueUpdatedAt(issuesDir, number), generatedAt: "2026-11-05T00:00:00Z", accepted: true });
      }
      expect((await runner.run({ operation: "issue_close", args: { number: 1, reason: "not_planned" } })).ok).toBe(true);
      expect((await runner.run({ operation: "issue_close", args: { number: 2 } })).ok).toBe(true);
      expect(readIssueFile(issuesDir, 1)).toContain("status: cancelled");
      expect(readIssueFile(issuesDir, 2)).toContain("status: closed");
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
      fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
    }
  });

  test("issue_reopen は tracking の クローズ済み から再検討へ戻し、open 済みは冪等に成功し、case は拒否する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "b", labels: [], role: "tracking" },
    });
    await run(issuesDir, { operation: "issue_close", args: { number: 1 } });
    const reopened = await run(issuesDir, { operation: "issue_reopen", args: { number: 1 } });
    expect(reopened.ok).toBe(true);
    if (reopened.ok) {
      expect((reopened.payload as Record<string, unknown>).state).toBe("open");
    }
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toContain("status: in-discussion");
    expect(raw).toContain('closed_at: ""');

    await run(issuesDir, { operation: "issue_create", args: { title: "C", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    const caseReopen = await run(issuesDir, { operation: "issue_reopen", args: { number: 2 } });
    expect(caseReopen.ok).toBe(false);

    const notClosed = await run(issuesDir, { operation: "issue_reopen", args: { number: 1 } });
    expect(notClosed.ok).toBe(true);
    if (notClosed.ok) {
      const before = (notClosed.payload as Record<string, unknown>).before as Record<string, unknown>;
      expect(before.state).toBe("open");
      expect(before.role).toBe("tracking");
      expect(before.closeReason).toBeNull();
    }
    expect(readIssueFile(issuesDir, 1)).toContain("status: in-discussion");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: PR 系操作の role: case 限定", () => {
  test("PR 系操作は role: tracking への適用を拒否する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "T", body: "b", labels: [], role: "tracking" },
    });
    for (const request of [
      { operation: "pr_create", args: { title: "P", body: "b", base: "main", head: "f", number: 1 } },
      { operation: "pr_read", args: { number: 1 } },
      { operation: "pr_merge", args: { number: 1, method: "squash", commitHash: "0".repeat(40) } },
      { operation: "pr_changed_files", args: { number: 1 } },
      { operation: "pr_mergeable", args: { number: 1 } },
    ] as GhRunnerRequest[]) {
      const reply = await run(issuesDir, request);
      expect(reply.ok).toBe(false);
      if (!reply.ok) expect(reply.error).toContain("role: case");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("pr_create は対象識別を欠く要求を副作用発生前に invalid-input で拒否する（A-7・最新Case推測廃止）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "issue_create",
      args: { title: "Tracking", body: "b", labels: [], role: "tracking" },
    });
    const reply = await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x" },
    });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.failureClass).toBe("invalid-input");
      expect(reply.error).toContain("number");
    }
    // 副作用発生前の拒否: どのローカルIssueにもマージ前確認セクションが書込まれない。
    expect(readIssueFile(issuesDir, 1)).not.toContain("## マージ前確認");
    expect(readIssueFile(issuesDir, 2)).not.toContain("## マージ前確認");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("pr_create は対象識別（number）で対象を解決する（TS-001 誤対象シナリオ: 最新Caseではなく指定Caseを対象にする）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case A", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case B", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    // Case B（番号2）が最新の状態で、対象識別付きで Case A（番号1）への pr_create を実行する。
    const reply = await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect((reply.payload as Record<string, unknown>).number).toBe(1);
    }
    expect(readIssueFile(issuesDir, 1)).toContain("### PR title: PR");
    expect(readIssueFile(issuesDir, 2)).not.toContain("### PR title: PR");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("pr_merge は対象セクションの PR head 行から取り込み元ブランチを取得してマージ結果セクションへ記録する（commitHash VERIFY 含む）", async () => {
    const { root, issuesDir, commitHash } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    // 呼出元の申告では取り込み元ブランチを決めない（Design の記録方針）。入力は number・method・commitHash のみ。
    const merged = await run(issuesDir, {
      operation: "pr_merge",
      args: { number: 1, method: "squash", commitHash },
    });
    expect(merged.ok).toBe(true);
    if (merged.ok) {
      expect((merged.payload as Record<string, unknown>).merged).toBe(true);
    }
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toContain("## マージ結果");
    expect(raw).toContain("結果: PASS");
    expect(raw).toContain(`コミットハッシュ: ${commitHash}`);
    expect(raw).toContain("取り込み元ブランチ: feature/x");
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("pr_merge は PR head 行のないセクションへの実行を拒否し、ローカルIssueファイルを変更しない", async () => {
    const { root, issuesDir, commitHash } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    // PR タイトル行のみのマージ前確認セクションを手書きで用意する（pr_create 未実行相当）。
    const read = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    const raw = String((read.ok ? read.payload as Record<string, unknown> : {}).body);
    const withSection = `${raw.replace(/\n+$/, "")}\n\n## マージ前確認\n\n### PR title: 手書きセクション\n\n本文\n`;
    const updated = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: withSection } });
    expect(updated.ok).toBe(true);
    const before = readIssueFile(issuesDir, 1);
    const reply = await run(issuesDir, { operation: "pr_merge", args: { number: 1, commitHash } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.failureClass).toBe("operation-failed");
      expect(reply.error).toContain("PR head line");
    }
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("pr_merge は commitHash 欠落を invalid-input で拒否する", async () => {
    const { root, issuesDir } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    const reply = await run(issuesDir, { operation: "pr_merge", args: { number: 1, method: "squash" } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.failureClass).toBe("invalid-input");
      expect(reply.error).toContain("commitHash");
    }
    expect(readIssueFile(issuesDir, 1)).not.toContain("## マージ結果");
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("pr_merge は実在しないコミットハッシュを拒否し、ローカルIssueファイルを変更しない（fail-closed）", async () => {
    const { root, issuesDir } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    const before = readIssueFile(issuesDir, 1);
    const reply = await run(issuesDir, {
      operation: "pr_merge",
      args: { number: 1, commitHash: "0".repeat(40) },
    });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.failureClass).toBe("operation-failed");
      expect(reply.error).toContain("existing commit");
    }
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("pr_merge は結果 PASS が既に記録された Pull Request の再統合を拒否する（同一 Issue の他 PR のマージ結果は影響しない）", async () => {
    const { root, issuesDir, commitHash } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    const first = await run(issuesDir, { operation: "pr_merge", args: { number: 1, commitHash } });
    expect(first.ok).toBe(true);
    const before = readIssueFile(issuesDir, 1);
    const second = await run(issuesDir, { operation: "pr_merge", args: { number: 1, commitHash } });
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.failureClass).toBe("operation-failed");
      expect(second.error).toContain("already has a PASS merge result");
    }
    expect(readIssueFile(issuesDir, 1)).toBe(before);
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("失敗時の取り込み結果は issue_update 全文反映で記録できる（status は実行継続のまま維持）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    const current = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    const raw = (current.ok ? current.payload as Record<string, unknown> : {}).body as string;
    const withFail = `${raw.replace(/\n+$/, "")}\n\n## マージ結果\n\n- 操作: ローカル取り込み\n- 実行日時: 2026-08-25T00:00:00Z\n- 結果: FAIL\n`;
    const updated = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: withFail } });
    expect(updated.ok).toBe(true);
    const after = readIssueFile(issuesDir, 1);
    expect(after).toContain("status: open");
    expect(after).toContain("結果: FAIL");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: Pull Request 単位のマージ結果と状態・pr_close・pr_list", () => {
  const SCHEMA = loadLocalCaseSchema(path.join(import.meta.dir, "..", "case-schema", "rules"));

  function caseBody(): string {
    return [
      "## Design確定候補",
      "",
      "- なし",
      "",
      "## Findings / Capture候補",
      "",
      "### intake",
      "",
      "- なし",
      "",
      "### learning",
      "",
      "- なし",
    ].join("\n");
  }

  test("pr_create は PR 状態行 open を記録し、その様式は case-schema の機械可読定義に一致し論理 PR 本文から除外される", async () => {
    // PR 状態行の様式は case-schema headings.yaml pr_state_line の機械可読定義が所有する。
    expect(SCHEMA.prStateLine.prefix).toBe("### PR state: ");
    expect(SCHEMA.prStateLine.values).toEqual(["open", "closed"]);
    expect(SCHEMA.prStateLine.createValue).toBe("open");
    expect(SCHEMA.prStateLine.closedValue).toBe("closed");

    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "マージ前確認本文", base: "main", head: "feature/x", number: 1 },
    });
    // pr_create は open を記録する。
    const raw = readIssueFile(issuesDir, 1);
    expect(raw).toContain(`${SCHEMA.prStateLine.prefix}open`);
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.state).toBe("open");
      // PR 状態行は論理 PR 本文に含まれない（PR base / PR head 行と同じ物理メタ行）。
      const body = String(payload.body);
      expect(body).not.toContain("### PR state:");
      expect(body).not.toContain("### PR base:");
      expect(body).not.toContain("### PR head:");
    }
    // PR 状態行のないセクションは open とみなされる。
    const issuesDir2 = makeIssuesDir();
    await run(issuesDir2, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    const rd = await run(issuesDir2, { operation: "issue_read", args: { number: 1 } });
    const raw2 = String((rd.ok ? rd.payload as Record<string, unknown> : {}).body);
    const withSection = `${raw2.replace(/\n+$/, "")}\n\n## マージ前確認\n\n### PR title: 手書きPR\n\n本文\n`;
    const upd = await run(issuesDir2, { operation: "issue_update", args: { number: 1, body: withSection } });
    expect(upd.ok).toBe(true);
    const readNoState = await run(issuesDir2, { operation: "pr_read", args: { number: 1 } });
    expect(readNoState.ok).toBe(true);
    if (readNoState.ok) {
      expect((readNoState.payload as Record<string, unknown>).state).toBe("open");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(issuesDir2, { recursive: true, force: true });
  });

  test("設計PRと実装PRの 2 セクションでマージ結果は PR 単位に紐づき、state・mergeable・pr_close・pr_list が判定される", async () => {
    const { root, issuesDir, commitHash } = makeGitIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "設計PR", body: "設計確認本文", base: "main", head: "feature/design", number: 1 },
    });

    // (1) 1 つ目の Pull Request の pr_merge。
    // Local 版の case-ready が pr_merge に渡す入力と同一形（number・method・commitHash のみ）で、
    // 対象セクションの PR head 行から取り込み元ブランチが取得できることを確認する。
    const merge1 = await run(issuesDir, { operation: "pr_merge", args: { number: 1, method: "merge", commitHash } });
    expect(merge1.ok).toBe(true);
    const raw1 = readIssueFile(issuesDir, 1);
    expect(raw1).toContain("取り込み元ブランチ: feature/design");

    // (4) 1 つ目を対象とする pr_read と pr_mergeable と再統合。
    // pr_read / pr_mergeable の対象解決は Design どおり最後のマージ前確認セクションであり、
    // 公開入力契約にはセクション選択の引数が存在しないため、1 つ目を対象とする観測は
    // セクションが 1 つだけのこの時点で行う（合格条件・反例条件の観測はすべて保持する）。
    const read1 = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read1.ok).toBe(true);
    if (read1.ok) {
      const p = read1.payload as Record<string, unknown>;
      expect(p.state).toBe("merged");
      expect(p.mergeable).toBe("UNKNOWN");
    }
    const mergeable1 = await run(issuesDir, { operation: "pr_mergeable", args: { number: 1 } });
    expect(mergeable1.ok).toBe(true);
    if (mergeable1.ok) {
      expect((mergeable1.payload as Record<string, unknown>).mergeable).toBe("UNKNOWN");
    }
    const remMerge = await run(issuesDir, { operation: "pr_merge", args: { number: 1, commitHash } });
    expect(remMerge.ok).toBe(false);
    if (!remMerge.ok) expect(remMerge.error).toContain("already has a PASS merge result");

    // (2) 2 つ目の Pull Request の pr_create（成功確認が成功する。PR 状態行 open を記録）。
    const create2 = await run(issuesDir, {
      operation: "pr_create",
      args: { title: "実装PR", body: "実装確認本文", base: "main", head: "feature/impl", number: 1 },
    });
    expect(create2.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("### PR state: open");

    // (3) 2 つ目を対象とする pr_read と pr_mergeable。1 つ目のマージ結果は影響しない。
    const read2 = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read2.ok).toBe(true);
    if (read2.ok) {
      const p = read2.payload as Record<string, unknown>;
      expect(p.state).toBe("open");
      expect(p.mergeable).toBe("MERGEABLE");
    }
    const mergeable2 = await run(issuesDir, { operation: "pr_mergeable", args: { number: 1 } });
    expect(mergeable2.ok).toBe(true);
    if (mergeable2.ok) {
      expect((mergeable2.payload as Record<string, unknown>).mergeable).toBe("MERGEABLE");
    }

    // (5) 2 つ目の Pull Request の pr_merge、続けて 2 つ目を対象とする pr_mergeable と pr_close。
    const git2 = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "--allow-empty", "-m", "second"], { cwd: root, encoding: "utf8" });
    expect(git2.status).toBe(0);
    const commitHash2 = spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).stdout?.trim() ?? "";
    expect(commitHash2.length).toBe(40);
    const merge2 = await run(issuesDir, { operation: "pr_merge", args: { number: 1, method: "squash", commitHash: commitHash2 } });
    expect(merge2.ok).toBe(true);
    const rawAfterMerge2 = readIssueFile(issuesDir, 1);
    expect(rawAfterMerge2).toContain("取り込み元ブランチ: feature/impl");
    const mergeableAfter = await run(issuesDir, { operation: "pr_mergeable", args: { number: 1 } });
    expect(mergeableAfter.ok).toBe(true);
    if (mergeableAfter.ok) {
      expect((mergeableAfter.payload as Record<string, unknown>).mergeable).toBe("UNKNOWN");
    }
    const closeMerged = await run(issuesDir, { operation: "pr_close", args: { number: 1 } });
    expect(closeMerged.ok).toBe(false);
    if (!closeMerged.ok) {
      expect(closeMerged.failureClass).toBe("operation-failed");
      expect(closeMerged.error).toContain("merged pull request");
    }

    // (6) pr_list は Issue ごとに 1 件を返す（最後のセクション = 2 つ目は merged）。
    const listed = await run(issuesDir, { operation: "pr_list", args: {} });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const prs = (listed.payload as { pullRequests: { number: number; state: string; head?: string; base?: string; isDraft?: boolean }[] }).pullRequests;
      expect(prs).toHaveLength(1);
      expect(prs[0]?.number).toBe(1);
      expect(prs[0]?.state).toBe("merged");
      expect(prs[0]?.head).toBe("feature/impl");
      expect(prs[0]?.base).toBe("main");
      expect(prs[0]?.isDraft).toBe(false);
    }
    // closed 絞り込みは merged を含む。
    const closedOnly = await run(issuesDir, { operation: "pr_list", args: { state: "closed" } });
    expect(closedOnly.ok).toBe(true);
    if (closedOnly.ok) {
      const prs = (closedOnly.payload as { pullRequests: { number: number }[] }).pullRequests;
      expect(prs.map((p) => p.number)).toEqual([1]);
    }
    fs.rmSync(root, { recursive: true, force: true });
  });

  test("PR 状態行と PR base・head 行のないセクションは status 非依存で open/MERGEABLE と判定され、pr_close は PR 状態行を追加する", async () => {
    for (const status of ["open", "ready"] as const) {
      const issuesDir = makeIssuesDir();
      await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
      const rd = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
      const raw = String((rd.ok ? rd.payload as Record<string, unknown> : {}).body);
      const withSection = `${raw.replace(`status: open`, `status: ${status}`).replace(/\n+$/, "")}\n\n## マージ前確認\n\n### PR title: 手書きPR\n\n本文\n`;
      const upd = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: withSection } });
      expect(upd.ok).toBe(true);
      expect(readIssueFile(issuesDir, 1)).toContain(`status: ${status}`);
      expect(readIssueFile(issuesDir, 1)).not.toContain("### PR state:");

      // (7) pr_read と pr_mergeable。Issue の status は state・mergeable の判定条件に含まれない。
      const prRead = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
      expect(prRead.ok).toBe(true);
      if (prRead.ok) {
        const p = prRead.payload as Record<string, unknown>;
        expect(p.state).toBe("open");
        expect(p.mergeable).toBe("MERGEABLE");
      }
      const prMergeable = await run(issuesDir, { operation: "pr_mergeable", args: { number: 1 } });
      expect(prMergeable.ok).toBe(true);
      if (prMergeable.ok) {
        expect((prMergeable.payload as Record<string, unknown>).mergeable).toBe("MERGEABLE");
      }

      // (8) pr_close は PR 状態行のないセクションへ closed の PR 状態行を追加する。
      const prClose = await run(issuesDir, { operation: "pr_close", args: { number: 1 } });
      expect(prClose.ok).toBe(true);
      const rawAfter = readIssueFile(issuesDir, 1);
      expect(rawAfter).toContain("### PR state: closed");
      expect(rawAfter).toContain(`status: ${status}`);

      // (9) pr_read の state は closed。
      const prReadAfter = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
      expect(prReadAfter.ok).toBe(true);
      if (prReadAfter.ok) {
        expect((prReadAfter.payload as Record<string, unknown>).state).toBe("closed");
      }
      // マージ前確認セクションのない pr_close と pr_mergeable は operation-failed。
      const issuesDir2 = makeIssuesDir();
      await run(issuesDir2, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
      for (const request of [
        { operation: "pr_close", args: { number: 1 } },
        { operation: "pr_mergeable", args: { number: 1 } },
      ] as GhRunnerRequest[]) {
        const reply = await run(issuesDir2, request);
        expect(reply.ok).toBe(false);
        if (!reply.ok) expect(reply.failureClass).toBe("operation-failed");
      }
      fs.rmSync(issuesDir, { recursive: true, force: true });
      fs.rmSync(issuesDir2, { recursive: true, force: true });
    }
  });

  test("pr_list はマージ前確認セクションを持つ Issue ごとに 1 件を返し、state・labels・search で絞り込む", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case A", body: caseBody(), labels: ["feature"], role: "case" } });
    await run(issuesDir, { operation: "pr_create", args: { title: "PR A", body: "本文A", base: "main", head: "feature/a", number: 1 } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case B", body: caseBody(), labels: ["docs"], role: "case" } });
    await run(issuesDir, { operation: "pr_create", args: { title: "PR B", body: "本文B", base: "develop", head: "feature/b", number: 2 } });
    await run(issuesDir, { operation: "pr_close", args: { number: 2 } });
    // マージ前確認セクションを持たない role: case と role: tracking は一覧の対象外。
    await run(issuesDir, { operation: "issue_create", args: { title: "Case C", body: caseBody(), labels: [], role: "case" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Track", body: "本文", labels: [], role: "tracking" } });

    const listed = await run(issuesDir, { operation: "pr_list", args: {} });
    expect(listed.ok).toBe(true);
    if (listed.ok) {
      const prs = (listed.payload as { pullRequests: { number: number; state: string; head?: string; base?: string; isDraft?: boolean; labels: string[]; title: string }[] }).pullRequests;
      expect(prs).toHaveLength(2);
      expect(prs.find((p) => p.number === 1)?.state).toBe("open");
      expect(prs.find((p) => p.number === 1)?.head).toBe("feature/a");
      expect(prs.find((p) => p.number === 1)?.base).toBe("main");
      expect(prs.find((p) => p.number === 1)?.isDraft).toBe(false);
      expect(prs.find((p) => p.number === 1)?.labels).toEqual(["feature"]);
      expect(prs.find((p) => p.number === 2)?.state).toBe("closed");
      expect(prs.find((p) => p.number === 2)?.base).toBe("develop");
    }
    const openOnly = await run(issuesDir, { operation: "pr_list", args: { state: "open" } });
    expect(openOnly.ok).toBe(true);
    if (openOnly.ok) {
      const prs = (openOnly.payload as { pullRequests: { number: number }[] }).pullRequests;
      expect(prs.map((p) => p.number)).toEqual([1]);
    }
    const closedOnly = await run(issuesDir, { operation: "pr_list", args: { state: "closed" } });
    expect(closedOnly.ok).toBe(true);
    if (closedOnly.ok) {
      const prs = (closedOnly.payload as { pullRequests: { number: number }[] }).pullRequests;
      expect(prs.map((p) => p.number)).toEqual([2]);
    }
    const labelFiltered = await run(issuesDir, { operation: "pr_list", args: { labels: ["docs"] } });
    expect(labelFiltered.ok).toBe(true);
    if (labelFiltered.ok) {
      const prs = (labelFiltered.payload as { pullRequests: { number: number }[] }).pullRequests;
      expect(prs.map((p) => p.number)).toEqual([2]);
    }
    const searchFiltered = await run(issuesDir, { operation: "pr_list", args: { search: "PR A" } });
    expect(searchFiltered.ok).toBe(true);
    if (searchFiltered.ok) {
      const prs = (searchFiltered.payload as { pullRequests: { number: number; title: string }[] }).pullRequests;
      expect(prs.map((p) => p.number)).toEqual([1]);
      expect(prs[0]?.title).toBe("PR A");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("取り込み元ブランチを記録しないマージ結果はどの Pull Request にも紐づかない", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    // 取り込み元ブランチ行のない既存のマージ結果を手書きで用意する（補填しない）。
    const rd = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    const raw = String((rd.ok ? rd.payload as Record<string, unknown> : {}).body);
    const withOrphan = `${raw.replace(/\n+$/, "")}\n\n## マージ結果\n\n- 操作: ローカル取り込み\n- コミットハッシュ: abc\n- 実行日時: 2026-08-25T00:00:00Z\n- 結果: PASS\n`;
    const upd = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: withOrphan } });
    expect(upd.ok).toBe(true);
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const p = read.payload as Record<string, unknown>;
      // 対象 PR に紐づく PASS マージ結果がないため state は open、mergeable は MERGEABLE。
      expect(p.state).toBe("open");
      expect(p.mergeable).toBe("MERGEABLE");
      expect(p.mergeCommit).toBeUndefined();
    }
    const prMergeable = await run(issuesDir, { operation: "pr_mergeable", args: { number: 1 } });
    expect(prMergeable.ok).toBe(true);
    if (prMergeable.ok) {
      expect((prMergeable.payload as Record<string, unknown>).mergeable).toBe("MERGEABLE");
    }
    // 紐づかないマージ結果は再統合の拒否にも用いないため、pr_merge は成功する。
    const { root: gitRoot, issuesDir: gitIssuesDir, commitHash } = makeGitIssuesDir();
    await run(gitIssuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    await run(gitIssuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "本文", base: "main", head: "feature/x", number: 1 },
    });
    const rd2 = await run(gitIssuesDir, { operation: "issue_read", args: { number: 1 } });
    const raw2 = String((rd2.ok ? rd2.payload as Record<string, unknown> : {}).body);
    const withOrphan2 = `${raw2.replace(/\n+$/, "")}\n\n## マージ結果\n\n- 操作: ローカル取り込み\n- コミットハッシュ: abc\n- 実行日時: 2026-08-25T00:00:00Z\n- 結果: PASS\n`;
    await run(gitIssuesDir, { operation: "issue_update", args: { number: 1, body: withOrphan2 } });
    const remerge = await run(gitIssuesDir, { operation: "pr_merge", args: { number: 1, commitHash } });
    expect(remerge.ok).toBe(true);
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(gitRoot, { recursive: true, force: true });
  });
});

describe("LocalRunner: body_file 受理・文字列本文の create 3 操作受理と更新系拒否・6 操作の sha256 成功確認（TS-002・TS-005・TS-006 Local 分）", () => {
  function stringBodyRequest(operation: string, number: number, commentId: string): Record<string, unknown> {
    if (operation === "issue_create") {
      return { operation, title: "T", body: "文字列本文", labels: [], role: "tracking" };
    }
    if (operation === "issue_update") {
      return { operation, number, body: "文字列本文" };
    }
    if (operation === "pr_create") {
      return { operation, title: "P", body: "文字列本文", base: "main", head: "feature/x", number };
    }
    if (operation === "pr_update") {
      return { operation, number, body: "文字列本文" };
    }
    if (operation === "comment_create") {
      return { operation, number, body: "文字列本文" };
    }
    return { operation, commentId, body: "文字列本文" };
  }

  // Local 版は Release 操作（release_create を含む）に非対応のため、文字列本文を
  // 受理する create 操作は 3 操作（issue_create、pr_create、comment_create）。
  const CREATE_OPERATIONS = ["issue_create", "pr_create", "comment_create"] as const;

  const UPDATE_OPERATIONS = ["issue_update", "pr_update", "comment_update"] as const;

  test("create 3 操作は Local 版 runner を経由する接続経路で文字列本文を含む要求が受理され、更新系 3 操作は文字列の本文を含む要求が副作用の発生前に拒否される", async () => {
    const issuesDir = makeIssuesDir();
    const mainRoot = fs.mkdtempSync(path.join(import.meta.dir, "tmp-local-body-main-"));
    bodyDirs.push(mainRoot);
    await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "tracking本文", labels: [], role: "tracking" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });

    const bodyFile = makeBodyFile("本文（body_file から読み取り済みの本文）");
    const env = makeEnv(issuesDir);
    const cwd = path.dirname(bodyFile);
    // 文字列本文の一時ファイルはメイン repo root 配下の .agentdev/tmp/ へ書き込まれる
    // （テストは closeAcceptanceIo でメイン repo root を一時ディレクトリへ差し替える）。
    const stringBodyDeps = {
      cwd,
      closeAcceptanceIo: {
        exists: () => false,
        readTextFile: () => "",
        gitCommonDir: (_cwd: string) => path.join(mainRoot, ".git"),
      },
    };
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");

    // 1. issue_create（body_file 受理）
    const r1 = await runAgentdevGhOperation(env, { operation: "issue_create", title: "新規", body_file: bodyFile, labels: [], role: "tracking" }, { cwd });
    expect(r1.ok).toBe(true);
    // 2. issue_update（body_file 受理。Issue 全文を送る）
    const rd1 = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    expect(rd1.ok).toBe(true);
    const full1 = String((rd1.ok ? rd1.payload as Record<string, unknown> : {}).body);
    const fullFile = makeBodyFile(full1);
    const r2 = await runAgentdevGhOperation(env, { operation: "issue_update", number: 1, body_file: fullFile }, { cwd: path.dirname(fullFile) });
    expect(r2.ok).toBe(true);
    // 3. pr_create（body_file 受理）
    const r3 = await runAgentdevGhOperation(env, { operation: "pr_create", title: "PR", body_file: bodyFile, base: "main", head: "feature/x", number: 2 }, { cwd });
    expect(r3.ok).toBe(true);
    // 4. pr_update（body_file 受理。論理 PR 本文は pr_read の round-trip 値〔PR タイトル行を含む〕）
    const readBefore = await run(issuesDir, { operation: "pr_read", args: { number: 2 } });
    expect(readBefore.ok).toBe(true);
    const logical = String((readBefore.ok ? readBefore.payload as Record<string, unknown> : {}).body);
    const logicalFile = makeBodyFile(logical);
    const r4 = await runAgentdevGhOperation(env, { operation: "pr_update", number: 2, body_file: logicalFile }, { cwd: path.dirname(logicalFile) });
    expect(r4.ok).toBe(true);
    // 5. comment_create（body_file 受理）
    const r5 = await runAgentdevGhOperation(env, { operation: "comment_create", number: 2, body_file: bodyFile }, { cwd });
    expect(r5.ok).toBe(true);
    const commentId = String((r5.ok ? r5.success as unknown as Record<string, unknown> : {}).commentId);
    // 6. comment_update（body_file 受理）
    const r6 = await runAgentdevGhOperation(env, { operation: "comment_update", commentId, body_file: bodyFile }, { cwd });
    expect(r6.ok).toBe(true);

    // create 3 操作は文字列本文を受理する（VERIFY の読み戻し照合を含めて成功）。
    // 一時ファイルはメイン repo root 配下の .agentdev/tmp/ へ書き込まれ、終了後に残らない。
    for (const op of CREATE_OPERATIONS) {
      const accepted = await runAgentdevGhOperation(env, stringBodyRequest(op, 2, commentId), stringBodyDeps);
      expect(accepted.ok, `operation=${op}`).toBe(true);
    }
    expect(fs.existsSync(tmpArea) ? fs.readdirSync(tmpArea) : []).toEqual([]);

    // 更新系 3 操作（issue_update、pr_update、comment_update）の文字列本文は公開入力契約に
    // 存在せず、副作用の発生前に invalid-input で拒否される。
    for (const op of UPDATE_OPERATIONS) {
      const result = await runAgentdevGhOperation(env, stringBodyRequest(op, 2, commentId), { cwd });
      expect(result.ok, `operation=${op}`).toBe(false);
      if (!result.ok) {
        expect(result.failure.kind).toBe("invalid-input");
        expect(result.failure.detail).toContain("body");
      }
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  const FOUR_COMBINATIONS = [
    { id: "lf-noeol", body: "本文1行目\n\n本文2行目" },
    { id: "lf-eol", body: "本文1行目\n\n本文2行目\n" },
    { id: "crlf-noeol", body: "本文1行目\r\n\r\n本文2行目" },
    { id: "crlf-eol", body: "本文1行目\r\n\r\n本文2行目\r\n" },
  ];

  test("6 操作のそれぞれで LF・CRLF・末尾改行あり・なしの全組合せの本文ファイルで成功し、正規化後の sha256 が一致する", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "tracking本文", labels: [], role: "tracking" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });

    let trackingNumber = 2;
    for (const combo of FOUR_COMBINATIONS) {
      const env = makeEnv(issuesDir);
      const bodyFile = makeBodyFile(combo.body);
      const cwd = path.dirname(bodyFile);

      // 1. issue_create
      const r1 = await runAgentdevGhOperation(env, { operation: "issue_create", title: `T-${combo.id}`, body_file: bodyFile, labels: [], role: "tracking" }, { cwd });
      expect(r1.ok).toBe(true);

      // 2. issue_update（Issue 全文を同組合せの改行形で送る）
      const rd = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
      expect(rd.ok).toBe(true);
      const full = String((rd.ok ? rd.payload as Record<string, unknown> : {}).body);
      const eol = combo.body.includes("\r\n") ? "\r\n" : "\n";
      const normalizedFull = full.replace(/\r\n/g, "\n");
      const fullToSend = (combo.body.endsWith("\n") ? normalizedFull : normalizedFull.replace(/\n+$/, "")).replace(/\n/g, eol);
      const fullFile = makeBodyFile(fullToSend);
      const r2 = await runAgentdevGhOperation(env, { operation: "issue_update", number: 1, body_file: fullFile }, { cwd: path.dirname(fullFile) });
      expect(r2.ok).toBe(true);

      // 3. pr_create
      const r3 = await runAgentdevGhOperation(env, { operation: "pr_create", title: `P-${combo.id}`, body_file: bodyFile, base: "main", head: `feature/${combo.id}`, number: 2 }, { cwd });
      expect(r3.ok).toBe(true);

      // 4. pr_update（論理 PR 本文は pr_read の round-trip 値を同組合せの改行形で送る）
      const readPrBefore = await run(issuesDir, { operation: "pr_read", args: { number: 2 } });
      expect(readPrBefore.ok).toBe(true);
      const logicalLf = String((readPrBefore.ok ? readPrBefore.payload as Record<string, unknown> : {}).body);
      const logical = logicalLf.replace(/\n/g, eol);
      const logicalFile = makeBodyFile(logical);
      const r4 = await runAgentdevGhOperation(env, { operation: "pr_update", number: 2, body_file: logicalFile }, { cwd: path.dirname(logicalFile) });
      expect(r4.ok).toBe(true);

      // 5. comment_create
      const r5 = await runAgentdevGhOperation(env, { operation: "comment_create", number: 2, body_file: bodyFile }, { cwd });
      expect(r5.ok).toBe(true);

      // 6. comment_update（comment_create で作成した最新コメントを同組合せの本文で更新）
      const commentList = await run(issuesDir, { operation: "comment_list", args: { number: 2 } });
      expect(commentList.ok).toBe(true);
      const comments = (commentList.ok ? commentList.payload as unknown as { comments: { commentId: string }[] } : { comments: [] }).comments;
      const lastCommentId = comments[comments.length - 1]?.commentId;
      expect(lastCommentId).toBeTruthy();
      const r6 = await runAgentdevGhOperation(env, { operation: "comment_update", commentId: lastCommentId as string, body_file: bodyFile }, { cwd });
      expect(r6.ok).toBe(true);

      trackingNumber += 1;
      expect((r1.ok ? r1.success as unknown as Record<string, unknown> : {}).number).toBe(trackingNumber);
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  }, 30000);

  test("読み戻し本文が送信本文と異なる場合（同一長の 1 文字置換・空行の欠落）は成功が返らない", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "tracking本文", labels: [], role: "tracking" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    const runner = createLocalRunner({ issuesDir });
    const SENT = "本文1行目\n\n本文2行目";

    // issue_create: 対象 Issue を作成後、本文を改変して verify が false になる。
    const createRun = await run(issuesDir, { operation: "issue_create", args: { title: "改変対象", body: SENT, labels: [], role: "tracking" } });
    expect(createRun.ok).toBe(true);
    const issueCreateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "issue_create");
    expect(issueCreateSpec).toBeDefined();
    const createRequest = { operation: "issue_create", title: "改変対象", body_file: "b.md", body: SENT, labels: [], role: "tracking" } as const;
    const createSuccess = { operation: "issue_create", number: issueNumber(3), url: "/x/issue-0003.md" } as const;
    const createPayload = createRun.ok ? createRun.payload : null;
    // 改変なし: 成功。
    expect(await issueCreateSpec!.verify(runner, createRequest, createSuccess, createPayload)).toBe(true);
    // 同一長の 1 文字置換: 不一致。
    const tampered1 = readIssueFile(issuesDir, 3).replace("本文2行目", "本文2目行");
    fs.writeFileSync(path.join(issuesDir, "issue-0003.md"), tampered1, "utf8");
    expect(await issueCreateSpec!.verify(runner, createRequest, createSuccess, createPayload)).toBe(false);
    // 空行の欠落: 不一致。
    const tampered2 = tampered1.replace("本文1行目\n\n本文2行目", "本文1行目\n本文2行目");
    fs.writeFileSync(path.join(issuesDir, "issue-0003.md"), tampered2, "utf8");
    expect(await issueCreateSpec!.verify(runner, createRequest, createSuccess, createPayload)).toBe(false);

    // issue_update: 全文更新後、本文を改変して verify が false になる。
    const rd = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
    const full = String((rd.ok ? rd.payload as Record<string, unknown> : {}).body);
    const updateRun = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: full } });
    expect(updateRun.ok).toBe(true);
    const updatePayload = updateRun.ok ? updateRun.payload : null;
    const issueUpdateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "issue_update");
    expect(issueUpdateSpec).toBeDefined();
    const updateRequest = { operation: "issue_update", number: issueNumber(1), body_file: "b.md", body: full } as const;
    const updateSuccess = { operation: "issue_update", number: issueNumber(1), url: "/x/issue-0001.md" } as const;
    expect(await issueUpdateSpec!.verify(runner, updateRequest, updateSuccess, updatePayload)).toBe(true);
    const tampered3 = readIssueFile(issuesDir, 1).replace("tracking本文", "tracking別文");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), tampered3, "utf8");
    expect(await issueUpdateSpec!.verify(runner, updateRequest, updateSuccess, updatePayload)).toBe(false);

    // pr_create: 作成後、マージ前確認本文を改変して verify が false になる。
    // （本文はコメント系と衝突しない専用の文字列。改変対象の 1 文字はマージ前確認
    // セクション内でのみ出現する。）
    const PR_SENT = "PR送信本文1行目\n\nPR送信本文2行目";
    const prCreateRun = await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: PR_SENT, base: "main", head: "feature/x", number: 2 },
    });
    expect(prCreateRun.ok).toBe(true);
    const prCreateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "pr_create");
    expect(prCreateSpec).toBeDefined();
    const prCreateRequest = { operation: "pr_create", title: "PR", body_file: "b.md", body: PR_SENT, base: "main", head: "feature/x", number: prNumber(2) } as const;
    const prCreateSuccess = { operation: "pr_create", number: prNumber(2), url: "/x/issue-0002.md" } as const;
    const prCreatePayload = prCreateRun.ok ? prCreateRun.payload : null;
    expect(await prCreateSpec!.verify(runner, prCreateRequest, prCreateSuccess, prCreatePayload)).toBe(true);
    const tampered4 = readIssueFile(issuesDir, 2).replace("PR送信本文2行目", "PR送信本文2目行");
    expect(tampered4).not.toBe(readIssueFile(issuesDir, 2));
    fs.writeFileSync(path.join(issuesDir, "issue-0002.md"), tampered4, "utf8");
    expect(await prCreateSpec!.verify(runner, prCreateRequest, prCreateSuccess, prCreatePayload)).toBe(false);

    // pr_update: 論理 PR 本文（pr_read の round-trip 値）更新後、本文を改変して verify が false になる。
    const prReadBack = await run(issuesDir, { operation: "pr_read", args: { number: 2 } });
    expect(prReadBack.ok).toBe(true);
    const logical = String((prReadBack.ok ? prReadBack.payload as Record<string, unknown> : {}).body);
    const updatePrRun = await run(issuesDir, { operation: "pr_update", args: { number: 2, body: logical } });
    expect(updatePrRun.ok).toBe(true);
    const prUpdateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "pr_update");
    expect(prUpdateSpec).toBeDefined();
    const prUpdateRequest = { operation: "pr_update", number: prNumber(2), body_file: "b.md", body: logical } as const;
    const prUpdateSuccess = { operation: "pr_update", number: prNumber(2), url: "/x/issue-0002.md" } as const;
    const prUpdatePayload = updatePrRun.ok ? updatePrRun.payload : null;
    expect(await prUpdateSpec!.verify(runner, prUpdateRequest, prUpdateSuccess, prUpdatePayload)).toBe(true);
    const tampered5 = readIssueFile(issuesDir, 2).replace("PR送信本文1行目", "PR送信本文1目行");
    expect(tampered5).not.toBe(readIssueFile(issuesDir, 2));
    fs.writeFileSync(path.join(issuesDir, "issue-0002.md"), tampered5, "utf8");
    expect(await prUpdateSpec!.verify(runner, prUpdateRequest, prUpdateSuccess, prUpdatePayload)).toBe(false);

    // comment_create: 作成後、コメント本文を改変して verify が false になる。
    const commentCreateRun = await run(issuesDir, { operation: "comment_create", args: { number: 2, body: SENT } });
    expect(commentCreateRun.ok).toBe(true);
    const commentCreateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "comment_create");
    expect(commentCreateSpec).toBeDefined();
    const commentCreateRequest = { operation: "comment_create", number: issueNumber(2), body_file: "b.md", body: SENT } as const;
    const commentCreateSuccess = { operation: "comment_create", commentId: "issue-0002-c01", url: "/x/issue-0002.md" } as const;
    const commentCreatePayload = commentCreateRun.ok ? commentCreateRun.payload : null;
    expect(await commentCreateSpec!.verify(runner, commentCreateRequest, commentCreateSuccess, commentCreatePayload)).toBe(true);
    const tampered6 = readIssueFile(issuesDir, 2).replace("本文2行目", "本文2目行");
    fs.writeFileSync(path.join(issuesDir, "issue-0002.md"), tampered6, "utf8");
    expect(await commentCreateSpec!.verify(runner, commentCreateRequest, commentCreateSuccess, commentCreatePayload)).toBe(false);

    // comment_update: 更新後、コメント本文を改変して verify が false になる。
    const commentUpdateRun = await run(issuesDir, { operation: "comment_update", args: { commentId: "issue-0002-c01", body: SENT } });
    expect(commentUpdateRun.ok).toBe(true);
    const commentUpdateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "comment_update");
    expect(commentUpdateSpec).toBeDefined();
    const commentUpdateRequest = { operation: "comment_update", commentId: "issue-0002-c01", body_file: "b.md", body: SENT } as const;
    const commentUpdateSuccess = { operation: "comment_update", commentId: "issue-0002-c01", url: "/x/issue-0002.md" } as const;
    expect(await commentUpdateSpec!.verify(runner, commentUpdateRequest, commentUpdateSuccess, commentUpdateRun.ok ? commentUpdateRun.payload : null)).toBe(true);
    const tampered7 = readIssueFile(issuesDir, 2).replace("本文2行目", "本文2目行");
    fs.writeFileSync(path.join(issuesDir, "issue-0002.md"), tampered7, "utf8");
    expect(await commentUpdateSpec!.verify(runner, commentUpdateRequest, commentUpdateSuccess, commentUpdateRun.ok ? commentUpdateRun.payload : null)).toBe(false);

    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: engine 経由の VERIFY（追跡Issueライフサイクル）", () => {
  test("起票→クローズ→再オープンが読み戻し検証を通る", async () => {
    const issuesDir = makeIssuesDir();
    const env = makeEnv(issuesDir);

    const bodyFile = makeBodyFile("## 背景\n\n本文");
    const created = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "様子見の論点",
      body_file: bodyFile,
      labels: [],
      role: "tracking",
    }, { cwd: path.dirname(bodyFile) });
    expect(created.ok).toBe(true);

    const closed = await runAgentdevGhOperation(env, {
      operation: "issue_close",
      number: 1,
      reason: "completed",
    });
    expect(closed.ok).toBe(true);

    const readClosed = await runAgentdevGhOperation(env, {
      operation: "issue_read",
      number: 1,
    });
    expect(readClosed.ok).toBe(true);
    if (readClosed.ok && readClosed.success.operation === "issue_read") {
      const s = readClosed.success;
      expect(s.state).toBe("closed");
      expect(s.closeReason).toBeNull();
    }

    const reopened = await runAgentdevGhOperation(env, {
      operation: "issue_reopen",
      number: 1,
    });
    expect(reopened.ok).toBe(true);

    const readReopened = await runAgentdevGhOperation(env, {
      operation: "issue_read",
      number: 1,
    });
    expect(readReopened.ok).toBe(true);
    if (readReopened.ok && readReopened.success.operation === "issue_read") {
      const s = readReopened.success;
      expect(s.state).toBe("open");
      expect(s.closeReason).toBeNull();
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: GitHub 版共通契約 parity（TS-015）", () => {
  test("対象操作の入力・出力構造、状態遷移、成功意味が共通契約を満たす", async () => {
    const issuesDir = makeIssuesDir();
    const env = makeEnv(issuesDir);
    const issueBodyFile = makeBodyFile("本文");
    const created = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "Parity",
      body_file: issueBodyFile,
      labels: [],
      role: "tracking",
    }, { cwd: path.dirname(issueBodyFile) });
    expect(created.ok).toBe(true);

    const commentBodyFile = makeBodyFile("コメント");
    const comment = await runAgentdevGhOperation(env, {
      operation: "comment_create",
      number: 1,
      body_file: commentBodyFile,
    }, { cwd: path.dirname(commentBodyFile) });
    expect(comment.ok).toBe(true);
    if (!comment.ok || comment.success.operation !== "comment_create") throw new Error("comment_create failed");
    expect(typeof comment.success.commentId).toBe("string");

    const listed = await runAgentdevGhOperation(env, {
      operation: "comment_list",
      number: 1,
    });
    expect(listed.ok).toBe(true);
    if (!listed.ok || listed.success.operation !== "comment_list") throw new Error("comment_list failed");
    expect(listed.success.comments[0]?.commentId).toBe(comment.success.commentId);
    expect(listed.success.comments[0]?.body).toBe("コメント");
    expect(typeof listed.success.comments[0]?.createdAt).toBe("string");
    expect(typeof listed.success.comments[0]?.updatedAt).toBe("string");
    expect(typeof listed.success.comments[0]?.url).toBe("string");

    const updatedBodyFile = makeBodyFile("更新コメント");
    const updated = await runAgentdevGhOperation(env, {
      operation: "comment_update",
      commentId: comment.success.commentId,
      body_file: updatedBodyFile,
    }, { cwd: path.dirname(updatedBodyFile) });
    expect(updated.ok).toBe(true);
    const deleted = await runAgentdevGhOperation(env, {
      operation: "comment_delete",
      commentId: comment.success.commentId,
    });
    expect(deleted.ok).toBe(true);

    const closed = await runAgentdevGhOperation(env, {
      operation: "issue_close",
      number: 1,
      reason: "completed",
    });
    expect(closed.ok).toBe(true);
    const reopened = await runAgentdevGhOperation(env, {
      operation: "issue_reopen",
      number: 1,
    });
    expect(reopened.ok).toBe(true);
    if (reopened.ok && reopened.success.operation === "issue_reopen") {
      expect(reopened.success.state).toBe("open");
    }

    const listedIssues = await runAgentdevGhOperation(env, {
      operation: "issue_list",
      state: "open",
      role: "tracking",
    });
    expect(listedIssues.ok).toBe(true);
    if (listedIssues.ok && listedIssues.success.operation === "issue_list") {
      expect(listedIssues.success.issues.some((issue) => issue.number === 1)).toBe(true);
    }

    const caseBodyFile = makeBodyFile("## Design確定候補\n\n- なし\n\n## Findings / Capture候補\n\n### intake\n\n- なし\n\n### learning\n\n- なし");
    const caseCreated = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "Case parity",
      body_file: caseBodyFile,
      labels: ["feature"],
      role: "case",
    }, { cwd: path.dirname(caseBodyFile) });
    expect(caseCreated.ok).toBe(true);
    const prBodyFile = makeBodyFile("マージ前確認本文");
    const prCreated = await runAgentdevGhOperation(env, {
      operation: "pr_create",
      title: "Parity PR",
      body_file: prBodyFile,
      base: "main",
      head: "feature/parity",
      number: 2,
    }, { cwd: path.dirname(prBodyFile) });
    expect(prCreated.ok).toBe(true);
    const prRead = await runAgentdevGhOperation(env, {
      operation: "pr_read",
      number: 2,
    });
    expect(prRead.ok).toBe(true);
    if (prRead.ok && prRead.success.operation === "pr_read") {
      expect(prRead.success.title).toBe("Parity PR");
      expect(prRead.success.body).toContain("## マージ前確認");
      expect(prRead.success.body).toContain("## Design確定候補");
      expect(prRead.success.body).toContain("## Findings / Capture候補");
    }
    const prUpdated = await runAgentdevGhOperation(env, {
      operation: "pr_update",
      number: 2,
      title: "Updated parity PR",
    });
    expect(prUpdated.ok).toBe(true);
    const mergeable = await runAgentdevGhOperation(env, {
      operation: "pr_mergeable",
      number: 2,
    });
    expect(mergeable.ok).toBe(true);
    if (mergeable.ok && mergeable.success.operation === "pr_mergeable") {
      expect(["MERGEABLE", "UNKNOWN"]).toContain(mergeable.success.mergeable);
    }
    const caseReopen = await runAgentdevGhOperation(env, {
      operation: "issue_reopen",
      number: 2,
    });
    expect(caseReopen.ok).toBe(false);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: pr_create 対象識別と読戻し照合3項目（A-7 / A-8・TS-001 / TS-002）", () => {
  const prCreateSpec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "pr_create");
  if (prCreateSpec === undefined) throw new Error("pr_create spec missing");

  function caseBody(): string {
    return [
      "## Design確定候補",
      "",
      "- なし",
      "",
      "## Findings / Capture候補",
      "",
      "### intake",
      "",
      "- なし",
      "",
      "### learning",
      "",
      "- なし",
    ].join("\n");
  }

  async function setupTwoCases(issuesDir: string): Promise<GhToolEnv> {
    await run(issuesDir, { operation: "issue_create", args: { title: "Case A", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case B", body: CASE_REQUIRED_BODY, labels: [], role: "case" } });
    return makeEnv(issuesDir);
  }

  test("engine 経由: 対象識別欠落の pr_create は副作用発生前に invalid-input で拒否されローカルIssueを変更しない（TS-001）", async () => {
    const issuesDir = makeIssuesDir();
    await setupTwoCases(issuesDir);
    const before1 = readIssueFile(issuesDir, 1);
    const before2 = readIssueFile(issuesDir, 2);
    const bodyFile = makeBodyFile("本文");
    const result = await runAgentdevGhOperation(makeEnv(issuesDir), {
      operation: "pr_create",
      title: "PR",
      body_file: bodyFile,
      base: "main",
      head: "feature/x",
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("number");
    }
    expect(readIssueFile(issuesDir, 1)).toBe(before1);
    expect(readIssueFile(issuesDir, 2)).toBe(before2);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("engine 経由: Case B が最新でも対象識別付き pr_create は Case A を対象に VERIFY を通過する（誤対象シナリオ・TS-001）", async () => {
    const issuesDir = makeIssuesDir();
    await setupTwoCases(issuesDir);
    const bodyFile = makeBodyFile("A へのマージ前確認本文");
    const result = await runAgentdevGhOperation(makeEnv(issuesDir), {
      operation: "pr_create",
      title: "Case A の PR",
      body_file: bodyFile,
      base: "main",
      head: "feature/a",
      number: 1,
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("### PR title: Case A の PR");
    expect(readIssueFile(issuesDir, 1)).toContain("### PR base: main");
    expect(readIssueFile(issuesDir, 1)).toContain("### PR head: feature/a");
    expect(readIssueFile(issuesDir, 2)).not.toContain("## マージ前確認");
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("pr_read は読戻し照合の取得情報（base・head・createBody）を返し、物理行を論理本文から除外する（TS-002 Local 分）", async () => {
    const issuesDir = makeIssuesDir();
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "マージ前確認本文", base: "main", head: "owner:feature/x", number: 1 },
    });
    const read = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
    expect(read.ok).toBe(true);
    if (read.ok) {
      const payload = read.payload as Record<string, unknown>;
      expect(payload.base).toBe("main");
      expect(payload.head).toBe("owner:feature/x");
      expect(payload.createBody).toBe("マージ前確認本文");
      const body = String(payload.body);
      expect(body).toContain("### PR title: PR");
      expect(body).toContain("マージ前確認本文");
      expect(body).not.toContain("### PR base:");
      expect(body).not.toContain("### PR head:");
      expect(body).not.toContain("### PR state:");
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });

  test("共有 spec の verify は base・head・body の読戻し不一致を個別に拒否し、head の正規化で偽陽性・偽陰性がない（TS-002 Local 分）", async () => {
    const issuesDir = makeIssuesDir();
    const runner = createLocalRunner({ issuesDir });
    await run(issuesDir, { operation: "issue_create", args: { title: "Case", body: caseBody(), labels: [], role: "case" } });
    const created = await run(issuesDir, {
      operation: "pr_create",
      args: { title: "PR", body: "マージ前確認本文", base: "main", head: "feature/x", number: 1 },
    });
    expect(created.ok).toBe(true);
    const request = {
      operation: "pr_create",
      title: "PR",
      body_file: "b.md",
      body: "マージ前確認本文",
      base: "main",
      head: "feature/x",
      number: 1,
    } as const;
    const success = { operation: "pr_create", number: prNumber(1), url: "/tmp/issue-0001.md" } as const;
    const replyPayload = { number: 1, url: "/tmp/issue-0001.md" };

    // head: 読戻しが owner:branch 完全形式でも正規化で一致（偽陰性なし）。
    const rewritten = readIssueFile(issuesDir, 1)
      .replace("### PR head: feature/x", "### PR head: owner:feature/x");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), rewritten, "utf8");
    expect(await prCreateSpec.verify(runner, request, success, replyPayload)).toBe(true);

    // base 不一致: 個別に拒否。
    const baseTampered = rewritten.replace("### PR base: main", "### PR base: develop");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), baseTampered, "utf8");
    expect(await prCreateSpec.verify(runner, request, success, replyPayload)).toBe(false);

    // head 不一致（正規化後も不一致）: 個別に拒否（偽陽性なし）。
    const headTampered = rewritten.replace("### PR head: owner:feature/x", "### PR head: owner:other");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), headTampered, "utf8");
    expect(await prCreateSpec.verify(runner, request, success, replyPayload)).toBe(false);

    // body 不一致: 個別に拒否。
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), rewritten, "utf8");
    const bodyTampered = rewritten.replace("マージ前確認本文", "改変本文");
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), bodyTampered, "utf8");
    expect(await prCreateSpec.verify(runner, request, success, replyPayload)).toBe(false);

    // 全項目一致（正規化なしの同一値）: 成功。
    fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), rewritten, "utf8");
    expect(await prCreateSpec.verify(runner, request, success, replyPayload)).toBe(true);
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: Release 操作（GitHub 接続専用例外）", () => {
  test("Release 3操作はローカル環境では副作用を実行せず operation-failed を返す", async () => {
    const issuesDir = makeIssuesDir();
    const env = makeEnv(issuesDir);
    const releaseBodyFile = makeBodyFile("b");
    const requests: { request: unknown; deps?: { cwd: string } }[] = [
      {
        request: { operation: "release_create", tagName: "v1.2.3", title: "t", body_file: releaseBodyFile, prerelease: false },
        deps: { cwd: path.dirname(releaseBodyFile) },
      },
      { request: { operation: "release_list" } },
      { request: { operation: "release_read", tagName: "v1.2.3" } },
    ];
    for (const { request, deps } of requests) {
      const result = await runAgentdevGhOperation(env, request, deps);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.failure.kind).toBe("operation-failed");
        expect(result.failure.detail).toContain("no GitHub Release equivalent state");
      }
    }
    fs.rmSync(issuesDir, { recursive: true, force: true });
  });
});

describe("LocalRunner: issue_close の終了前提検証（TS-007・role は frontmatter の既存 role）", () => {
  let clock = new Date("2026-11-05T00:00:00Z");

  function makeCaseEnv(
    issuesDir: string,
    fixture: { io: CloseAcceptanceIo },
  ): { env: GhToolEnv; issuesDir: string } {
    const runner = createLocalRunner({ issuesDir, now: () => clock, closeAcceptanceIo: fixture.io });
    const result = buildGhToolEnv(
      { repo: "local/issues" },
      { tempDir: () => path.join(issuesDir, "..", "tmp") },
      runner,
    );
    if (!result.ok) throw new Error("env build failed");
    return { env: result.env, issuesDir };
  }

  async function createCaseIssue(issuesDir: string, fixture: { io: CloseAcceptanceIo }): Promise<GhToolEnv> {
    const { env } = makeCaseEnv(issuesDir, fixture);
    const bodyFile = makeBodyFile(CASE_REQUIRED_BODY);
    const created = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "TS-007 ローカルCase Issue",
      body_file: bodyFile,
      labels: ["feature"],
      role: "case",
    }, { closeAcceptanceIo: fixture.io, cwd: path.dirname(bodyFile) });
    expect(created.ok).toBe(true);
    const runner = createLocalRunner({ issuesDir, now: () => clock, closeAcceptanceIo: fixture.io });
    await advanceCaseToReview(runner, 1);
    return env;
  }

  async function closeWith(
    env: GhToolEnv,
    fixture: { io: CloseAcceptanceIo },
    issueNumber: number,
  ): Promise<{ ok: boolean; kind: string | null; detail: string }> {
    const result = await runAgentdevGhOperation(env, {
      operation: "issue_close",
      number: issueNumber,
      reason: "completed",
    }, { closeAcceptanceIo: fixture.io });
    return {
      ok: result.ok,
      kind: result.ok ? null : result.failure.kind,
      detail: result.ok ? "" : result.failure.detail,
    };
  }

  test("〔1〕記録なしの Case Issue 終了は拒否され、ローカルIssueは open のまま保持される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a1-");
    const env = await createCaseIssue(issuesDir, fixture);
    const outcome = await closeWith(env, fixture, 1);
    expect(outcome.ok).toBe(false);
    expect(outcome.kind).toBe("verification-incomplete");
    expect(outcome.detail).toContain("the close acceptance record is missing");
    expect(readIssueFile(issuesDir, 1)).toContain("status: review");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("〔2〕記録の読取不能・形式不正は拒否される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a2-");
    const env = await createCaseIssue(issuesDir, fixture);
    writeRawCloseAcceptanceRecord(fixture, 1, "not-json{{{");
    expect((await closeWith(env, fixture, 1)).kind).toBe("verification-incomplete");
    writeCloseAcceptanceRecord(fixture, 1, { issueNumber: 1, generatedAt: "2026-11-05T00:00:00Z", accepted: true });
    expect((await closeWith(env, fixture, 1)).kind).toBe("verification-incomplete");
    expect(readIssueFile(issuesDir, 1)).toContain("status: review");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("〔3〕対象 Issue 番号の不一致は拒否される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a3-");
    const env = await createCaseIssue(issuesDir, fixture);
    writeCloseAcceptanceRecord(fixture, 1, {
      issueNumber: 2,
      targetRevision: localIssueUpdatedAt(issuesDir, 1),
      generatedAt: "2026-11-05T00:00:00Z",
      accepted: true,
    });
    const outcome = await closeWith(env, fixture, 1);
    expect(outcome.kind).toBe("verification-incomplete");
    expect(outcome.detail).toContain("targets issue 2, not the requested issue 1");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("〔4〕判定不成立（accepted=false・照合拒否を含む）は拒否される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a4-");
    const env = await createCaseIssue(issuesDir, fixture);
    writeCloseAcceptanceRecord(fixture, 1, {
      issueNumber: 1,
      targetRevision: localIssueUpdatedAt(issuesDir, 1),
      generatedAt: "2026-11-05T00:00:00Z",
      accepted: false,
    });
    const outcome = await closeWith(env, fixture, 1);
    expect(outcome.kind).toBe("verification-incomplete");
    expect(outcome.detail).toContain("the judgment is not accepted");
    expect(readIssueFile(issuesDir, 1)).toContain("status: review");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("〔5〕判定対象版の不一致（対象更新後の旧記録＝過去の合格結果の再利用）は拒否される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a5-");
    const env = await createCaseIssue(issuesDir, fixture);
    const firstRevision = localIssueUpdatedAt(issuesDir, 1);
    writeCloseAcceptanceRecord(fixture, 1, {
      issueNumber: 1,
      targetRevision: firstRevision,
      generatedAt: "2026-11-05T00:00:00Z",
      accepted: true,
    });
    // 対象の版が判定後に変化（updated_at 更新）すると、旧記録での終了は拒否される。
    clock = new Date("2026-11-05T06:00:00Z");
    const updated = await runAgentdevGhOperation(env, {
      operation: "issue_update",
      number: 1,
      title: "TS-007 ローカルCase Issue 更新後",
    }, { closeAcceptanceIo: fixture.io });
    expect(updated.ok).toBe(true);
    const refused = await closeWith(env, fixture, 1);
    expect(refused.ok).toBe(false);
    expect(refused.kind).toBe("verification-incomplete");
    expect(refused.detail).toContain("reusing a past acceptance result is refused");
    expect(readIssueFile(issuesDir, 1)).toContain("status: review");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("〔6〕cwd 注入（worktree コンテキスト相当）でも main repo root 側の記録で検証される", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a6-");
    const env = await createCaseIssue(issuesDir, fixture);
    writeCloseAcceptanceRecord(fixture, 1, {
      issueNumber: 1,
      targetRevision: localIssueUpdatedAt(issuesDir, 1),
      generatedAt: "2026-11-05T00:00:00Z",
      accepted: true,
    });
    // 前提検証の実行コンテキスト（cwd）は記録の保存場所の決定性に影響しない。
    const result = await runAgentdevGhOperation(env, {
      operation: "issue_close",
      number: 1,
      reason: "completed",
    }, { closeAcceptanceIo: fixture.io, cwd: path.join(issuesDir, "any-worktree-context") });
    expect(result.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("status: closed");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
  });

  test("機械受理成立時のみ終了が実行され、追跡Issue（tracking role）には前提が適用されない", async () => {
    const issuesDir = makeIssuesDir();
    const fixture = makeCloseAcceptanceFixture("ts007-local-a7-");
    const env = await createCaseIssue(issuesDir, fixture);
    const refused = await closeWith(env, fixture, 1);
    expect(refused.ok).toBe(false);
    expect(readIssueFile(issuesDir, 1)).toContain("status: review");
    writeCloseAcceptanceRecord(fixture, 1, {
      issueNumber: 1,
      targetRevision: localIssueUpdatedAt(issuesDir, 1),
      generatedAt: "2026-11-05T00:00:00Z",
      accepted: true,
    });
    const closed = await closeWith(env, fixture, 1);
    expect(closed.ok).toBe(true);
    expect(readIssueFile(issuesDir, 1)).toContain("status: closed");
    fs.rmSync(issuesDir, { recursive: true, force: true });
    fs.rmSync(fixture.mainRoot, { recursive: true, force: true });

    const trackingDir = makeIssuesDir();
    const trackingFixture = makeCloseAcceptanceFixture("ts007-local-a7t-");
    const trackingRunner = createLocalRunner({ issuesDir: trackingDir, now: () => clock });
    const trackingEnvResult = buildGhToolEnv(
      { repo: "local/issues" },
      { tempDir: () => path.join(trackingDir, "..", "tmp") },
      trackingRunner,
    );
    if (!trackingEnvResult.ok) throw new Error("env build failed");
    const trackingBodyFile = makeBodyFile("本文");
    const trackingCreated = await runAgentdevGhOperation(trackingEnvResult.env, {
      operation: "issue_create",
      title: "TS-007 追跡Issue",
      body_file: trackingBodyFile,
      labels: [],
      role: "tracking",
    }, { closeAcceptanceIo: trackingFixture.io, cwd: path.dirname(trackingBodyFile) });
    expect(trackingCreated.ok).toBe(true);
    const trackingClosed = await runAgentdevGhOperation(trackingEnvResult.env, {
      operation: "issue_close",
      number: 1,
      reason: "completed",
    }, { closeAcceptanceIo: trackingFixture.io });
    expect(trackingClosed.ok).toBe(true);
    fs.rmSync(trackingDir, { recursive: true, force: true });
    fs.rmSync(trackingFixture.mainRoot, { recursive: true, force: true });
  });
});

describe("LocalRunner: 採番上限・破損拒否・comment_seq保全・構造と状態遷移（RU-0322）", () => {
  function writeRawFile(issuesDir: string, fileName: string, content: string): void {
    fs.mkdirSync(issuesDir, { recursive: true });
    fs.writeFileSync(path.join(issuesDir, fileName), content, "utf8");
  }

  function rawTrackingIssue(number: number, overrides: Partial<LocalIssueFrontmatter> = {}): string {
    const id = `issue-${String(number).padStart(4, "0")}`;
    const fm: LocalIssueFrontmatter = {
      id,
      title: `Issue ${number}`,
      role: "tracking",
      status: "created",
      created_at: "2026-10-01T00:00:00Z",
      updated_at: "2026-10-01T00:00:00Z",
      closed_at: "",
      labels: [],
      ...overrides,
    };
    const lines = [
      "---",
      `id: ${fm.id}`,
      `title: "${fm.title}"`,
      `role: ${fm.role}`,
      `status: ${fm.status}`,
      `created_at: "${fm.created_at}"`,
      `updated_at: "${fm.updated_at}"`,
      `closed_at: "${fm.closed_at}"`,
      `labels: [${fm.labels.join(", ")}]`,
      ...(fm.comment_seq !== undefined ? [`comment_seq: ${fm.comment_seq}`] : []),
      "---",
      "",
      "本文",
      "",
    ];
    return lines.join("\n");
  }

  test("9998現存時は9999を作成・読取でき、9999現存時は次作成を拒否し5桁ファイルを生成しない", async () => {
    const issuesDir = makeIssuesDir();
    try {
      writeRawFile(issuesDir, "issue-9998.md", rawTrackingIssue(9998));
      const created9999 = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "9999件目", body: "本文", labels: [], role: "tracking" },
      });
      expect(created9999.ok).toBe(true);
      if (created9999.ok) {
        expect((created9999.payload as Record<string, unknown>).number).toBe(9999);
      }
      const read9999 = await run(issuesDir, { operation: "issue_read", args: { number: 9999 } });
      expect(read9999.ok).toBe(true);

      const before9998 = fs.readFileSync(path.join(issuesDir, "issue-9998.md"));
      const before9999 = fs.readFileSync(path.join(issuesDir, "issue-9999.md"));
      for (let i = 0; i < 2; i++) {
        const overflow = await run(issuesDir, {
          operation: "issue_create",
          args: { title: "あふれ", body: "本文", labels: [], role: "tracking" },
        });
        expect(overflow.ok).toBe(false);
        if (!overflow.ok) {
          expect(overflow.failureClass).toBe("operation-failed");
          expect(overflow.error).toContain("9999");
        }
      }
      expect(fs.readdirSync(issuesDir).sort()).toEqual(["issue-9998.md", "issue-9999.md"]);
      expect(fs.existsSync(path.join(issuesDir, "issue-10000.md"))).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-9998.md"))).toEqual(before9998);
      expect(fs.readFileSync(path.join(issuesDir, "issue-9999.md"))).toEqual(before9999);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("既存の不正5桁管理候補（issue-10000.md）を黙って無視せず作成・一覧で拒否する", async () => {
    const issuesDir = makeIssuesDir();
    try {
      const fiveDigitContent = "---\nid: issue-10000\ntitle: bad\n---\n";
      writeRawFile(issuesDir, "issue-10000.md", fiveDigitContent);
      const createRes = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "新規", body: "本文", labels: [], role: "tracking" },
      });
      expect(createRes.ok).toBe(false);
      const listRes = await run(issuesDir, { operation: "issue_list", args: {} });
      expect(listRes.ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-10000.md"), "utf8")).toBe(fiveDigitContent);
      expect(fs.existsSync(path.join(issuesDir, "issue-0001.md"))).toBe(false);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("最高番号コメント削除→件名・ラベル更新→次コメント作成でcomment_seqを引き継ぎ番号を再利用しない", async () => {
    const issuesDir = makeIssuesDir();
    try {
      await run(issuesDir, {
        operation: "issue_create",
        args: { title: "初期件名", body: CASE_REQUIRED_BODY, labels: ["feature"], role: "case" },
      });
      const c1 = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント1" } });
      const c2 = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント2" } });
      expect(c1.ok && (c1.payload as Record<string, unknown>).commentId).toBe("issue-0001-c01");
      expect(c2.ok && (c2.payload as Record<string, unknown>).commentId).toBe("issue-0001-c02");

      const del2 = await run(issuesDir, { operation: "comment_delete", args: { commentId: "issue-0001-c02" } });
      expect(del2.ok).toBe(true);
      expect(readIssueFile(issuesDir, 1)).toContain("comment_seq: 2");

      const updTitle = await run(issuesDir, { operation: "issue_update", args: { number: 1, title: "改題後" } });
      expect(updTitle.ok).toBe(true);
      expect(readIssueFile(issuesDir, 1)).toContain("comment_seq: 2");

      const updLabels = await run(issuesDir, { operation: "issue_update", args: { number: 1, labels: ["bugfix"] } });
      expect(updLabels.ok).toBe(true);
      expect(readIssueFile(issuesDir, 1)).toContain("comment_seq: 2");

      const c3 = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント3" } });
      expect(c3.ok).toBe(true);
      if (c3.ok) {
        expect((c3.payload as Record<string, unknown>).commentId).toBe("issue-0001-c03");
      }
      const listed = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
      expect(listed.ok).toBe(true);
      if (listed.ok) {
        const comments = (listed.payload as { comments: { commentId: string; body: string }[] }).comments;
        expect(comments.map((c) => c.commentId)).toEqual(["issue-0001-c01", "issue-0001-c03"]);
        expect(comments.map((c) => c.body)).toEqual(["コメント1", "コメント3"]);
      }

      // 全文更新による comment_seq の後退・削除も拒否し元ファイルを変更しない
      const beforeRegress = fs.readFileSync(path.join(issuesDir, "issue-0001.md"));
      const regressedBody = beforeRegress.toString("utf8").replace("comment_seq: 3", "comment_seq: 1");
      const regressRes = await run(issuesDir, { operation: "issue_update", args: { number: 1, body: regressedBody } });
      expect(regressRes.ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-0001.md"))).toEqual(beforeRegress);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("role: case の許可遷移は全て通り、禁止遷移・role変更・ID変更・必須見出し欠落は書込み前に拒否され元ファイル不変", async () => {
    const issuesDir = makeIssuesDir();
    try {
      // 必須見出し欠落の作成拒否
      const missingHeadingCreate = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "欠落", body: "## Design確定候補\n\nのみ", labels: [], role: "case" },
      });
      expect(missingHeadingCreate.ok).toBe(false);
      expect(fs.existsSync(path.join(issuesDir, "issue-0001.md"))).toBe(false);

      // 正常作成
      const created = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "正常Case", body: CASE_REQUIRED_BODY, labels: ["feature"], role: "case" },
      });
      expect(created.ok).toBe(true);

      const transitionViaBody = async (from: string, to: string, closedAt?: string) => {
        const cur = readIssueFile(issuesDir, 1);
        let next = cur.replace(`status: ${from}`, `status: ${to}`);
        if (closedAt !== undefined) {
          next = next.replace('closed_at: ""', `closed_at: "${closedAt}"`);
        }
        return run(issuesDir, { operation: "issue_update", args: { number: 1, body: next } });
      };

      // 禁止遷移: open -> running
      const beforeOpen = fs.readFileSync(path.join(issuesDir, "issue-0001.md"));
      expect((await transitionViaBody("open", "running")).ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-0001.md"))).toEqual(beforeOpen);

      // 禁止: role変更, id変更, 必須見出し欠落更新, 不正型
      expect((await run(issuesDir, { operation: "issue_update", args: { number: 1, body: beforeOpen.toString("utf8").replace("role: case", "role: tracking") } })).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_update", args: { number: 1, body: beforeOpen.toString("utf8").replace("id: issue-0001", "id: issue-0002") } })).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_update", args: { number: 1, body: beforeOpen.toString("utf8").replace("## Findings / Capture候補", "## 別見出し") } })).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_update", args: { number: 1, body: beforeOpen.toString("utf8").replace("labels: [feature]", "labels: invalid-scalar") } })).ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-0001.md"))).toEqual(beforeOpen);

      // 許可遷移: open -> ready -> running -> blocked -> ready -> running -> review -> blocked -> review
      expect((await transitionViaBody("open", "ready")).ok).toBe(true);
      expect((await transitionViaBody("ready", "running")).ok).toBe(true);
      expect((await transitionViaBody("running", "blocked")).ok).toBe(true);

      // 禁止遷移: blocked -> closed (issue_update / issue_close)
      const beforeBlocked = fs.readFileSync(path.join(issuesDir, "issue-0001.md"));
      expect((await transitionViaBody("blocked", "closed", "2026-10-01T01:00:00Z")).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_close", args: { number: 1, reason: "completed" } })).ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-0001.md"))).toEqual(beforeBlocked);

      expect((await transitionViaBody("blocked", "ready")).ok).toBe(true);
      expect((await transitionViaBody("ready", "running")).ok).toBe(true);
      expect((await transitionViaBody("running", "review")).ok).toBe(true);
      expect((await transitionViaBody("review", "blocked")).ok).toBe(true);
      expect((await transitionViaBody("blocked", "review")).ok).toBe(true);

      // review -> cancelled 終端後の遷移禁止
      const fixture = makeCloseAcceptanceFixture("ru0322-cancel-");
      try {
        writeCloseAcceptanceRecord(fixture, 1, {
          issueNumber: 1,
          targetRevision: localIssueUpdatedAt(issuesDir, 1),
          generatedAt: "2026-10-01T02:00:00Z",
          accepted: true,
        });
        expect((await run(issuesDir, { operation: "issue_close", args: { number: 1, reason: "not_planned" } }, fixture.io)).ok).toBe(true);
      } finally {
        fs.rmSync(fixture.mainRoot, { recursive: true, force: true });
      }
      const beforeCancelled = fs.readFileSync(path.join(issuesDir, "issue-0001.md"));
      expect((await transitionViaBody("cancelled", "open")).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_close", args: { number: 1, reason: "completed" } })).ok).toBe(false);
      expect(fs.readFileSync(path.join(issuesDir, "issue-0001.md"))).toEqual(beforeCancelled);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("コードフェンス内の擬似見出し・擬似コメントを実構造や実コメントと誤認しない", async () => {
    const issuesDir = makeIssuesDir();
    try {
      const fencedOnlyBody = [
        "```markdown",
        "## Design確定候補",
        "## Findings / Capture候補",
        "## マージ結果",
        "```",
        "",
      ].join("\n");
      const rejected = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "フェンスのみ", body: fencedOnlyBody, labels: [], role: "case" },
      });
      expect(rejected.ok).toBe(false);

      const validBody = [
        "## 作業ログ",
        "",
        "### c01 2026-10-01T00:00:00Z",
        "```markdown",
        "### c02 2026-10-01T01:00:00Z",
        "擬似コメント",
        "## マージ結果",
        "```",
        "",
        CASE_REQUIRED_BODY,
      ].join("\n");
      const created = await run(issuesDir, {
        operation: "issue_create",
        args: { title: "フェンス区別", body: validBody, labels: [], role: "case" },
      });
      expect(created.ok).toBe(true);

      const listComments = await run(issuesDir, { operation: "comment_list", args: { number: 1 } });
      expect(listComments.ok).toBe(true);
      if (listComments.ok) {
        const comments = (listComments.payload as { comments: { commentId: string }[] }).comments;
        expect(comments.map((c) => c.commentId)).toEqual(["issue-0001-c01"]);
      }

      const nextComment = await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "実コメント2" } });
      expect(nextComment.ok).toBe(true);
      if (nextComment.ok) {
        expect((nextComment.payload as Record<string, unknown>).commentId).toBe("issue-0001-c02");
      }

      // コードフェンス内の ## マージ結果 により pr_merge が誤拒否されないこと
      const prRead = await run(issuesDir, { operation: "pr_read", args: { number: 1 } });
      expect(prRead.ok).toBe(false); // マージ前確認セクションなし（merged とは扱われない）
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("破損Issueを不在や空一覧として誤報告せず構造化失敗を返す", async () => {
    const issuesDir = makeIssuesDir();
    try {
      writeRawFile(issuesDir, "issue-0001.md", "---\nid: issue-0001\ntitle: broken\n"); // 閉じ --- なし
      const readRes = await run(issuesDir, { operation: "issue_read", args: { number: 1 } });
      expect(readRes.ok).toBe(false);
      if (!readRes.ok) {
        expect(readRes.failureClass).toBe("operation-failed");
        expect(readRes.error).not.toContain("not found");
      }
      const listRes = await run(issuesDir, { operation: "issue_list", args: {} });
      expect(listRes.ok).toBe(false);
      if (!listRes.ok) {
        expect(listRes.failureClass).toBe("operation-failed");
      }

      // comment_seq が負数の破損ファイルも拒否
      writeRawFile(issuesDir, "issue-0001.md", rawTrackingIssue(1, { comment_seq: -1 }));
      expect((await run(issuesDir, { operation: "issue_read", args: { number: 1 } })).ok).toBe(false);
      expect((await run(issuesDir, { operation: "issue_list", args: {} })).ok).toBe(false);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });
});

describe("LocalRunner: comment_list の本文ファイル出力（Comment 操作の本文ファイル入出力）", () => {
  function sha256HexOf(text: string): string {
    return createHash("sha256").update(text, "utf8").digest("hex");
  }

  test("comment_list の出力先ディレクトリ指定時はローカルIssueのコメント本文を {commentId}.md へ LF 正規化・UTF-8（BOM なし）で保存し、成功結果から本文全文を除去する", async () => {
    const issuesDir = makeIssuesDir();
    const outDir = path.join(issuesDir, "comments-out");
    try {
      await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "本文", labels: [], role: "tracking" } });
      await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "1件目の検討\n複数行" } });

      // ローカルIssueファイルのコメント本文行に CRLF を含める fixture（frontmatter と見出し行は LF のまま）。
      // runner は読み取り時に CRLF を正規化するため、この fixture で観測されるのは runner の読取時正規化であり、
      // engine の LF 正規化は GitHub 版の契約テスト（読み戻しを模した runner が CRLF を含む本文を返す）でのみ観測される
      const raw = readIssueFile(issuesDir, 1);
      fs.writeFileSync(path.join(issuesDir, "issue-0001.md"), raw.replace("1件目の検討\n複数行", "1件目の検討\r\n複数行"));

      fs.mkdirSync(outDir);
      const env = makeEnv(issuesDir);
      const result = await runAgentdevGhOperation(env, {
        operation: "comment_list",
        number: 1,
        body_out_dir: outDir,
      }, { cwd: issuesDir });
      expect(result.ok).toBe(true);
      if (result.ok && result.success.operation === "comment_list") {
        const comment = result.success.comments[0];
        expect(comment?.commentId).toBe("issue-0001-c01");
        expect(comment?.body).toBeUndefined();
        expect(comment?.body_out_file).toBe(path.join(outDir, "issue-0001-c01.md"));
        expect(comment?.bodySha256).toBe(sha256HexOf("1件目の検討\n複数行"));
        expect(comment?.createdAt).toBe(comment?.updatedAt);
        expect(String(comment?.url)).toContain("issue-0001.md");
      }
      expect(fs.readdirSync(outDir)).toEqual(["issue-0001-c01.md"]);
      const writtenFile = path.join(outDir, "issue-0001-c01.md");
      expect(fs.readFileSync(writtenFile, "utf8")).toBe("1件目の検討\n複数行");
      expect(fs.readFileSync(writtenFile)[0]).not.toBe(0xef);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("comment_list は出力先ディレクトリを指定しない場合、本文全文を成功結果に含める（現行どおり）", async () => {
    const issuesDir = makeIssuesDir();
    try {
      await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "本文", labels: [], role: "tracking" } });
      await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント" } });
      const env = makeEnv(issuesDir);
      const result = await runAgentdevGhOperation(env, {
        operation: "comment_list",
        number: 1,
      }, { cwd: issuesDir });
      expect(result.ok).toBe(true);
      if (result.ok && result.success.operation === "comment_list") {
        const comment = result.success.comments[0];
        expect(comment?.body).toBe("コメント");
        expect(comment?.body_out_file).toBeUndefined();
        expect(comment?.bodySha256).toBeUndefined();
      }
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("comment_list は存在しない出力先ディレクトリを operation-failed で拒否し、ディレクトリを作成しない", async () => {
    const issuesDir = makeIssuesDir();
    try {
      await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "本文", labels: [], role: "tracking" } });
      await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント" } });
      const outDir = path.join(issuesDir, "absent");
      const env = makeEnv(issuesDir);
      const result = await runAgentdevGhOperation(env, {
        operation: "comment_list",
        number: 1,
        body_out_dir: outDir,
      }, { cwd: issuesDir });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.failure.kind).toBe("operation-failed");
        expect(result.failure.detail).toContain("does not exist");
      }
      expect(fs.existsSync(outDir)).toBe(false);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });

  test("comment_list は OS の一時領域（境界外）の出力先を path-unresolvable で副作用の発生前に拒否する", async () => {
    const issuesDir = makeIssuesDir();
    try {
      await run(issuesDir, { operation: "issue_create", args: { title: "T", body: "本文", labels: [], role: "tracking" } });
      await run(issuesDir, { operation: "comment_create", args: { number: 1, body: "コメント" } });
      const env = makeEnv(issuesDir);
      const result = await runAgentdevGhOperation(env, {
        operation: "comment_list",
        number: 1,
        body_out_dir: os.tmpdir(),
      }, { cwd: issuesDir });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.failure.kind).toBe("path-unresolvable");
      expect(fs.existsSync(path.join(os.tmpdir(), "issue-0001-c01.md"))).toBe(false);
    } finally {
      fs.rmSync(issuesDir, { recursive: true, force: true });
    }
  });
});
