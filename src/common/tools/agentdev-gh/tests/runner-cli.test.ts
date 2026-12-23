//
// GitHub 実装（CliRunner）のテスト。
//
// gh 実行は注入された偽 exec で置き換え、実コマンドを実行しない。
// 検証観点: 引数組み立て（シェル不使用の引数配列、--input ファイル渡し、
// inline --title/--body 不使用）、一時ファイルの BOM なし UTF-8 と必ず削除、
// 終了コードと JSON 解析の失敗分類、gh pr view 応答の正規化。
// GitHub REST 相当のステートフルスタブ（githubStub）では engine 経由の
// 実操作（追跡軸保持、再オープン遷移、一覧完全性、部分更新）を検証する。


import { afterEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import { createCliRunner, type GhExec, type GhSpawnError } from "../runner-cli.ts";
import { issueNumber, prNumber } from "../contracts.ts";
import { buildGhToolEnv } from "../engine.ts";
import { runAgentdevGhOperation } from "../index.ts";
import type { GhRunnerReply, GhRunnerRequest } from "../runner.ts";

interface ExecCall {
  readonly file: string;
  readonly args: readonly string[];
}

const createdTempDirs = new Set<string>();

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(import.meta.dir, "tmp-runner-cli-"));
  createdTempDirs.add(dir);
  return dir;
}

// テスト後クリーンアップ: 作成した一時ディレクトリを毎テスト後に除去し
// tmp-runner-cli-* 残骸の再生成を防止する（REQ-117-004）。
afterEach(() => {
  for (const dir of createdTempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  createdTempDirs.clear();
});

function makeBodyFile(content: string): string {
  const file = path.join(makeTempDir(), "body.md");
  fs.writeFileSync(file, content, "utf8");
  return file;
}

function bodyFileDeps(bodyFile: string): { cwd: string } {
  return { cwd: path.dirname(bodyFile) };
}

function fakeExec(
  handler: (call: ExecCall) => {
    status: number | null;
    stdout: string;
    stderr: string;
    error?: GhSpawnError;
  },
): { exec: GhExec; calls: ExecCall[] } {
  const calls: ExecCall[] = [];
  const exec: GhExec = (file, args) => {
    const call = { file, args };
    calls.push(call);
    return handler(call);
  };
  return { exec, calls };
}

async function run(
  exec: GhExec,
  tempDir: string,
  request: GhRunnerRequest,
): Promise<GhRunnerReply> {
  const runner = createCliRunner({ repo: "owner/repo", tempDir, exec });
  return runner.run(request);
}

describe("CliRunner: 引数組み立ての環境依存隠蔽", () => {
  test("issue_create は title/body を --input の JSON ファイルで投入し inline 引数を使わない", async () => {
    const tempDir = makeTempDir();
    let writtenBody = "";
    const { exec, calls } = fakeExec((call) => {
      const inputFlag = call.args.indexOf("--input");
      if (inputFlag >= 0) {
        writtenBody = fs.readFileSync(call.args[inputFlag + 1] as string, "utf8");
      }
      return {
        status: 0,
        stdout: JSON.stringify({ number: 42, html_url: "https://example/i/42" }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_create",
      args: { title: "日本語タイトル", body: "本文\n複数行", labels: ["feature"] },
    });
    expect(reply.ok).toBe(true);
    expect(calls.length).toBe(1);
    const args = calls[0]?.args ?? [];
    expect(args).not.toContain("--title");
    expect(args).not.toContain("--body");
    const parsed = JSON.parse(writtenBody) as Record<string, unknown>;
    expect(parsed.title).toBe("日本語タイトル");
    expect(parsed.body).toBe("本文\n複数行");
    expect(parsed.labels).toEqual(["feature"]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  describe("CliRunner: 本文を扱う 7 操作の起動引数と --input ファイル入力", () => {
    const sevenOpBody = "本文7op-起動引数に含めない";
    const sevenOpRequests: [string, GhRunnerRequest][] = [
      ["issue_create", { operation: "issue_create", args: { title: "T7", body: sevenOpBody, labels: [] } }],
      ["issue_update", { operation: "issue_update", args: { number: 7, body: sevenOpBody } }],
      ["pr_create", { operation: "pr_create", args: { title: "P7", body: sevenOpBody, base: "main", head: "feature/x" } }],
      ["pr_update", { operation: "pr_update", args: { number: 7, body: sevenOpBody } }],
      ["comment_create", { operation: "comment_create", args: { number: 7, body: sevenOpBody } }],
      ["comment_update", { operation: "comment_update", args: { commentId: "7", body: sevenOpBody } }],
      ["release_create", { operation: "release_create", args: { tagName: "v7.0.0", title: "v7.0.0", body: sevenOpBody, prerelease: false } }],
    ];

    function writeOpStubReply(operation: string): { status: number; stdout: string; stderr: string } {
      const json = (() => {
        switch (operation) {
          case "issue_create": return { number: 42, html_url: "https://example/i/42" };
          case "issue_update": return { number: 7, title: "T7", body: sevenOpBody, state: "OPEN", state_reason: null, labels: [], updated_at: "2026-10-01T00:00:00Z", html_url: "https://example/i/7" };
          case "pr_create": return { number: 10, html_url: "https://example/p/10" };
          case "pr_update": return { number: 10, html_url: "https://example/p/10" };
          case "comment_create": return { id: 5, html_url: "https://example/c/5" };
          case "comment_update": return { id: 5, html_url: "https://example/c/5", issue_url: "https://api.github.com/repos/owner/repo/issues/7" };
          case "release_create": return { id: 7, tag_name: "v7.0.0", name: "v7.0.0", body: sevenOpBody, draft: true, prerelease: false, published_at: null, html_url: "https://example/r/7" };
          default: throw new Error(`unexpected operation: ${operation}`);
        }
      })();
      return { status: 0, stdout: JSON.stringify(json), stderr: "" };
    }

    test.each(sevenOpRequests)("%s は起動引数に本文を含めず --input の JSON ファイル入力で渡す", async (_label, request) => {
      const tempDir = makeTempDir();
      let writtenInput = "";
      const { exec, calls } = fakeExec((call) => {
        const inputFlag = call.args.indexOf("--input");
        if (inputFlag >= 0) {
          writtenInput = fs.readFileSync(call.args[inputFlag + 1] as string, "utf8");
        }
        return writeOpStubReply(request.operation);
      });
      const reply = await run(exec, tempDir, request);
      expect(reply.ok, `operation=${request.operation}`).toBe(true);
      const joinedArgs = calls.map((c) => c.args.join("\u0001")).join("\u0002");
      expect(joinedArgs, `operation=${request.operation}`).not.toContain(sevenOpBody);
      const inputCalls = calls.filter((c) => c.args.includes("--input"));
      expect(inputCalls.length, `operation=${request.operation}`).toBeGreaterThan(0);
      const parsed = JSON.parse(writtenInput) as Record<string, unknown>;
      expect(parsed.body).toBe(sevenOpBody);
      fs.rmSync(tempDir, { recursive: true, force: true });
    });
  });

  test("一時ファイルは BOM なし UTF-8 で、操作後に削除される", async () => {
    const tempDir = makeTempDir();
    let tempFile = "";
    const { exec } = fakeExec((call) => {
      const inputFlag = call.args.indexOf("--input");
      if (inputFlag >= 0) {
        tempFile = call.args[inputFlag + 1] as string;
      }
      return {
        status: 0,
        stdout: JSON.stringify({ number: 1, html_url: "https://example/i/1" }),
        stderr: "",
      };
    });
    await run(exec, tempDir, { operation: "issue_create", args: { title: "t", body: "b", labels: [] } });
    expect(tempFile.length).toBeGreaterThan(0);
    expect(fs.existsSync(tempFile)).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("gh 実行失敗時も一時ファイルを削除する", async () => {
    const tempDir = makeTempDir();
    let tempFile = "";
    const { exec } = fakeExec((call) => {
      const inputFlag = call.args.indexOf("--input");
      if (inputFlag >= 0) {
        tempFile = call.args[inputFlag + 1] as string;
      }
      return { status: 1, stdout: "", stderr: "gh: create failed" };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_create",
      args: { title: "t", body: "b", labels: [] },
    });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.error).toContain("create failed");
      expect(reply.exitCode).toBe(1);
    }
    expect(fs.existsSync(tempFile)).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("起動失敗（gh 不在）は exitCode null で失敗する", async () => {
    const { exec } = fakeExec(() => ({ status: null, stdout: "", stderr: "" }));
    const reply = await run(exec, makeTempDir(), {
      operation: "issue_read",
      args: { number: 5 },
    });
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.exitCode).toBeNull();
  });

  test("応答が JSON でない場合は失敗する", async () => {
    const { exec } = fakeExec(() => ({ status: 0, stdout: "not json", stderr: "" }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.error).toContain("not valid JSON");
  });
});

describe("CliRunner: 環境起因失敗の識別 detail（REQ-052-014 / TS-003）", () => {
  test("(b) gh 実行失敗（終了コード 66・stderr 空）は operation-failed で環境起因示唆を detail に含む", async () => {
    const { exec } = fakeExec(() => ({ status: 66, stdout: "", stderr: "" }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.exitCode).toBe(66);
      expect(reply.failureClass).toBe("operation-failed");
      expect(reply.error).toContain("gh exited with code 66");
      expect(reply.error).toContain("stderr is empty");
      expect(reply.error).toContain("startup environment failure");
      expect(reply.error).toContain("AGENTDEV_GH_REPO");
      expect(reply.error).toContain("gh authentication");
    }
  });

  test("gh 実行失敗（stderr 空・stdout 非空）は stdout も detail に含む", async () => {
    const { exec } = fakeExec(() => ({ status: 66, stdout: "partial output", stderr: "" }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.error).toContain("gh exited with code 66");
      expect(reply.error).toContain("stderr is empty");
      expect(reply.error).toContain("stdout: partial output");
    }
  });

  test("gh 実行失敗（stderr 非空）は終了コードと stderr を detail に含む", async () => {
    const { exec } = fakeExec(() => ({ status: 4, stdout: "", stderr: "gh: HTTP 401" }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.exitCode).toBe(4);
      expect(reply.failureClass).toBe("operation-failed");
      expect(reply.error).toContain("gh exited with code 4");
      expect(reply.error).toContain("stderr: gh: HTTP 401");
    }
  });

  test("spawnSync エラー種別（起動不能）はエラー種別を detail に含み enforcement-crashed を維持する", async () => {
    const { exec } = fakeExec(() => ({
      status: null,
      stdout: "",
      stderr: "",
      error: { code: "ENOENT", message: "spawn gh ENOENT" },
    }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.exitCode).toBeNull();
      expect(reply.failureClass).toBe("enforcement-crashed");
      expect(reply.error).toContain("failed to start gh");
      expect(reply.error).toContain("spawnSync error: ENOENT");
      expect(reply.error).toContain("spawn gh ENOENT");
    }
  });

  test("空応答（終了コード 0・stdout 空）は stderr の空・非空を detail に含む", async () => {
    const { exec } = fakeExec(() => ({ status: 0, stdout: "", stderr: "" }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.exitCode).toBe(0);
      expect(reply.error).toContain("gh replied with empty output");
      expect(reply.error).toContain("stderr is empty");
    }
  });

  test("engine 経由でも fail-closed（ok=false の構造化失敗・success 不返却）を維持する", async () => {
    const tempDir = makeTempDir();
    const { exec } = fakeExec(() => ({ status: 66, stdout: "", stderr: "" }));
    const result = await runOp(exec, tempDir, { operation: "issue_read", number: 5 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
      expect(result.failure.detail).toContain("gh exited with code 66");
      expect(result.failure.detail).toContain("stderr is empty");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner: 各操作の API 写像", () => {
  test("issue_read は REST GET で state を正規化して返す", async () => {
    const { exec, calls } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 7,
        title: "T",
        body: "B",
        state: "OPEN",
        labels: [{ name: "bug" }],
        state_reason: null,
        updated_at: "2026-10-01T00:00:00Z",
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 7 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({
        number: 7,
        title: "T",
        body: "B",
        state: "open",
        labels: ["bug"],
        role: "case",
        closeReason: null,
        updatedAt: "2026-10-01T00:00:00Z",
      });
    }
    expect(calls[0]?.args).toContain("repos/owner/repo/issues/7");
  });

  test("issue_read は role 物理ラベルから role を導出する", async () => {
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 8,
        title: "追跡",
        body: "B",
        state: "open",
        labels: [{ name: "tracking" }],
        state_reason: null,
        updated_at: "2026-10-01T00:00:00Z",
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 8 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.role).toBe("tracking");
      expect(payload.closeReason).toBeNull();
    }
  });

  test("issue_read はクローズ済み追跡Issueの closeReason を導出する", async () => {
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 9,
        title: "追跡",
        body: "B",
        state: "closed",
        labels: [{ name: "tracking" }],
        state_reason: "not_planned",
        updated_at: "2026-10-01T00:00:00Z",
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "issue_read", args: { number: 9 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.closeReason).toBe("not_planned");
    }
  });

  test("issue_create は role 物理ラベルを付与して投入する", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return {
        status: 0,
        stdout: JSON.stringify({ number: 42, html_url: "https://example/i/42" }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_create",
      args: { title: "課題", body: "B", labels: [], role: "tracking" },
    });
    expect(reply.ok).toBe(true);
    const parsed = JSON.parse(body) as Record<string, unknown>;
    expect(parsed.labels).toEqual(["tracking"]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_create は指定通常ラベルを保持し role 物理ラベルを重複なく付与する", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return {
        status: 0,
        stdout: JSON.stringify({ number: 43, html_url: "https://example/i/43" }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_create",
      args: { title: "課題", body: "B", labels: ["priority", "tracking"], role: "tracking" },
    });
    expect(reply.ok).toBe(true);
    const parsed = JSON.parse(body) as Record<string, unknown>;
    expect(parsed.labels).toEqual(["tracking", "priority"]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_update は通常ラベル置換でも role 物理ラベルを復元する", async () => {
    const tempDir = makeTempDir();
    const patches: string[] = [];
    const { exec, calls } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) patches.push(fs.readFileSync(call.args[i + 1] as string, "utf8"));
      if (call.args.includes("PATCH")) {
        return {
          status: 0,
          stdout: JSON.stringify({ number: 8, html_url: "https://example/i/8" }),
          stderr: "",
        };
      }
      return {
        status: 0,
        stdout: JSON.stringify({
          number: 8,
          title: "追跡",
          body: "B",
          state: "open",
          labels: [{ name: "tracking" }, { name: "old-label" }],
          state_reason: null,
        }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_update",
      args: { number: 8, labels: ["new-label"] },
    });
    expect(reply.ok).toBe(true);
    const patch = JSON.parse(patches[0] ?? "") as Record<string, unknown>;
    expect(patch.labels).toEqual(["tracking", "new-label"]);
    expect(calls.some((c) => c.args.includes("repos/owner/repo/issues/8"))).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_list は PR を除外し role で絞り込む", async () => {
    const issue = (
      n: number,
      labels: string[],
      state: string,
      stateReason: string | null,
      pullRequest: boolean,
    ) => ({
      number: n,
      title: `issue-${n}`,
      html_url: `https://example/i/${n}`,
      state,
      state_reason: stateReason,
      labels: labels.map((name) => ({ name })),
      ...(pullRequest ? { pull_request: { url: `https://example/p/${n}` } } : {}),
    });
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify([
        issue(1, ["enhancement"], "open", null, false),
        issue(2, ["tracking"], "open", null, false),
        issue(3, ["tracking"], "closed", "completed", false),
        issue(4, ["tracking"], "open", null, true),
      ]),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), {
      operation: "issue_list",
      args: { role: "tracking" },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      const issues = payload.issues as Record<string, unknown>[];
      expect(issues.map((i) => i.number)).toEqual([2, 3]);
      expect(issues[1]?.closeReason).toBe("completed");
    }
  });

  test("issue_reopen は case の Issue を state=open の PATCH で戻す（追跡ラベル不改変）", async () => {
    const tempDir = makeTempDir();
    const patches: string[] = [];
    const { exec, calls } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) {
        patches.push(fs.readFileSync(call.args[i + 1] as string, "utf8"));
        return {
          status: 0,
          stdout: JSON.stringify({ number: 7, state: "OPEN", labels: [{ name: "bug" }] }),
          stderr: "",
        };
      }
      return {
        status: 0,
        stdout: JSON.stringify({
          number: 7,
          title: "T",
          body: "B",
          state: "CLOSED",
          labels: [{ name: "bug" }],
          state_reason: "completed",
        }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, { operation: "issue_reopen", args: { number: 7 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({
        number: 7,
        state: "open",
        before: {
          state: "closed",
          labels: ["bug"],
          role: "case",
          closeReason: null,
        },
      });
    }
    expect(JSON.parse(patches[0] ?? "")).toEqual({ state: "open", state_reason: null });
    expect(calls.some((c) => c.args.slice(0, 4).includes("repos/owner/repo/issues/7"))).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_close は state_reason を含む PATCH で閉じる", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec, calls } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return {
        status: 0,
        stdout: JSON.stringify({ number: 7, state: i >= 0 ? "closed" : "open", labels: [{ name: "tracking" }] }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "issue_close",
      args: { number: 7, reason: "not_planned" },
    });
    expect(reply.ok).toBe(true);
    expect(JSON.parse(body)).toEqual({ state: "closed", state_reason: "not_planned" });
    expect(calls[0]?.args).toEqual(["api", "repos/owner/repo/issues/7"]);
    expect(calls[1]?.args.slice(0, 4)).toEqual(["api", "-X", "PATCH", "repos/owner/repo/issues/7"]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_read は gh pr view の OPEN/MERGED を小文字へ正規化し body を含む", async () => {
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 9,
        title: "P",
        body: "PR 本文",
        state: "MERGED",
        mergeable: "MERGEABLE",
        isDraft: false,
        baseRefName: "main",
        headRefName: "feature/x",
        statusCheckRollup: [],
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "pr_read", args: { number: 9 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({
        number: 9,
        title: "P",
        body: "PR 本文",
        state: "merged",
        mergeable: "MERGEABLE",
        isDraft: false,
        base: "main",
        head: "feature/x",
        createBody: "PR 本文",
        checks: [],
      });
    }
  });

  test("pr_read は body 欠落（null）応答を空文字へ正規化する", async () => {
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 9,
        title: "P",
        body: null,
        state: "OPEN",
        mergeable: "UNKNOWN",
        isDraft: false,
        baseRefName: "main",
        headRefName: "feature/x",
        statusCheckRollup: [],
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "pr_read", args: { number: 9 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      const payload = reply.payload as Record<string, unknown>;
      expect(payload.body).toBe("");
      expect(payload.createBody).toBe("");
    }
  });

  test("pr_changed_files は files[].path を文字列配列へ抽出する", async () => {
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({
        number: 9,
        files: [{ path: "a.md" }, { path: "src/b.ts" }],
      }),
      stderr: "",
    }));
    const reply = await run(exec, makeTempDir(), { operation: "pr_changed_files", args: { number: 9 } });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({ number: 9, files: ["a.md", "src/b.ts"] });
    }
  });

  test("pr_merge は merge_method を含む PUT で merged を確認する", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec, calls } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return { status: 0, stdout: JSON.stringify({ merged: true, sha: "abc" }), stderr: "" };
    });
    const reply = await run(exec, tempDir, {
      operation: "pr_merge",
      args: { number: 9, method: "squash" },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "abc" });
    }
    expect(JSON.parse(body)).toEqual({ merge_method: "squash" });
    expect(calls[0]?.args.slice(0, 4)).toEqual(["api", "-X", "PUT", "repos/owner/repo/pulls/9/merge"]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_merge の応答が merged でない場合は失敗する", async () => {
    const tempDir = makeTempDir();
    const { exec } = fakeExec(() => ({
      status: 0,
      stdout: JSON.stringify({ merged: false, message: "Pull Request is not mergeable" }),
      stderr: "",
    }));
    const reply = await run(exec, tempDir, { operation: "pr_merge", args: { number: 9, method: "squash" } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.error).toContain("not mergeable");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_merge は args の commitHash を受理して無視する（GitHub 版ではマージ動作に使用しない）", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return { status: 0, stdout: JSON.stringify({ merged: true, sha: "abc" }), stderr: "" };
    });
    const reply = await run(exec, tempDir, {
      operation: "pr_merge",
      args: { number: 9, method: "squash", commitHash: "a".repeat(40) },
    });
    expect(reply.ok).toBe(true);
    if (reply.ok) {
      expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "abc" });
    }
    expect(JSON.parse(body)).toEqual({ merge_method: "squash" });
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_read は isDraft を要求し false（通常 PR）と true（Draft PR）を写像する", async () => {
    for (const isDraft of [false, true]) {
      const tempDir = makeTempDir();
      let requestedFields = "";
      const { exec } = fakeExec((call) => {
        const i = call.args.indexOf("--json");
        if (i >= 0) requestedFields = String(call.args[i + 1] ?? "");
        return {
          status: 0,
          stdout: JSON.stringify({
            number: 10,
            title: "P",
            body: "B",
            state: "OPEN",
            mergeable: "MERGEABLE",
            isDraft,
            baseRefName: "main",
            headRefName: "feature/x",
            statusCheckRollup: [],
          }),
          stderr: "",
        };
      });
      const reply = await run(exec, tempDir, { operation: "pr_read", args: { number: 10 } });
      expect(reply.ok).toBe(true);
      if (reply.ok) {
        const payload = reply.payload as Record<string, unknown>;
        expect(payload.isDraft).toBe(isDraft);
      }
      expect(requestedFields).toContain("isDraft");
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test("pr_create は draft を要求へ投入しない", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return {
        status: 0,
        stdout: JSON.stringify({ number: 10, html_url: "https://example/p/10" }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "pr_create",
      args: { title: "P", body: "B", base: "main", head: "feature/x", number: 7 },
    });
    expect(reply.ok).toBe(true);
    const parsed = JSON.parse(body) as Record<string, unknown>;
    expect(Object.hasOwn(parsed, "draft")).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_create は対象識別（number）を受理して PR 作成要求へ投入しない（GitHub 版は対象を head branch で特定する Design 宣言例外・pr_merge の commitHash と同一形式）", async () => {
    const tempDir = makeTempDir();
    let body = "";
    const { exec } = fakeExec((call) => {
      const i = call.args.indexOf("--input");
      if (i >= 0) body = fs.readFileSync(call.args[i + 1] as string, "utf8");
      return {
        status: 0,
        stdout: JSON.stringify({ number: 10, html_url: "https://example/p/10" }),
        stderr: "",
      };
    });
    const reply = await run(exec, tempDir, {
      operation: "pr_create",
      args: { title: "P", body: "B", base: "main", head: "feature/x", number: 7 },
    });
    expect(reply.ok).toBe(true);
    const parsed = JSON.parse(body) as Record<string, unknown>;
    expect(Object.hasOwn(parsed, "number")).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

// ---------------------------------------------------------------------------
// GitHub REST 相当のステートフルスタブ（engine 経由の実操作検証）
// ---------------------------------------------------------------------------

interface StubIssue {
  readonly number: number;
  title: string;
  body: string;
  state: "open" | "closed";
  state_reason: string | null;
  labels: string[];
  /** GitHub API 準拠の updated_at（issue_read の runner payload 内部契約・終了判定記録の判定対象版照合に使用）。 */
  updated_at?: string;
}

interface StubComment {
  id: number;
  number: number;
  body: string;
  created_at: string;
  updated_at: string;
}

interface StubPr {
  number: number;
  title: string;
  body: string;
  state: "open" | "closed" | "merged";
  mergeable: string;
  isDraft: boolean;
  /** base branch 名（GitHub API 準拠の baseRefName 相当）。 */
  base: string;
  /** head branch 参照。GitHub API 準拠の物理表現（短縮形式 branch 名 / fork の owner:branch）。 */
  head: string;
  /** gh pr view の statusCheckRollup 相当（CI 検査結果の模擬。省略時は検査なし）。 */
  statusCheckRollup?: Record<string, unknown>[];
  /** GitHub API 準拠の labels（{ name } 配列の要素名一覧）。 */
  labels?: string[];
}

interface StubRelease {
  id: number;
  tag_name: string;
  name: string | null;
  body: string;
  draft: boolean;
  prerelease: boolean;
  /** GitHub API 準拠の published_at。draft の間は欠落（未設定）。 */
  published_at?: string | null;
}

interface GithubStub {
  readonly exec: GhExec;
  readonly issues: StubIssue[];
  readonly comments: StubComment[];
  readonly prs: StubPr[];
  readonly releases: StubRelease[];
  readonly requests: string[];
  readonly patches: { readonly path: string; readonly body: Record<string, unknown> }[];
  /** true にすると comments 一覧 GET を 500 エラーにする（読み戻し失敗の注入用）。 */
  failCommentsList: boolean;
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

function releaseJson(release: StubRelease): Record<string, unknown> {
  return {
    id: release.id,
    tag_name: release.tag_name,
    name: release.name,
    body: release.body,
    draft: release.draft,
    prerelease: release.prerelease,
    // GitHub API 準拠: draft の間は published_at が null、公開後に時刻が入る。
    published_at: release.draft ? null : (release.published_at ?? "2026-10-20T00:00:00Z"),
    html_url: `https://example/r/${release.id}`,
  };
}

/** GitHub API 準拠の /pulls 一覧要素（state は大文字、merged は merged_at で識別、labels は { name } 配列）。 */
function prListJson(pr: StubPr): Record<string, unknown> {
  return {
    number: pr.number,
    title: pr.title,
    state: pr.state === "merged" ? "closed" : pr.state.toUpperCase(),
    merged_at: pr.state === "merged" ? "2026-10-20T00:00:00Z" : null,
    labels: (pr.labels ?? []).map((name) => ({ name })),
    html_url: `https://example/p/${pr.number}`,
  };
}

const NOT_FOUND = { status: 1, stdout: "", stderr: "gh: Not Found (HTTP 404)" };

function githubStub(init: {
  issues?: StubIssue[];
  comments?: StubComment[];
  prs?: StubPr[];
  releases?: StubRelease[];
}): GithubStub {
  const issues = init.issues ?? [];
  const comments = init.comments ?? [];
  const prs = init.prs ?? [];
  const releases = init.releases ?? [];
  const requests: string[] = [];
  const patches: { path: string; body: Record<string, unknown> }[] = [];
  const stub: GithubStub = {
    issues,
    comments,
    prs,
    releases,
    requests,
    patches,
    failCommentsList: false,
    exec: (_file, args) => {
      if (args[0] !== "api") {
        if (args[0] === "pr" && args[1] === "view") {
          const n = Number.parseInt(args[2] ?? "", 10);
          const pr = prs.find((p) => p.number === n);
          if (pr === undefined) return NOT_FOUND;
          requests.push(`pr view ${n}`);
          return {
            status: 0,
            stdout: JSON.stringify({
              number: pr.number,
              title: pr.title,
              body: pr.body,
              state: pr.state.toUpperCase(),
              mergeable: pr.mergeable,
              isDraft: pr.isDraft,
              baseRefName: pr.base,
              headRefName: pr.head,
              statusCheckRollup: pr.statusCheckRollup ?? [],
            }),
            stderr: "",
          };
        }
        return { status: 1, stdout: "", stderr: `stub: unexpected command ${args.join(" ")}` };
      }
      const method = args[1] === "-X" ? (args[2] as string) : "GET";
      const rawPath = args[1] === "-X" ? (args[3] as string) : (args[1] as string);
      const [path, query] = rawPath.split("?");
      const params = new URLSearchParams(query ?? "");
      requests.push(`${method} ${rawPath}`);
      const inputFlag = args.indexOf("--input");
      const inputBody = inputFlag >= 0
        ? (JSON.parse(fs.readFileSync(args[inputFlag + 1] as string, "utf8")) as Record<string, unknown>)
        : {};
      if (method !== "GET") {
        patches.push({ path: path ?? rawPath, body: inputBody });
      }

      if (path === "repos/owner/repo/issues" && method === "GET") {
        const stateFilter = params.get("state") ?? "all";
        const labelsFilter = (params.get("labels") ?? "")
          .split(",")
          .filter((l) => l.length > 0)
          .map((l) => decodeURIComponent(l));
        const perPage = Number.parseInt(params.get("per_page") ?? "100", 10);
        const page = Number.parseInt(params.get("page") ?? "1", 10);
        let filtered = issues.filter((i) => stateFilter === "all" || i.state === stateFilter);
        if (labelsFilter.length > 0) {
          filtered = filtered.filter((i) => labelsFilter.every((l) => i.labels.includes(l)));
        }
        const slice = filtered.slice((page - 1) * perPage, page * perPage);
        return { status: 0, stdout: JSON.stringify(slice.map(issueJson)), stderr: "" };
      }
      if (path === "search/issues" && method === "GET") {
        // search/issues の q 構文を模倣する（tokenized 照合は大文字小文字非区別の語照合で近似）。
        // is:pr 指定時は PR を対象とし、state は大文字表現へ写像する。
        const q = params.get("q") ?? "";
        const isPr = /(?:^| )is:pr(?:$| )/.test(q);
        const perPage = Number.parseInt(params.get("per_page") ?? "100", 10);
        const page = Number.parseInt(params.get("page") ?? "1", 10);
        const stateMatch = /(?:^| )state:(\S+)/.exec(q);
        const stateFilter = stateMatch?.[1];
        const labelMatches = [...q.matchAll(/label:(?:"([^"]+)"|(\S+))/g)].map((m) => m[1] ?? m[2] ?? "");
        const qualifierRe = /(?:^| )(?:repo:\S+|is:issue|is:pr|in:title|state:\S+|label:(?:"[^"]+"|\S+))(?=$| )/g;
        const terms = q.replace(qualifierRe, " ").trim().split(/\s+/).filter((t) => t.length > 0);
        const candidates: { number: number; title: string; state: string; labels: string[]; html_url: string }[] = isPr
          ? prs.map((p) => ({
              number: p.number,
              title: p.title,
              state: p.state,
              labels: p.labels ?? [],
              html_url: `https://example/p/${p.number}`,
            }))
          : issues.map((i) => ({
              number: i.number,
              title: i.title,
              state: i.state,
              labels: i.labels,
              html_url: `https://example/i/${i.number}`,
            }));
        const filtered = candidates.filter((i) => {
          if (stateFilter !== undefined && stateFilter !== "all" && i.state !== stateFilter) return false;
          if (!labelMatches.every((l) => i.labels.includes(l))) return false;
          return terms.every((t) => i.title.toLowerCase().includes(t.toLowerCase()));
        });
        const slice = filtered.slice((page - 1) * perPage, page * perPage);
        return {
          status: 0,
          stdout: JSON.stringify({ total_count: filtered.length, items: slice.map((i) => ({
            number: i.number,
            title: i.title,
            state: i.state.toUpperCase(),
            labels: i.labels.map((name) => ({ name })),
            html_url: i.html_url,
          })) }),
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
          return { status: 0, stdout: JSON.stringify(issueJson(issue)), stderr: "" };
        }
        return { status: 0, stdout: JSON.stringify(issueJson(issue)), stderr: "" };
      }
      const commentsOfMatch = /^repos\/owner\/repo\/issues\/(\d+)\/comments$/.exec(path ?? "");
      if (commentsOfMatch !== null && method === "GET") {
        if (stub.failCommentsList) {
          return { status: 1, stdout: "", stderr: "gh: Server Error (HTTP 500)" };
        }
        const n = Number.parseInt(commentsOfMatch[1] ?? "", 10);
        const perPage = Number.parseInt(params.get("per_page") ?? "100", 10);
        const page = Number.parseInt(params.get("page") ?? "1", 10);
        const list = comments.filter((c) => c.number === n);
        const slice = list.slice((page - 1) * perPage, page * perPage);
        return { status: 0, stdout: JSON.stringify(slice.map(commentJson)), stderr: "" };
      }
      if (commentsOfMatch !== null && method === "POST") {
        const n = Number.parseInt(commentsOfMatch[1] ?? "", 10);
        const comment: StubComment = {
          id: comments.length + 1,
          number: n,
          body: String(inputBody.body ?? ""),
          created_at: "2026-09-08T00:00:00Z",
          updated_at: "2026-09-08T00:00:00Z",
        };
        comments.push(comment);
        return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
      }
      const commentMatch = /^repos\/owner\/repo\/issues\/comments\/(\d+)$/.exec(path ?? "");
      if (commentMatch !== null) {
        const id = Number.parseInt(commentMatch[1] ?? "", 10);
        const comment = comments.find((c) => c.id === id);
        if (comment === undefined) return NOT_FOUND;
        if (method === "PATCH") {
          if (typeof inputBody.body === "string") comment.body = inputBody.body;
          comment.updated_at = "2026-09-08T01:00:00Z";
          return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
        }
        if (method === "DELETE") {
          comments.splice(comments.indexOf(comment), 1);
          // 204 No Content: 本文なし
          return { status: 0, stdout: "", stderr: "" };
        }
        return { status: 0, stdout: JSON.stringify(commentJson(comment)), stderr: "" };
      }
      const pullMatch = /^repos\/owner\/repo\/pulls\/(\d+)$/.exec(path ?? "");
      if (pullMatch !== null && method === "PATCH") {
        const n = Number.parseInt(pullMatch[1] ?? "", 10);
        const pr = prs.find((p) => p.number === n);
        if (pr === undefined) return NOT_FOUND;
        if (typeof inputBody.title === "string") pr.title = inputBody.title;
        if (typeof inputBody.body === "string") pr.body = inputBody.body;
        if (inputBody.state === "closed") pr.state = "closed";
        return {
          status: 0,
          stdout: JSON.stringify({
            number: n,
            html_url: `https://example/p/${n}`,
            state: pr.state.toUpperCase(),
          }),
          stderr: "",
        };
      }
      if (path === "repos/owner/repo/pulls" && method === "GET") {
        const stateFilter = params.get("state") ?? "all";
        const labelsFilter = (params.get("labels") ?? "")
          .split(",")
          .filter((l) => l.length > 0)
          .map((l) => decodeURIComponent(l));
        const perPage = Number.parseInt(params.get("per_page") ?? "100", 10);
        const page = Number.parseInt(params.get("page") ?? "1", 10);
        // GitHub API 準拠: closed 絞り込みは統合済み（merged）を含む。
        let filtered = prs.filter((p) => stateFilter === "all" || (stateFilter === "closed" ? p.state !== "open" : p.state === stateFilter));
        if (labelsFilter.length > 0) {
          filtered = filtered.filter((p) => labelsFilter.every((l) => (p.labels ?? []).includes(l)));
        }
        const slice = filtered.slice((page - 1) * perPage, page * perPage);
        return { status: 0, stdout: JSON.stringify(slice.map(prListJson)), stderr: "" };
      }
      if (path === "repos/owner/repo/pulls" && method === "POST") {
        const head = typeof inputBody.head === "string" ? inputBody.head : "";
        if (head.length === 0) {
          return { status: 1, stdout: "", stderr: "stub: pr create requires head" };
        }
        // GitHub API 準拠: head は送信値（短縮形式）を owner:branch の完全形式へ写像して保持する。
        const storedHead = head.includes(":") ? head : `owner:${head}`;
        const pr: StubPr = {
          number: prs.length + 1,
          title: typeof inputBody.title === "string" ? inputBody.title : "",
          body: typeof inputBody.body === "string" ? inputBody.body : "",
          state: "open",
          mergeable: "MERGEABLE",
          isDraft: false,
          base: typeof inputBody.base === "string" ? inputBody.base : "",
          head: storedHead,
        };
        prs.push(pr);
        return {
          status: 0,
          stdout: JSON.stringify({ number: pr.number, html_url: `https://example/p/${pr.number}` }),
          stderr: "",
        };
      }
      if (path === "repos/owner/repo/releases" && method === "GET") {
        const perPage = Number.parseInt(params.get("per_page") ?? "100", 10);
        const page = Number.parseInt(params.get("page") ?? "1", 10);
        const slice = releases.slice((page - 1) * perPage, page * perPage);
        return { status: 0, stdout: JSON.stringify(slice.map(releaseJson)), stderr: "" };
      }
      if (path === "repos/owner/repo/releases" && method === "POST") {
        if (inputBody.draft !== true) {
          return { status: 1, stdout: "", stderr: "stub: release create must be draft" };
        }
        if (typeof inputBody.tag_name !== "string" || inputBody.tag_name.length === 0) {
          return { status: 1, stdout: "", stderr: "stub: release create requires tag_name" };
        }
        if (releases.some((r) => r.tag_name === inputBody.tag_name)) {
          return { status: 1, stdout: "", stderr: `gh: tag already has an existing release (HTTP 422)` };
        }
        const release: StubRelease = {
          id: releases.length + 1,
          tag_name: inputBody.tag_name,
          name: typeof inputBody.name === "string" ? inputBody.name : null,
          body: typeof inputBody.body === "string" ? inputBody.body : "",
          draft: true,
          prerelease: inputBody.prerelease === true,
        };
        releases.push(release);
        return { status: 0, stdout: JSON.stringify(releaseJson(release)), stderr: "" };
      }
      const releaseByIdMatch = /^repos\/owner\/repo\/releases\/(\d+)$/.exec(path ?? "");
      if (releaseByIdMatch !== null && method === "PATCH") {
        const id = Number.parseInt(releaseByIdMatch[1] ?? "", 10);
        const release = releases.find((r) => r.id === id);
        if (release === undefined) return NOT_FOUND;
        // 公開は draft のみ変更する（タイトル・本文・prerelease は不変）。
        if (typeof inputBody.draft === "boolean" && release.draft && !inputBody.draft) {
          release.draft = false;
          release.published_at = "2026-10-20T01:00:00Z";
        }
        return { status: 0, stdout: JSON.stringify(releaseJson(release)), stderr: "" };
      }
      return { status: 1, stdout: "", stderr: `stub: unhandled ${method} ${rawPath}` };
    },
  };
  return stub;
}

async function runOp(
  exec: GhExec,
  tempDir: string,
  request: unknown,
  deps: { cwd?: string } = {},
): Promise<ReturnType<typeof runAgentdevGhOperation>> {
  const runner = createCliRunner({ repo: "owner/repo", tempDir, exec });
  const env = buildGhToolEnv({ repo: "owner/repo" }, { tempDir: () => tempDir }, runner);
  if (!env.ok) throw new Error("env build failed");
  return runAgentdevGhOperation(env.env, request, deps);
}

function trackingIssue(overrides: Partial<StubIssue> = {}): StubIssue {
  return {
    number: 8,
    title: "追跡",
    body: "B",
    state: "open",
    state_reason: null,
    labels: ["tracking", "priority"],
    ...overrides,
  };
}

describe("CliRunner + engine: issue_update の追跡軸保持（部分更新不変条件・TS-001）", () => {
  test("(a) labels のみ更新で追跡軸（role）が保持され Case 化しない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ issues: [trackingIssue()] });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_update",
      number: 8,
      labels: ["enhancement"],
    });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 8 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "enhancement"]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(b) title のみ更新で role と通常ラベルが保持される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ issues: [trackingIssue()] });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_update",
      number: 8,
      title: "更新後",
    });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 8 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.title).toBe("更新後");
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "priority"]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(c) body のみ更新で role と通常ラベルが保持される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ issues: [trackingIssue()] });
    const bodyFile = makeBodyFile("更新本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_update",
      number: 8,
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 8 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.body).toBe("更新本文");
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "priority"]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(d) labels に role 物理ラベルを含む要求は role 変更要求として tracking を付与する（role: case → tracking）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        {
          number: 13,
          title: "旧Case",
          body: "B",
          state: "open",
          state_reason: null,
          labels: ["bugfix", "maintenance"],
        },
      ],
    });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_update",
      number: 13,
      labels: ["tracking", "bugfix", "maintenance"],
    });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 13 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "bugfix", "maintenance"]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(e) role: tracking の labels 置換に role 物理ラベルが含まれる場合は重複なく単一付与される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ issues: [trackingIssue()] });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_update",
      number: 8,
      labels: ["tracking", "enhancement"],
    });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 8 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "enhancement"]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: issue_reopen の状態遷移（TS-002）", () => {
  test("クローズ済み追跡Issueの reopen は role と通常ラベルを保持し状態ラベルを再付与しない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        trackingIssue({
          number: 9,
          state: "closed",
          state_reason: "completed",
        }),
      ],
    });
    const result = await runOp(stub.exec, tempDir, { operation: "issue_reopen", number: 9 });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 9 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.state).toBe("open");
      expect(read.success.role).toBe("tracking");
      expect(read.success.labels).toEqual(["tracking", "priority"]);
    }
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/issues/9");
    expect(patch?.body.state).toBe("open");
    expect(patch?.body.labels).toBeUndefined();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("open 済み追跡Issueへの reopen 再実行は冪等に成功する（ラベル再構成なし）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        trackingIssue({
          number: 11,
          labels: ["tracking", "priority"],
        }),
      ],
    });
    const first = await runOp(stub.exec, tempDir, { operation: "issue_reopen", number: 11 });
    expect(first.ok).toBe(true);
    const second = await runOp(stub.exec, tempDir, { operation: "issue_reopen", number: 11 });
    expect(second.ok).toBe(true);
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/issues/11");
    expect(patch?.body.labels).toBeUndefined();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("Case Issue への reopen には追跡状態遷移を適用しない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        {
          number: 12,
          title: "Case",
          body: "B",
          state: "closed",
          state_reason: "completed",
          labels: ["bug"],
        },
      ],
    });
    const result = await runOp(stub.exec, tempDir, { operation: "issue_reopen", number: 12 });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 12 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "issue_read") {
      expect(read.success.role).toBe("case");
      expect(read.success.labels).toEqual(["bug"]);
    }
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/issues/12");
    expect(patch?.body.labels).toBeUndefined();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: 一覧完全性（TS-008 / TS-009）", () => {
  test("comment_list は35件フィクスチャで全件を返す（30件黙示切断なし）", async () => {
    const tempDir = makeTempDir();
    const comments: StubComment[] = Array.from({ length: 35 }, (_, i) => ({
      id: i + 1,
      number: 7,
      body: `コメント ${i + 1}`,
      created_at: "2026-09-08T00:00:00Z",
      updated_at: "2026-09-08T00:00:00Z",
    }));
    const stub = githubStub({ comments });
    const result = await runOp(stub.exec, tempDir, {
      operation: "comment_list",
      number: 7,
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "comment_list") {
      expect(result.success.comments.length).toBe(35);
      expect(result.success.comments[0]?.commentId).toBe("1");
      expect(result.success.comments[34]?.commentId).toBe("35");
      expect(result.success.comments[0]?.body).toBe("コメント 1");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("comment_list は複数ページ（100 + 30）を完全取得する", async () => {
    const tempDir = makeTempDir();
    const comments: StubComment[] = Array.from({ length: 130 }, (_, i) => ({
      id: i + 1,
      number: 7,
      body: `c${i + 1}`,
      created_at: "2026-09-08T00:00:00Z",
      updated_at: "2026-09-08T00:00:00Z",
    }));
    const stub = githubStub({ comments });
    const result = await runOp(stub.exec, tempDir, { operation: "comment_list", number: 7 });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "comment_list") {
      expect(result.success.comments.length).toBe(130);
    }
    expect(stub.requests.filter((r) => r.includes("/comments?")).length).toBe(2);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("comment_list は安全上限到達時に operation-failed を返す", async () => {
    const tempDir = makeTempDir();
    const comments: StubComment[] = Array.from({ length: 1001 }, (_, i) => ({
      id: i + 1,
      number: 7,
      body: `c${i + 1}`,
      created_at: "2026-09-08T00:00:00Z",
      updated_at: "2026-09-08T00:00:00Z",
    }));
    const stub = githubStub({ comments });
    const result = await runOp(stub.exec, tempDir, { operation: "comment_list", number: 7 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
      expect(result.failure.retryable).toBe(true);
      expect(result.failure.detail).toContain("safety page limit");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_list は安全上限到達時に再試行可能な失敗（operation-failed）を返す", async () => {
    const tempDir = makeTempDir();
    const issues: StubIssue[] = Array.from({ length: 1000 }, (_, i) => ({
      number: i + 1,
      title: `i${i + 1}`,
      body: "B",
      state: "open" as const,
      state_reason: null,
      labels: [],
    }));
    const stub = githubStub({ issues });
    const result = await runOp(stub.exec, tempDir, { operation: "issue_list" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
      expect(result.failure.retryable).toBe(true);
      expect(result.failure.detail).toContain("safety page limit");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_list は role フィルタ（tracking）をサーバ側絞り込みクエリへ推送する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        trackingIssue({ number: 1, labels: ["tracking"] }),
        trackingIssue({ number: 2, labels: ["tracking"] }),
        { number: 3, title: "case", body: "B", state: "open", state_reason: null, labels: ["bug"] },
      ],
    });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_list",
      role: "tracking",
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.map((i) => i.number)).toEqual([issueNumber(1), issueNumber(2)]);
    }
    expect(
      stub.requests.some((r) => r.includes("labels=tracking")),
    ).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("issue_list は複数ページ（150件 = 100 + 50）を完全取得する", async () => {
    const tempDir = makeTempDir();
    const issues: StubIssue[] = Array.from({ length: 150 }, (_, i) => ({
      number: i + 1,
      title: `i${i + 1}`,
      body: "B",
      state: "open" as const,
      state_reason: null,
      labels: [],
    }));
    const stub = githubStub({ issues });
    const result = await runOp(stub.exec, tempDir, { operation: "issue_list" });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.length).toBe(150);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: issue_list の search サーバ側推送（REQ-011-033 / TS-002）", () => {
  function requestQuery(request: string): string {
    const rawPath = request.slice("GET ".length);
    return new URLSearchParams(rawPath.split("?")[1] ?? "").get("q") ?? "";
  }

  test("search 指定時は search/issues へ推送され q に repo/is:issue/state/in:title/label が写像される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        trackingIssue({
          number: 1,
          title: "issue_list search pushdown",
          labels: ["tracking"],
        }),
        trackingIssue({
          number: 2,
          title: "無関係なタイトル",
          labels: ["tracking"],
        }),
      ],
    });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_list",
      role: "tracking",
      state: "open",
      search: "pushdown",
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.map((i) => i.number)).toEqual([issueNumber(1)]);
    }
    const searchRequests = stub.requests.filter((r) => r.startsWith("GET search/issues?"));
    expect(searchRequests.length).toBe(1);
    expect(stub.requests.some((r) => r.startsWith("GET repos/owner/repo/issues?"))).toBe(false);
    const q = requestQuery(searchRequests[0] ?? "");
    expect(q).toContain("repo:owner/repo");
    expect(q).toContain("is:issue");
    expect(q).toContain("state:open");
    expect(q).toContain("pushdown");
    expect(q).toContain("in:title");
    expect(q).toContain("label:tracking");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("search/issues 応答の title が検索語を大文字小文字違いで含む項目もクライアント側フィルタなしで返る", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        {
          number: 1,
          title: "Custom Tool CONTRACTS update",
          body: "B",
          state: "open",
          state_reason: null,
          labels: [],
        },
      ],
    });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_list",
      search: "contract",
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.map((i) => i.number)).toEqual([issueNumber(1)]);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("search 経路も複数ページ（150件 = 100 + 50）を完全取得する", async () => {
    const tempDir = makeTempDir();
    const issues: StubIssue[] = Array.from({ length: 150 }, (_, i) => ({
      number: i + 1,
      title: `pushdown target ${i + 1}`,
      body: "B",
      state: "open" as const,
      state_reason: null,
      labels: [],
    }));
    const stub = githubStub({ issues });
    const result = await runOp(stub.exec, tempDir, {
      operation: "issue_list",
      search: "pushdown",
    });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.length).toBe(150);
    }
    expect(stub.requests.filter((r) => r.startsWith("GET search/issues?")).length).toBe(2);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("search 未指定時は従来どおり list 系クエリの完全走査で search/issues を呼ばない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        { number: 1, title: "pushdown target", body: "B", state: "open", state_reason: null, labels: [] },
      ],
    });
    const result = await runOp(stub.exec, tempDir, { operation: "issue_list" });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_list") {
      expect(result.success.issues.length).toBe(1);
    }
    expect(stub.requests.some((r) => r.startsWith("GET repos/owner/repo/issues?"))).toBe(true);
    expect(stub.requests.some((r) => r.startsWith("GET search/issues?"))).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: pr_update と pr_read（TS-010 / TS-011）", () => {
  function stubPr(): StubPr {
    return {
      number: 9,
      title: "旧タイトル",
      body: "旧本文",
      state: "open",
      mergeable: "MERGEABLE",
      isDraft: false,
      base: "main",
      head: "owner:feature/x",
    };
  }

  test("(a) title のみ更新: 未指定の body は保持される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ prs: [stubPr()] });
    const result = await runOp(stub.exec, tempDir, {
      operation: "pr_update",
      number: 9,
      title: "新タイトル",
    });
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "pr_read", number: 9 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "pr_read") {
      expect(read.success.title).toBe("新タイトル");
      expect(read.success.body).toBe("旧本文");
    }
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/pulls/9");
    expect(patch?.body).toEqual({ title: "新タイトル" });
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(b) body のみ更新: 未指定の title は保持される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ prs: [stubPr()] });
    const bodyFile = makeBodyFile("新本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "pr_update",
      number: 9,
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "pr_read", number: 9 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "pr_read") {
      expect(read.success.title).toBe("旧タイトル");
      expect(read.success.body).toBe("新本文");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("(c) title と body の両方を更新すると両方が反映される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ prs: [stubPr()] });
    const bodyFile = makeBodyFile("新本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "pr_update",
      number: 9,
      title: "新タイトル",
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    const read = await runOp(stub.exec, tempDir, { operation: "pr_read", number: 9 });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "pr_read") {
      expect(read.success.title).toBe("新タイトル");
      expect(read.success.body).toBe("新本文");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_mergeable は単一読取の正規化結果（UNKNOWN 含む）を返し、連続読取値変化だけで失敗しない", async () => {
    const tempDir = makeTempDir();
    const pr = stubPr();
    pr.mergeable = "UNKNOWN";
    const stub = githubStub({ prs: [pr] });
    const first = await runOp(stub.exec, tempDir, { operation: "pr_mergeable", number: 9 });
    expect(first.ok).toBe(true);
    if (first.ok && first.success.operation === "pr_mergeable") {
      expect(first.success.mergeable).toBe("UNKNOWN");
    }
    pr.mergeable = "MERGEABLE";
    const second = await runOp(stub.exec, tempDir, { operation: "pr_mergeable", number: 9 });
    expect(second.ok).toBe(true);
    if (second.ok && second.success.operation === "pr_mergeable") {
      expect(second.success.mergeable).toBe("MERGEABLE");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: pr_create 読戻し照合3項目（base・head・body 一致必須・TS-002）", () => {
  /** pr_create の POST 成功直後にスタブ PR へ不一致値を注入する（読戻し照合の不一致再現用）。 */
  function stubWithTamper(tamper: (pr: StubPr) => void): GithubStub {
    const stub = githubStub({ prs: [] });
    const innerExec = stub.exec;
    const exec: GhExec = (file, args) => {
      const r = innerExec(file, args);
      const isPrCreate =
        args[0] === "api" && args[1] === "-X" && args[2] === "POST" &&
        args[3] === "repos/owner/repo/pulls";
      if (isPrCreate && r.status === 0) {
        const pr = stub.prs[0];
        if (pr !== undefined) tamper(pr);
      }
      return r;
    };
    return { ...stub, exec };
  }

  async function createPr(exec: GhExec, tempDir: string): Promise<ReturnType<typeof runAgentdevGhOperation>> {
    const bodyFile = makeBodyFile("PR 本文");
    return runOp(exec, tempDir, {
      operation: "pr_create",
      title: "P",
      body_file: bodyFile,
      base: "main",
      head: "feature/x",
      number: 7,
    }, bodyFileDeps(bodyFile));
  }

  test("3項目すべて一致（head は短縮形式送信 → owner:branch 読戻し）で成功する（偽陰性なし）", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper(() => {});
    const result = await createPr(stub.exec, tempDir);
    expect(result.ok).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("head を owner:branch 完全形式で送信しても正規化で成功する（物理表現の偽陽性なし）", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper(() => {});
    const bodyFile = makeBodyFile("PR 本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "pr_create",
      title: "P",
      body_file: bodyFile,
      base: "main",
      head: "owner:feature/x",
      number: 7,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("base の読戻し不一致は成功確認を拒否する（verification-incomplete）", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper((pr) => { pr.base = "develop"; });
    const result = await createPr(stub.exec, tempDir);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("verification-incomplete");
      expect(stub.prs[0]?.base).toBe("develop");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("head の読戻し不一致（別 branch・正規化後も不一致）は成功確認を拒否する", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper((pr) => { pr.head = "owner:other-branch"; });
    const result = await createPr(stub.exec, tempDir);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("verification-incomplete");
      expect(stub.prs[0]?.head).toBe("owner:other-branch");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("body の読戻し不一致は成功確認を拒否する", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper((pr) => { pr.body = "改変本文"; });
    const result = await createPr(stub.exec, tempDir);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("verification-incomplete");
      expect(stub.prs[0]?.body).toBe("改変本文");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("body は末尾改行と CRLF の物理差異を正規化して比較する", async () => {
    const tempDir = makeTempDir();
    const stub = stubWithTamper((pr) => { pr.body = "PR 本文\r\n\r\n"; });
    const result = await createPr(stub.exec, tempDir);
    expect(result.ok).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("runner の取得情報が3項目（baseRefName・headRefName・body）を含む", async () => {
    const tempDir = makeTempDir();
    let requestedFields = "";
    const { exec } = fakeExec((call) => {
      const inputFlag = call.args.indexOf("--input");
      if (inputFlag >= 0) {
        return {
          status: 0,
          stdout: JSON.stringify({ number: 1, html_url: "https://example/p/1" }),
          stderr: "",
        };
      }
      const jsonFlag = call.args.indexOf("--json");
      if (jsonFlag >= 0) requestedFields = String(call.args[jsonFlag + 1] ?? "");
      return {
        status: 0,
        stdout: JSON.stringify({
          number: 1,
          title: "P",
          body: "PR 本文",
          state: "OPEN",
          mergeable: "MERGEABLE",
          isDraft: false,
          baseRefName: "main",
          headRefName: "owner:feature/x",
          statusCheckRollup: [],
        }),
        stderr: "",
      };
    });
    const result = await createPr(exec, tempDir);
    expect(result.ok).toBe(true);
    expect(requestedFields).toContain("title");
    expect(requestedFields).toContain("body");
    expect(requestedFields).toContain("baseRefName");
    expect(requestedFields).toContain("headRefName");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("取得情報（base・head・createBody）を欠く読戻しは検証未了として成功を返さない（fail-closed）", async () => {
    const tempDir = makeTempDir();
    const { exec } = fakeExec((call) => {
      const inputFlag = call.args.indexOf("--input");
      if (inputFlag >= 0) {
        return {
          status: 0,
          stdout: JSON.stringify({ number: 1, html_url: "https://example/p/1" }),
          stderr: "",
        };
      }
      return {
        status: 0,
        stdout: JSON.stringify({
          number: 1,
          title: "P",
          body: "PR 本文",
          state: "OPEN",
          mergeable: "MERGEABLE",
          isDraft: false,
          statusCheckRollup: [],
        }),
        stderr: "",
      };
    });
    const result = await createPr(exec, tempDir);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("verification-incomplete");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: Comment CRUD（TS-012 / TS-014）", () => {
  test("comment_create は commentId を文字列で返し、クローズ済み Issue でも本文照合で成功する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      issues: [
        { number: 7, title: "T", body: "B", state: "closed", state_reason: "completed", labels: [] },
      ],
    });
    const bodyFile = makeBodyFile("追加コメント");
    const result = await runOp(stub.exec, tempDir, {
      operation: "comment_create",
      number: 7,
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "comment_create") {
      expect(result.success.commentId).toBe("1");
      expect(result.success.url).toBe("https://example/c/1");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("comment_update は commentId で対象を更新し読み戻しで本文を確認する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      comments: [
        { id: 101, number: 7, body: "元本文", created_at: "2026-09-08T00:00:00Z", updated_at: "2026-09-08T00:00:00Z" },
      ],
    });
    const bodyFile = makeBodyFile("本文修正");
    const result = await runOp(stub.exec, tempDir, {
      operation: "comment_update",
      commentId: "101",
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    expect(stub.comments[0]?.body).toBe("本文修正");
    expect(
      stub.patches.some((p) => p.path === "repos/owner/repo/issues/comments/101"),
    ).toBe(true);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("comment_delete は対象コメントの不在を確認して成功する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      comments: [
        { id: 101, number: 7, body: "削除対象", created_at: "2026-09-08T00:00:00Z", updated_at: "2026-09-08T00:00:00Z" },
        { id: 102, number: 7, body: "残存", created_at: "2026-09-08T00:00:00Z", updated_at: "2026-09-08T00:00:00Z" },
      ],
    });
    const result = await runOp(stub.exec, tempDir, {
      operation: "comment_delete",
      commentId: "101",
    });
    expect(result.ok).toBe(true);
    expect(stub.comments.map((c) => c.id)).toEqual([102]);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("Comment WRITE 成功後に読み戻し（comment_list）のみ失敗する場合は verification-incomplete", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({ issues: [trackingIssue({ number: 7 })] });
    const bodyFile = makeBodyFile("本文");
    const created = await runOp(stub.exec, tempDir, {
      operation: "comment_create",
      number: 7,
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(created.ok).toBe(true);
    stub.failCommentsList = true;
    const secondBodyFile = makeBodyFile("本文2");
    const second = await runOp(stub.exec, tempDir, {
      operation: "comment_create",
      number: 7,
      body_file: secondBodyFile,
    }, bodyFileDeps(secondBodyFile));
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.failure.kind).toBe("verification-incomplete");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("存在しない commentId への comment_update は operation-failed（invalid-input とならない）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const bodyFile = makeBodyFile("本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "comment_update",
      commentId: "999",
      body_file: bodyFile,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("operation-failed");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("存在しない Issue 番号への issue_read は operation-failed（invalid-input とならない）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const result = await runOp(stub.exec, tempDir, { operation: "issue_read", number: 999 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("operation-failed");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("HTTP 422 相当の gh 失敗は operation-failed に分類される", async () => {
    const tempDir = makeTempDir();
    const { exec } = fakeExec(() => ({
      status: 1,
      stdout: "",
      stderr: "gh: Validation Failed (HTTP 422)",
    }));
    const reply = await run(exec, tempDir, { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) {
      expect(reply.failureClass).toBe("operation-failed");
      expect(reply.exitCode).toBe(1);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("Tool/runner 異常（gh 起動失敗）は enforcement-crashed に分類される", async () => {
    const tempDir = makeTempDir();
    const { exec } = fakeExec(() => ({ status: null, stdout: "", stderr: "" }));
    const reply = await run(exec, tempDir, { operation: "issue_read", args: { number: 5 } });
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("enforcement-crashed");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: Release 操作（draft 固定・一覧読取・読み戻し）", () => {
  test("release_create は常に draft: true を GitHub API へ投入し読み戻しで draft と prerelease を確認する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const bodyFile = makeBodyFile("リリースノート本文");
    const result = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v4.0.0-rc.1",
      title: "v4.0.0-rc.1",
      body_file: bodyFile,
      prerelease: true,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(true);
    const created = stub.patches.find((p) => p.path === "repos/owner/repo/releases");
    expect(created).toBeDefined();
    expect(created?.body.draft).toBe(true);
    expect(created?.body.prerelease).toBe(true);
    expect(created?.body.tag_name).toBe("v4.0.0-rc.1");
    expect(stub.releases).toHaveLength(1);
    expect(stub.releases[0]?.draft).toBe(true);
    if (result.ok && result.success.operation === "release_create") {
      expect(result.success.draft).toBe(true);
      expect(result.success.prerelease).toBe(true);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_create の読み戻しで draft が解除されていた場合は verification-incomplete", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const innerExec = stub.exec;
    const unwrappedExec: GhExec = (file, args) => {
      const r = innerExec(file, args);
      const isReleaseList = args.includes("repos/owner/repo/releases?per_page=100&page=1");
      if (r.status === 0 && isReleaseList) {
        const payload = JSON.parse(r.stdout) as Record<string, unknown>[];
        for (const entry of payload) {
          if (entry.tag_name === "v1.2.3") entry.draft = false;
        }
        return { ...r, stdout: JSON.stringify(payload) };
      }
      return r;
    };
    const bodyFile = makeBodyFile("b");
    const result = await runOp(unwrappedExec, tempDir, {
      operation: "release_create",
      tagName: "v1.2.3",
      title: "t",
      body_file: bodyFile,
      prerelease: false,
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("verification-incomplete");
      expect(result.failure.retryable).toBe(false);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_list は draft を含む全 Release をタグ対応付きで正規化して返す", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      releases: [
        { id: 3, tag_name: "v2.0.0", name: "v2.0.0", body: "b3", draft: false, prerelease: false },
        { id: 1, tag_name: "v1.0.0", name: null, body: "b1", draft: false, prerelease: false },
        { id: 4, tag_name: "v4.0.0-rc.2", name: "v4.0.0-rc.2", body: "b4", draft: true, prerelease: true },
      ],
    });
    const result = await runOp(stub.exec, tempDir, { operation: "release_list" });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "release_list") {
      expect(result.success.releases).toHaveLength(3);
      const tags = result.success.releases.map((r) => r.tagName);
      expect(tags).toContain("v2.0.0");
      expect(tags).toContain("v1.0.0");
      expect(tags).toContain("v4.0.0-rc.2");
      const rc = result.success.releases.find((r) => r.tagName === "v4.0.0-rc.2");
      expect(rc?.draft).toBe(true);
      expect(rc?.prerelease).toBe(true);
      const untitled = result.success.releases.find((r) => r.tagName === "v1.0.0");
      expect(untitled?.title).toBe("");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_read はタグ対応の Release を返し、対応不在は operation-failed", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      releases: [
        { id: 1, tag_name: "v1.0.0", name: "v1.0.0", body: "b", draft: false, prerelease: false },
      ],
    });
    const found = await runOp(stub.exec, tempDir, {
      operation: "release_read",
      tagName: "v1.0.0",
    });
    expect(found.ok).toBe(true);
    if (found.ok && found.success.operation === "release_read") {
      expect(found.success.tagName).toBe("v1.0.0");
      expect(found.success.draft).toBe(false);
    }
    const missing = await runOp(stub.exec, tempDir, {
      operation: "release_read",
      tagName: "v9.9.9",
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.failure.kind).toBe("operation-failed");
      expect(missing.failure.retryable).toBe(true);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("同一タグへの release_create 再試行（既存 Release 重複）は operation-failed", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const firstBodyFile = makeBodyFile("b");
    const first = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v1.2.3",
      title: "t",
      body_file: firstBodyFile,
      prerelease: false,
    }, bodyFileDeps(firstBodyFile));
    expect(first.ok).toBe(true);
    const duplicateBodyFile = makeBodyFile("b");
    const duplicate = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v1.2.3",
      title: "t",
      body_file: duplicateBodyFile,
      prerelease: false,
    }, bodyFileDeps(duplicateBodyFile));
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.failure.kind).toBe("operation-failed");
    expect(stub.releases).toHaveLength(1);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish は draft Release の解除と読み戻し（draft=false・publishedAt）を確認する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const bodyFile = makeBodyFile("リリースノート");
    const created = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v5.1.5",
      title: "v5.1.5",
      body_file: bodyFile,
      prerelease: false,
    }, bodyFileDeps(bodyFile));
    expect(created.ok).toBe(true);
    const publish = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v5.1.5",
      approvalBasis: "HITL 質問 ID: Q-1、回答の記録参照: Q-1-answer",
    });
    expect(publish.ok).toBe(true);
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/releases/1");
    expect(patch).toBeDefined();
    expect(patch?.body.draft).toBe(false);
    if (publish.ok && publish.success.operation === "release_publish") {
      expect(publish.success.draft).toBe(false);
      expect(publish.success.alreadyPublished).toBe(false);
      expect(publish.success.publishedAt.length).toBeGreaterThan(0);
      expect(publish.success.prerelease).toBe(false);
      expect(publish.success.title).toBe("v5.1.5");
      expect(publish.success.body).toBe("リリースノート");
    }
    const read = await runOp(stub.exec, tempDir, { operation: "release_read", tagName: "v5.1.5" });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "release_read") {
      expect(read.success.draft).toBe(false);
      expect(read.success.publishedAt).not.toBeNull();
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish は already-published（draft=false）検出時に副操作を実行せず alreadyPublished を報告する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      releases: [
        { id: 1, tag_name: "v1.0.0", name: "v1.0.0", body: "b", draft: false, prerelease: false, published_at: "2026-10-01T00:00:00Z" },
      ],
    });
    const publish = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v1.0.0",
      approvalBasis: "HITL 質問 ID: Q-2、回答の記録参照: Q-2-answer",
    });
    expect(publish.ok).toBe(true);
    const patch = stub.patches.find((p) => p.path === "repos/owner/repo/releases/1");
    expect(patch).toBeUndefined();
    if (publish.ok && publish.success.operation === "release_publish") {
      expect(publish.success.alreadyPublished).toBe(true);
      expect(publish.success.draft).toBe(false);
      expect(publish.success.publishedAt).toBe("2026-10-01T00:00:00Z");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish の副作用は対象 Release の draft 解除に限られ、他の Release と RC タグの prerelease は不変", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const rcBodyFile = makeBodyFile("rc 本文");
    const createRc = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v6.0.0-rc.1",
      title: "v6.0.0-rc.1",
      body_file: rcBodyFile,
      prerelease: true,
    }, bodyFileDeps(rcBodyFile));
    expect(createRc.ok).toBe(true);
    const targetBodyFile = makeBodyFile("対象本文");
    const target = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v5.1.6",
      title: "v5.1.6",
      body_file: targetBodyFile,
      prerelease: false,
    }, bodyFileDeps(targetBodyFile));
    expect(target.ok).toBe(true);
    const before = await runOp(stub.exec, tempDir, { operation: "release_list" });
    expect(before.ok).toBe(true);
    const beforeRc = before.ok && before.success.operation === "release_list"
      ? before.success.releases.find((r) => r.tagName === "v6.0.0-rc.1")
      : undefined;

    const publish = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v5.1.6",
      approvalBasis: "HITL 質問 ID: Q-3、回答の記録参照: Q-3-answer",
    });
    expect(publish.ok).toBe(true);

    const after = await runOp(stub.exec, tempDir, { operation: "release_list" });
    expect(after.ok).toBe(true);
    if (after.ok && after.success.operation === "release_list") {
      const rc = after.success.releases.find((r) => r.tagName === "v6.0.0-rc.1");
      expect(rc).toEqual(beforeRc);
      const published = after.success.releases.find((r) => r.tagName === "v5.1.6");
      expect(published?.draft).toBe(false);
      expect(published?.prerelease).toBe(false);
      expect(published?.title).toBe("v5.1.6");
    }
    const afterTargetRead = await runOp(stub.exec, tempDir, { operation: "release_read", tagName: "v5.1.6" });
    expect(afterTargetRead.ok).toBe(true);
    if (afterTargetRead.ok && afterTargetRead.success.operation === "release_read") {
      expect(afterTargetRead.success.body).toBe("対象本文");
      expect(afterTargetRead.success.prerelease).toBe(false);
      expect(afterTargetRead.success.title).toBe("v5.1.6");
    }
    const patchPaths = stub.patches.filter((p) => p.path.startsWith("repos/owner/repo/releases/"));
    expect(patchPaths).toHaveLength(1);
    expect(patchPaths[0]?.path).toBe("repos/owner/repo/releases/2");
    expect(patchPaths[0]?.body.draft).toBe(false);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish は同一タグの重複 Release を検出した場合に副操作を実行せず失敗する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      releases: [
        { id: 1, tag_name: "v1.2.3", name: "v1.2.3", body: "a", draft: true, prerelease: false },
        { id: 2, tag_name: "v1.2.3", name: "v1.2.3", body: "b", draft: false, prerelease: false, published_at: "2026-10-01T00:00:00Z" },
      ],
    });
    const publish = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v1.2.3",
      approvalBasis: "HITL 質問 ID: Q-5、回答の記録参照: Q-5-answer",
    });
    expect(publish.ok).toBe(false);
    if (!publish.ok) {
      expect(publish.failure.kind).toBe("operation-failed");
      expect(publish.failure.detail).toContain("duplicate releases found for tag v1.2.3");
    }
    expect(stub.patches).toHaveLength(0);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish の対象が RC（prerelease=true）の場合も draft 解除のみで prerelease は維持される", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const rcBodyFile = makeBodyFile("rc 本文");
    const created = await runOp(stub.exec, tempDir, {
      operation: "release_create",
      tagName: "v6.0.0-rc.1",
      title: "v6.0.0-rc.1",
      body_file: rcBodyFile,
      prerelease: true,
    }, bodyFileDeps(rcBodyFile));
    expect(created.ok).toBe(true);
    const publish = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v6.0.0-rc.1",
      approvalBasis: "HITL 質問 ID: Q-6、回答の記録参照: Q-6-answer",
    });
    expect(publish.ok).toBe(true);
    if (publish.ok && publish.success.operation === "release_publish") {
      expect(publish.success.draft).toBe(false);
      expect(publish.success.prerelease).toBe(true);
      expect(publish.success.title).toBe("v6.0.0-rc.1");
      expect(publish.success.body).toBe("rc 本文");
      expect(publish.success.publishedAt.length).toBeGreaterThan(0);
    }
    const read = await runOp(stub.exec, tempDir, { operation: "release_read", tagName: "v6.0.0-rc.1" });
    expect(read.ok).toBe(true);
    if (read.ok && read.success.operation === "release_read") {
      expect(read.success.draft).toBe(false);
      expect(read.success.prerelease).toBe(true);
      expect(read.success.publishedAt).not.toBeNull();
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("release_publish の対象タグ不在と承認根拠欠如は engine 経由で invalid-input または operation-failed", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({});
    const missingBasis = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v1.0.0",
    });
    expect(missingBasis.ok).toBe(false);
    if (!missingBasis.ok) {
      expect(missingBasis.failure.kind).toBe("invalid-input");
    }
    const missingTarget = await runOp(stub.exec, tempDir, {
      operation: "release_publish",
      tagName: "v9.9.9",
      approvalBasis: "HITL 質問 ID: Q-4、回答の記録参照: Q-4-answer",
    });
    expect(missingTarget.ok).toBe(false);
    if (!missingTarget.ok) {
      expect(missingTarget.failure.kind).toBe("operation-failed");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});

describe("CliRunner + engine: pr_close と pr_list と pr_read の CI 検査結果（22操作カタログ拡充）", () => {
  test("pr_close は統合せずに閉じ（state=closed の PATCH のみ）読み戻し確認の上成功する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [{ number: 12, title: "P", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "feature/x" }],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_close", number: 12 });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_close") {
      expect(res.success.number).toBe(prNumber(12));
      expect(res.success.state).toBe("closed");
    }
    // 副作用の写像: PATCH は state のみを含み、merge を誘発しない。
    const closePatch = stub.patches.find((p) => p.path === "repos/owner/repo/pulls/12");
    expect(closePatch).toBeDefined();
    expect(closePatch?.body).toEqual({ state: "closed" });
    expect(stub.requests.some((r) => r.includes("pulls/12/merge"))).toBe(false);
    // 副作用後の読み戻し（gh pr view）が実行されている。
    expect(stub.requests.filter((r) => r.startsWith("pr view")).length).toBeGreaterThan(0);
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_close の読み戻しで state が closed 以外（PATCH 応答も含む）の場合は成功を返さない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [{ number: 12, title: "P", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "feature/x" }],
    });
    // 偽実装: PATCH を握りつぶして閉じさせない（閉じた後の読み戻しが open を返す反例）。
    const stubExec: GhExec = (file, args) => {
      const raw = stub.exec(file, args);
      const isPatch = args.includes("-X") && args.includes("PATCH") && args.some((a) => typeof a === "string" && a.endsWith("/pulls/12"));
      if (isPatch) {
        return { status: 0, stdout: JSON.stringify({ number: 12, html_url: "https://example/p/12", state: "OPEN" }), stderr: "" };
      }
      return raw;
    };
    const res = await runOp(stubExec, tempDir, { operation: "pr_close", number: 12 });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.failure.kind).toBe("operation-failed");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_read の statusCheckRollup は検査名と状態と結論の組合せごとに成功・失敗・保留へ正規化し取りこぼさない", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [{
        number: 3,
        title: "P",
        body: "B",
        state: "open",
        mergeable: "MERGEABLE",
        isDraft: false,
        base: "main",
        head: "feature/x",
        statusCheckRollup: [
          { __typename: "CheckRun", name: "unit", status: "COMPLETED", conclusion: "SUCCESS" },
          { __typename: "CheckRun", name: "lint", status: "COMPLETED", conclusion: "FAILURE" },
          { __typename: "CheckRun", name: "deploy", status: "IN_PROGRESS", conclusion: null },
          { __typename: "CheckRun", name: "build", status: "QUEUED", conclusion: null },
          { __typename: "CheckRun", name: "skip-step", status: "COMPLETED", conclusion: "SKIPPED" },
          { __typename: "CheckRun", name: "neutral", status: "COMPLETED", conclusion: "NEUTRAL" },
          { __typename: "CheckRun", name: "timeout", status: "COMPLETED", conclusion: "TIMED_OUT" },
          { __typename: "CheckRun", name: "unknown", status: "COMPLETED", conclusion: "FUTURE_CONCLUSION" },
          { __typename: "StatusContext", context: "ci/travis", state: "SUCCESS" },
          { __typename: "StatusContext", context: "ci/expected", state: "EXPECTED" },
          { __typename: "StatusContext", context: "ci/pending", state: "PENDING" },
          { __typename: "StatusContext", context: "ci/failure", state: "FAILURE" },
          { __typename: "StatusContext", context: "ci/error", state: "ERROR" },
          { __typename: "StatusContext", context: "ci/unknown", state: "FUTURE_STATE" },
        ],
      }],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_read", number: 3 });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_read") {
      expect(res.success.checks).toEqual([
        { name: "unit", conclusion: "success" },
        { name: "lint", conclusion: "failure" },
        { name: "deploy", conclusion: "pending" },
        { name: "build", conclusion: "pending" },
        { name: "skip-step", conclusion: "success" },
        { name: "neutral", conclusion: "success" },
        { name: "timeout", conclusion: "failure" },
        { name: "unknown", conclusion: "failure" },
        { name: "ci/travis", conclusion: "success" },
        { name: "ci/expected", conclusion: "pending" },
        { name: "ci/pending", conclusion: "pending" },
        { name: "ci/failure", conclusion: "failure" },
        { name: "ci/error", conclusion: "failure" },
        { name: "ci/unknown", conclusion: "failure" },
      ]);
      expect(res.success.checksSummary).toBe("failed");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("statusCheckRollup が空の場合は検査なし（一覧は空、集約は none）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [{ number: 4, title: "P", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "feature/x" }],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_read", number: 4 });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_read") {
      expect(res.success.checks).toEqual([]);
      expect(res.success.checksSummary).toBe("none");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_list は複数ページ（150件 = 100 + 50）を完全取得する", async () => {
    const tempDir = makeTempDir();
    const prs = Array.from({ length: 150 }, (_, i) => ({
      number: i + 1,
      title: `P${i + 1}`,
      body: "B",
      state: i === 149 ? ("merged" as const) : ("open" as const),
      mergeable: "MERGEABLE",
      isDraft: false,
      base: "main",
      head: `feature/${i + 1}`,
    }));
    const stub = githubStub({ prs });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_list" });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_list") {
      expect(res.success.pullRequests.length).toBe(150);
      expect(res.success.pullRequests[0]?.number).toBe(prNumber(1));
      expect(res.success.pullRequests[149]?.state).toBe("merged");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_list は安全上限到達時に再試行可能な失敗（operation-failed）を返し途中までの一覧を成功にしない", async () => {
    const tempDir = makeTempDir();
    const prs = Array.from({ length: 1000 }, (_, i) => ({
      number: i + 1,
      title: `P${i + 1}`,
      body: "B",
      state: "open" as const,
      mergeable: "MERGEABLE",
      isDraft: false,
      base: "main",
      head: `feature/${i + 1}`,
    }));
    const stub = githubStub({ prs });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_list" });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.failure.kind).toBe("operation-failed");
      expect(res.failure.retryable).toBe(true);
      expect(res.failure.detail).toContain("safety page limit");
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_list は state 絞り込み（closed）をサーバ側へ推送し、統合済みを含む一覧を返す", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [
        { number: 1, title: "open は除外", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "f/1" },
        { number: 2, title: "closed", body: "B", state: "closed", mergeable: "UNKNOWN", isDraft: false, base: "main", head: "f/2" },
        { number: 3, title: "merged", body: "B", state: "merged", mergeable: "UNKNOWN", isDraft: false, base: "main", head: "f/3" },
      ],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_list", state: "closed" });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_list") {
      expect(res.success.pullRequests.map((p) => p.number)).toEqual([prNumber(2), prNumber(3)]);
      expect(res.success.pullRequests.map((p) => p.state)).toEqual(["closed", "merged"]);
    }
    const listRequest = stub.requests.find((r) => r.startsWith("GET repos/owner/repo/pulls"));
    expect(listRequest).toContain("state=closed");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_list は labels 絞り込みをサーバ側へ推送する", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [
        { number: 1, title: "no label", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "f/1" },
        { number: 2, title: "with bug", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "f/2", labels: ["bug"] },
      ],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_list", labels: ["bug"] });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_list") {
      expect(res.success.pullRequests.map((p) => p.number)).toEqual([prNumber(2)]);
    }
    const listRequest = stub.requests.find((r) => r.startsWith("GET repos/owner/repo/pulls"));
    expect(decodeURIComponent(listRequest ?? "")).toContain("labels=bug");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  test("pr_list は search を search/issues へ推送する（is:pr・in:title）", async () => {
    const tempDir = makeTempDir();
    const stub = githubStub({
      prs: [
        { number: 1, title: "fix CI の検討", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "f/1" },
        { number: 2, title: "無関係", body: "B", state: "open", mergeable: "MERGEABLE", isDraft: false, base: "main", head: "f/2" },
      ],
    });
    const res = await runOp(stub.exec, tempDir, { operation: "pr_list", search: "CI" });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_list") {
      expect(res.success.pullRequests.map((p) => p.number)).toEqual([prNumber(1)]);
    }
    const searchRequest = stub.requests.find((r) => r.startsWith("GET search/issues"));
    expect(decodeURIComponent(searchRequest ?? "")).toContain("is:pr");
    expect(decodeURIComponent(searchRequest ?? "")).toContain("in:title");
    fs.rmSync(tempDir, { recursive: true, force: true });
  });
});
