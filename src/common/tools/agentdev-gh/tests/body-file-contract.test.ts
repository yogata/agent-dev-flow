//
// body・body_file 本文契約の engine テスト（TS-001 / TS-003 / TS-004 / TS-007 / TS-008 相当）。
//
// 4 create 操作（issue_create、pr_create、comment_create、release_create）の文字列本文
// （body）の要求は受理され、読み戻し照合（VERIFY）を通過して成功する。body と body_file
// は排他選択であり、両方の指定・両方の欠落は副作用発生前に invalid-input で拒否される
// （runner は呼ばれない）。文字列本文はメイン repo root 配下の .agentdev/tmp/ へ一時
// ファイルとして書き込まれ、成功・実行失敗・検証失敗のすべての終了後に残らない。更新系
// 3 操作（issue_update、pr_update、comment_update）の文字列本文要求は契約外フィールドと
// して拒否される。本文ファイルのパス境界（作業ツリーのルート配下・メイン repo root 配下の
// .agentdev/tmp/）と読取条件（不在・ディレクトリ・BOM・不正バイト列）を検証する。成功結果
// の bodySha256 は正規化後本文の sha256 として独立計算で照合し、読み取り操作の
// body_out_file 指定時は成功結果から本文全文が除去され、出力ファイルへ LF 正規化済み本文が
// 書き込まれること、書込み失敗は operation-failed として成功扱いにならないことを検証する。
//

import { afterAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { buildGhToolEnv } from "../engine.ts";
import { runAgentdevGhOperation } from "../index.ts";
import type { CloseAcceptanceIo } from "../close-acceptance.ts";
import type { GhRunner, GhRunnerReply, GhRunnerRequest } from "../runner.ts";

const VALID_CONFIG = { repo: "owner/repo" };

const okProber = { tempDir: () => "/tmp" };

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}
afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function makeBodyFile(content: string | Buffer): string {
  const file = path.join(makeTempDir("body-contract-"), "body.md");
  fs.writeFileSync(file, content);
  return file;
}

function sha256HexOf(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

class FakeRunner implements GhRunner {
  readonly requests: GhRunnerRequest[] = [];
  private readonly handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>;

  constructor(handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>) {
    this.handler = handler;
  }

  async run(request: GhRunnerRequest): Promise<GhRunnerReply> {
    this.requests.push(request);
    return this.handler(request);
  }
}

function makeEnv(runner: GhRunner) {
  const env = buildGhToolEnv(VALID_CONFIG, okProber, runner);
  if (!env.ok) throw new Error("env build failed");
  return env.env;
}

describe("本文契約: 4 create 操作の文字列本文（body）の受理と排他検査（TS-001 相当）", () => {
  const STRING_BODY = "本文\r\n\r\n";

  function mainRepoIo(mainRoot: string): CloseAcceptanceIo {
    return {
      exists: () => false,
      readTextFile: () => "",
      gitCommonDir: (_cwd: string) => path.join(mainRoot, ".git"),
    };
  }

  /**
   * 4 create 操作とその読み戻し照合対象の応答を返す偽 runner。実行中に
   * メイン repo root 配下の .agentdev/tmp/ を観測し、一時ファイルの名前と内容を記録する
   * （一時ファイルは runner 呼出の間は存在し、操作の終了後に削除される）。
   */
  function stringBodyRunner(tmpArea: string): { runner: FakeRunner; observed: { name: string; content: string }[] } {
    const observed: { name: string; content: string }[] = [];
    const runner = new FakeRunner(async (request) => {
      for (const name of fs.readdirSync(tmpArea)) {
        observed.push({ name, content: fs.readFileSync(path.join(tmpArea, name), "utf8") });
      }
      switch (request.operation) {
        case "issue_create":
          return { ok: true, payload: { number: 8, url: "https://example/i/8" } };
        case "issue_read":
          return { ok: true, payload: { number: 8, title: "T", body: "本文", state: "open", labels: [], role: "case", closeReason: null } };
        case "pr_create":
          return { ok: true, payload: { number: 9, url: "https://example/p/9" } };
        case "pr_read":
          return { ok: true, payload: { number: 9, title: "P", body: "本文", base: "main", head: "x", createBody: "本文", state: "open", mergeable: "MERGEABLE", isDraft: false, checks: [], checksSummary: "none" } };
        case "comment_create":
          return { ok: true, payload: { commentId: "101", url: "https://example/c/101" } };
        case "comment_list":
          return { ok: true, payload: { number: 7, comments: [{ commentId: "101", body: "本文", createdAt: null, updatedAt: null, url: "https://example/c/101" }] } };
        case "release_create":
          return { ok: true, payload: { tagName: "v1", url: "https://example/r/v1", draft: true, prerelease: false } };
        case "release_list":
          return { ok: true, payload: { releases: [{ tagName: "v1", title: "T", body: "本文", draft: true, prerelease: false, url: "https://example/r/v1" }] } };
        default:
          return { ok: false, error: "unexpected op", exitCode: 1, failureClass: "operation-failed" };
      }
    });
    return { runner, observed };
  }

  const stringBodyRequests: Record<string, Record<string, unknown>> = {
    issue_create: { operation: "issue_create", title: "T", body: STRING_BODY, labels: [] },
    pr_create: { operation: "pr_create", title: "P", body: STRING_BODY, base: "main", head: "x" },
    comment_create: { operation: "comment_create", number: 7, body: STRING_BODY },
    release_create: { operation: "release_create", tagName: "v1", title: "T", body: STRING_BODY, prerelease: false },
  };

  test.each(Object.keys(stringBodyRequests))("%s は文字列本文を含む要求を受理し、読み戻し照合を通過して成功し、一時ファイルは終了後に残らない", async (operation) => {
    const worktree = makeTempDir("body-contract-str-wt-");
    const mainRoot = makeTempDir("body-contract-str-main-");
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");
    const { runner, observed } = stringBodyRunner(tmpArea);
    const result = await runAgentdevGhOperation(makeEnv(runner), stringBodyRequests[operation] as object, { cwd: worktree, closeAcceptanceIo: mainRepoIo(mainRoot) });
    expect(result.ok, `operation=${operation}`).toBe(true);
    if (result.ok) {
      const success = result.success as { operation: string; bodySha256?: string };
      expect(success.operation).toBe(operation);
      // bodySha256 は正規化後本文（CRLF 置換・末尾改行除去）の sha256 と一致する。
      expect(success.bodySha256).toBe(sha256HexOf("本文"));
    }
    // 送信本文は文字列のままである（短縮・再生成しない）。
    expect(runner.requests.length).toBeGreaterThan(0);
    expect(runner.requests[0]?.args.body).toBe(STRING_BODY);
    // 一時ファイルはメイン repo root 配下の .agentdev/tmp/ に UTF-8（BOM なし）で
    // 書き込まれ、成功の終了後に削除される。
    expect(observed.length).toBeGreaterThan(0);
    for (const entry of observed) {
      expect(entry.name).toMatch(/^gh-body-.*\.md$/);
      expect(entry.content).toBe(STRING_BODY);
    }
    expect(fs.readdirSync(tmpArea)).toEqual([]);
  });

  const bothBodyRequests: Record<string, Record<string, unknown>> = {
    issue_create: { operation: "issue_create", title: "T", body: "文字列本文", body_file: "b.md", labels: [] },
    pr_create: { operation: "pr_create", title: "P", body: "文字列本文", body_file: "b.md", base: "main", head: "x" },
    comment_create: { operation: "comment_create", number: 7, body: "文字列本文", body_file: "b.md" },
    release_create: { operation: "release_create", tagName: "v1", title: "T", body: "文字列本文", body_file: "b.md", prerelease: false },
  };

  test.each(Object.keys(bothBodyRequests))("%s は body と body_file の両方を含む要求を排他違反として副作用の発生前に拒否し、runner は呼ばれない", async (operation) => {
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), bothBodyRequests[operation] as object);
    expect(result.ok, `operation=${operation}`).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("'body'");
      expect(result.failure.detail).toContain("'body_file'");
    }
    expect(runner.requests.length).toBe(0);
  });

  const neitherBodyRequests: Record<string, Record<string, unknown>> = {
    issue_create: { operation: "issue_create", title: "T", labels: [] },
    pr_create: { operation: "pr_create", title: "P", base: "main", head: "x" },
    comment_create: { operation: "comment_create", number: 7 },
    release_create: { operation: "release_create", tagName: "v1", title: "T", prerelease: false },
  };

  test.each(Object.keys(neitherBodyRequests))("%s は body と body_file の両方を欠く要求を排他違反として副作用の発生前に拒否し、runner は呼ばれない", async (operation) => {
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), neitherBodyRequests[operation] as object);
    expect(result.ok, `operation=${operation}`).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("'body'");
      expect(result.failure.detail).toContain("'body_file'");
    }
    expect(runner.requests.length).toBe(0);
  });

  test("実行失敗の場合も一時ファイルは終了後に残らない", async () => {
    const worktree = makeTempDir("body-contract-str-fail-wt-");
    const mainRoot = makeTempDir("body-contract-str-fail-main-");
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");
    const observed: { name: string; content: string }[] = [];
    const failing = new FakeRunner(async (request) => {
      for (const name of fs.readdirSync(tmpArea)) {
        observed.push({ name, content: fs.readFileSync(path.join(tmpArea, name), "utf8") });
      }
      if (request.operation === "issue_create") {
        return { ok: false, error: "gh failed", exitCode: 1, failureClass: "operation-failed" };
      }
      return { ok: true, payload: {} };
    });
    const result = await runAgentdevGhOperation(makeEnv(failing), stringBodyRequests.issue_create as object, { cwd: worktree, closeAcceptanceIo: mainRepoIo(mainRoot) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("operation-failed");
    expect(observed.length).toBeGreaterThan(0);
    expect(fs.readdirSync(tmpArea)).toEqual([]);
  });

  test("読み戻し本文が文字列本文と異なる場合は verification-incomplete で成功を返さず、一時ファイルは終了後に残らない", async () => {
    const worktree = makeTempDir("body-contract-str-verify-wt-");
    const mainRoot = makeTempDir("body-contract-str-verify-main-");
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");
    const { runner, observed } = stringBodyRunner(tmpArea);
    const tampering = new FakeRunner(async (request) => {
      if (request.operation === "issue_read") {
        return { ok: true, payload: { number: 8, title: "T", body: "改変された本文", state: "open", labels: [], role: "case", closeReason: null } };
      }
      return runner.run(request);
    });
    const result = await runAgentdevGhOperation(makeEnv(tampering), stringBodyRequests.issue_create as object, { cwd: worktree, closeAcceptanceIo: mainRepoIo(mainRoot) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("verification-incomplete");
    expect(observed.length).toBeGreaterThan(0);
    expect(fs.readdirSync(tmpArea)).toEqual([]);
  });

  test("メイン repo root を解決できない場合は一時ファイルの書込みに失敗し、path-unresolvable で副作用の発生前に拒否される", async () => {
    const worktree = makeTempDir("body-contract-str-noroot-wt-");
    const io: CloseAcceptanceIo = {
      exists: () => false,
      readTextFile: () => "",
      gitCommonDir: (_cwd: string) => null,
    };
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), stringBodyRequests.issue_create as object, { cwd: worktree, closeAcceptanceIo: io });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("path-unresolvable");
    expect(runner.requests.length).toBe(0);
  });

  test("同じ本文は文字列本文と本文ファイルのどちらの経路でも同じ bodySha256 になる", async () => {
    const worktree = makeTempDir("body-contract-str-parity-wt-");
    const mainRoot = makeTempDir("body-contract-str-parity-main-");
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");
    const { runner } = stringBodyRunner(tmpArea);
    const fromString = await runAgentdevGhOperation(makeEnv(runner), stringBodyRequests.issue_create as object, { cwd: worktree, closeAcceptanceIo: mainRepoIo(mainRoot) });
    // 本文ファイルは作業ツリー（worktree）配下に置く（パス境界の受理条件）。
    const bodyFile = path.join(worktree, "body.md");
    fs.writeFileSync(bodyFile, STRING_BODY, "utf8");
    const { runner: runnerForFile } = stringBodyRunner(tmpArea);
    const fromFile = await runAgentdevGhOperation(makeEnv(runnerForFile), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: worktree, closeAcceptanceIo: mainRepoIo(mainRoot) });
    expect(fromString.ok).toBe(true);
    expect(fromFile.ok).toBe(true);
    const shaOfString = fromString.ok ? (fromString.success as { bodySha256?: string }).bodySha256 : undefined;
    const shaOfFile = fromFile.ok ? (fromFile.success as { bodySha256?: string }).bodySha256 : undefined;
    expect(shaOfString).toBe(sha256HexOf("本文"));
    expect(shaOfFile).toBe(shaOfString);
  });
});

describe("本文契約: 更新系 3 操作の文字列本文は契約外フィールド（TS-001 相当・部分更新と comment_update）", () => {
  const stringBodyRequests: Record<string, Record<string, unknown>> = {
    issue_update: { operation: "issue_update", number: 7, body: "文字列本文" },
    pr_update: { operation: "pr_update", number: 7, body: "文字列本文" },
    comment_update: { operation: "comment_update", commentId: "7", body: "文字列本文" },
  };

  test.each(Object.keys(stringBodyRequests))("%s は文字列本文を含む要求を契約外フィールド（unknown-field: body）として副作用の発生前に拒否し、runner は呼ばれない", async (operation) => {
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), stringBodyRequests[operation] as object);
    expect(result.ok, `operation=${operation}`).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("unknown-field");
      expect(result.failure.detail).toContain("'body'");
    }
    expect(runner.requests.length).toBe(0);
  });

  test("comment_update は body_file を欠く要求を必須欠落（missing-field: body_file）として副作用の発生前に拒否し、runner は呼ばれない", async () => {
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "comment_update",
      commentId: "7",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("missing-field");
      expect(result.failure.detail).toContain("'body_file'");
    }
    expect(runner.requests.length).toBe(0);
  });
});

describe("本文契約: 7 操作走査の本文ファイル読取条件（TS-004 相当・7 操作）", () => {
  function bodyFileRequest(operation: string, body_file: string): Record<string, unknown> {
    switch (operation) {
      case "issue_create": return { operation, title: "T", body_file, labels: [] };
      case "issue_update": return { operation, number: 7, body_file };
      case "pr_create": return { operation, title: "P", body_file, base: "main", head: "x" };
      case "pr_update": return { operation, number: 7, body_file };
      case "comment_create": return { operation, number: 7, body_file };
      case "comment_update": return { operation, commentId: "7", body_file };
      case "release_create": return { operation, tagName: "v1", title: "T", body_file, prerelease: false };
      default: throw new Error(`unexpected operation: ${operation}`);
    }
  }

  const bodyFileOperations = ["issue_create", "issue_update", "pr_create", "pr_update", "comment_create", "comment_update", "release_create"];

  test("7 操作は不在の本文ファイルを invalid-input で拒否し、runner は呼ばれない", async () => {
    for (const operation of bodyFileOperations) {
      const missing = path.join(makeTempDir("body-contract-scan-missing-"), "absent.md");
      const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
      const result = await runAgentdevGhOperation(makeEnv(runner), bodyFileRequest(operation, missing), { cwd: path.dirname(missing) });
      expect(result.ok, `operation=${operation}`).toBe(false);
      if (!result.ok) expect(result.failure.kind).toBe("invalid-input");
      expect(runner.requests.length, `operation=${operation}`).toBe(0);
    }
  });

  test("7 操作は BOM 付きの本文ファイルを invalid-input で拒否する", async () => {
    for (const operation of bodyFileOperations) {
      const bodyFile = makeBodyFile(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from("本文", "utf8")]));
      const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
      const result = await runAgentdevGhOperation(makeEnv(runner), bodyFileRequest(operation, bodyFile), { cwd: path.dirname(bodyFile) });
      expect(result.ok, `operation=${operation}`).toBe(false);
      if (!result.ok) {
        expect(result.failure.kind).toBe("invalid-input");
        expect(result.failure.detail).toContain("BOM");
      }
      expect(runner.requests.length, `operation=${operation}`).toBe(0);
    }
  });

  test("7 操作は不正なバイト列の本文ファイルを invalid-input で拒否する", async () => {
    for (const operation of bodyFileOperations) {
      const bodyFile = makeBodyFile(Buffer.from([0x80, 0x81, 0x82]));
      const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
      const result = await runAgentdevGhOperation(makeEnv(runner), bodyFileRequest(operation, bodyFile), { cwd: path.dirname(bodyFile) });
      expect(result.ok, `operation=${operation}`).toBe(false);
      if (!result.ok) {
        expect(result.failure.kind).toBe("invalid-input");
        expect(result.failure.detail).toContain("UTF-8");
      }
      expect(runner.requests.length, `operation=${operation}`).toBe(0);
    }
  });
});

describe("本文契約: 本文ファイルの読取条件（TS-004 相当）", () => {
  test("不在の本文ファイルは invalid-input で拒否され、runner は呼ばれない", async () => {
    const missing = path.join(makeTempDir("body-contract-missing-"), "absent.md");
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: missing,
      labels: [],
    }, { cwd: path.dirname(missing) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("invalid-input");
    expect(runner.requests.length).toBe(0);
  });

  test("ディレクトリを指定した body_file は invalid-input で拒否される", async () => {
    const dir = makeTempDir("body-contract-dir-");
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: dir,
      labels: [],
    }, { cwd: dir });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("directory");
    }
    expect(runner.requests.length).toBe(0);
  });

  test("BOM 付きの本文ファイルは invalid-input で拒否される", async () => {
    const bodyFile = makeBodyFile(
      Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from("本文", "utf8")]),
    );
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("BOM");
    }
    expect(runner.requests.length).toBe(0);
  });

  test("不正なバイト列の本文ファイルは invalid-input で拒否される", async () => {
    const bodyFile = makeBodyFile(Buffer.from([0x80, 0x81, 0x82]));
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("UTF-8");
    }
    expect(runner.requests.length).toBe(0);
  });
});

describe("本文契約: パス境界（TS-003 相当）", () => {
  function issueCreateRunner(): FakeRunner {
    return new FakeRunner(async (request) => {
      if (request.operation === "issue_create") {
        return { ok: true, payload: { number: 8, url: "https://example/i/8" } };
      }
      return {
        ok: true,
        payload: { number: 8, title: "T", body: "本文", state: "open", labels: [], role: "case", closeReason: null },
      };
    });
  }

  test("作業ツリー（cwd）配下の本文ファイルは受理される", async () => {
    const bodyFile = makeBodyFile("本文");
    const runner = issueCreateRunner();
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(true);
    expect(runner.requests.length).toBe(2);
  });

  test("cwd の外側にある本文ファイルは path-unresolvable で拒否され、runner は呼ばれない", async () => {
    const bodyFile = makeBodyFile("本文");
    const worktree = makeTempDir("body-contract-worktree-");
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: worktree });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("path-unresolvable");
    expect(runner.requests.length).toBe(0);
  });

  test("メイン repo root 配下の .agentdev/tmp/ の本文ファイルは作業ツリー外から受理される", async () => {
    const mainRoot = makeTempDir("body-contract-main-");
    const tmpArea = path.join(mainRoot, ".agentdev", "tmp");
    fs.mkdirSync(tmpArea, { recursive: true });
    const bodyFile = path.join(tmpArea, "body.md");
    fs.writeFileSync(bodyFile, "本文", "utf8");
    const io: CloseAcceptanceIo = {
      exists: () => false,
      readTextFile: () => "",
      gitCommonDir: (_cwd: string) => path.join(mainRoot, ".git"),
    };
    const worktree = makeTempDir("body-contract-worktree2-");
    const runner = issueCreateRunner();
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: worktree, closeAcceptanceIo: io });
    expect(result.ok).toBe(true);
    expect(runner.requests.length).toBe(2);
  });

  test("プロセスのカレントディレクトリを変えても同じ要求の受理と拒否が変わらない（相対パスは作業ツリーのルート基準）", async () => {
    const originalCwd = process.cwd();
    const worktree = makeTempDir("body-contract-chdir-wt-");
    const bodyFile = path.join(worktree, "body.md");
    fs.writeFileSync(bodyFile, "本文", "utf8");
    const outsideFile = makeBodyFile("領域外");
    try {
      process.chdir(os.tmpdir());
      const accepted = await runAgentdevGhOperation(makeEnv(issueCreateRunner()), {
        operation: "issue_create",
        title: "T",
        body_file: bodyFile,
        labels: [],
      }, { cwd: worktree });
      expect(accepted.ok, "作業ツリー配下の絶対パスはカレントディレクトリ変化後も受理される").toBe(true);
      const rejected = await runAgentdevGhOperation(makeEnv(new FakeRunner(async () => ({ ok: true, payload: {} }))), {
        operation: "issue_create",
        title: "T",
        body_file: outsideFile,
        labels: [],
      }, { cwd: worktree });
      expect(rejected.ok, "領域外の絶対パスはカレントディレクトリ変化後も path-unresolvable で拒否される").toBe(false);
      if (!rejected.ok) expect(rejected.failure.kind).toBe("path-unresolvable");
      const relative = await runAgentdevGhOperation(makeEnv(issueCreateRunner()), {
        operation: "issue_create",
        title: "T",
        body_file: "body.md",
        labels: [],
      }, { cwd: worktree });
      expect(relative.ok, "相対パスは作業ツリーのルート基準で解決される（カレントディレクトリ基準ではない）").toBe(true);
    } finally {
      process.chdir(originalCwd);
    }
  });

  test("作業ツリー配下のリンクが領域外へ解決される場合、その配下の本文ファイルは path-unresolvable で拒否され、runner は呼ばれない", async () => {
    const worktree = makeTempDir("body-contract-escape-wt-");
    const outside = makeTempDir("body-contract-escape-out-");
    const outsideBody = path.join(outside, "body.md");
    fs.writeFileSync(outsideBody, "本文", "utf8");
    const link = path.join(worktree, "escape");
    fs.symlinkSync(outside, link, process.platform === "win32" ? "junction" : "dir");
    try {
      const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
      const result = await runAgentdevGhOperation(makeEnv(runner), {
        operation: "issue_create",
        title: "T",
        body_file: path.join(link, "body.md"),
        labels: [],
      }, { cwd: worktree });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.failure.kind).toBe("path-unresolvable");
      expect(runner.requests.length).toBe(0);
    } finally {
      try {
        fs.unlinkSync(link);
      } catch {
        fs.rmdirSync(link);
      }
    }
  });
});

describe("本文契約: 成功結果の bodySha256（TS-007 相当）", () => {
  test("issue_create の成功結果の bodySha256 は正規化後本文（CRLF 置換・末尾改行除去）の sha256 と一致する", async () => {
    const bodyFile = makeBodyFile("本文\r\n\r\n");
    const runner = new FakeRunner(async (request) => {
      if (request.operation === "issue_create") {
        return { ok: true, payload: { number: 8, url: "https://example/i/8" } };
      }
      return {
        ok: true,
        payload: { number: 8, title: "T", body: "本文", state: "open", labels: [], role: "case", closeReason: null },
      };
    });
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, { cwd: path.dirname(bodyFile) });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_create") {
      expect(result.success.bodySha256).toBe(sha256HexOf("本文"));
    }
  });
});

describe("本文契約: 読み取り操作の出力先（TS-008 相当）", () => {
  function issueReadRunner(): FakeRunner {
    return new FakeRunner(async (request) => {
      if (request.operation === "issue_read") {
        return {
          ok: true,
          payload: {
            number: 7,
            title: "T",
            body: "本文\r\n2行目\r\n",
            state: "open",
            labels: [],
            role: "tracking",
            closeReason: null,
          },
        };
      }
      return { ok: false, error: "unexpected op", exitCode: 1, failureClass: "operation-failed" };
    });
  }

  test("body_out_file 未指定時は成功結果に本文全文を含める", async () => {
    const cwd = makeTempDir("body-contract-cwd-");
    const result = await runAgentdevGhOperation(makeEnv(issueReadRunner()), {
      operation: "issue_read",
      number: 7,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_read") {
      expect(result.success.body).toBe("本文\r\n2行目\r\n");
      expect(result.success.body_out_file).toBeUndefined();
    }
  });

  test("body_out_file 指定時は成功結果から本文全文が除去され、出力ファイルへ LF 正規化済み本文が書き込まれる", async () => {
    const cwd = makeTempDir("body-contract-cwd2-");
    const outFile = path.join(cwd, "out.md");
    const result = await runAgentdevGhOperation(makeEnv(issueReadRunner()), {
      operation: "issue_read",
      number: 7,
      body_out_file: outFile,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "issue_read") {
      expect(result.success.body).toBeUndefined();
      expect(result.success.body_out_file).toBe(outFile);
      expect(result.success.bodySha256).toBe(sha256HexOf("本文\n2行目\n"));
    }
    const written = fs.readFileSync(outFile, "utf8");
    expect(written).toBe("本文\n2行目\n");
    expect(fs.readFileSync(outFile)[0]).not.toBe(0xef);
  });

  test("出力先の親がファイルである等の書込失敗は operation-failed で拒否される", async () => {
    const cwd = makeTempDir("body-contract-cwd3-");
    const blocker = path.join(cwd, "blocker");
    fs.writeFileSync(blocker, "x", "utf8");
    const outFile = path.join(blocker, "out.md");
    const result = await runAgentdevGhOperation(makeEnv(issueReadRunner()), {
      operation: "issue_read",
      number: 7,
      body_out_file: outFile,
    }, { cwd });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("operation-failed");
  });

  function prReadRunner(): FakeRunner {
    return new FakeRunner(async (request) => {
      if (request.operation === "pr_read") {
        return {
          ok: true,
          payload: {
            number: 9,
            title: "PR",
            body: "PR 本文\r\n2行目\r\n",
            state: "open",
            mergeable: "MERGEABLE",
            isDraft: false,
            checks: [],
          },
        };
      }
      return { ok: false, error: "unexpected op", exitCode: 1, failureClass: "operation-failed" };
    });
  }

  test("pr_read は body_out_file 未指定時に本文全文を成功結果へ含める", async () => {
    const cwd = makeTempDir("body-contract-cwd4-");
    const result = await runAgentdevGhOperation(makeEnv(prReadRunner()), {
      operation: "pr_read",
      number: 9,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "pr_read") {
      expect(result.success.body).toBe("PR 本文\r\n2行目\r\n");
      expect(result.success.body_out_file).toBeUndefined();
    }
  });

  test("pr_read は body_out_file 指定時に成功結果から本文全文を除去し、出力ファイルへ LF 正規化済み本文を書き込む", async () => {
    const cwd = makeTempDir("body-contract-cwd5-");
    const outFile = path.join(cwd, "pr-body.md");
    const result = await runAgentdevGhOperation(makeEnv(prReadRunner()), {
      operation: "pr_read",
      number: 9,
      body_out_file: outFile,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "pr_read") {
      expect(result.success.body).toBeUndefined();
      expect(result.success.body_out_file).toBe(outFile);
      expect(result.success.bodySha256).toBe(sha256HexOf("PR 本文\n2行目\n"));
    }
    expect(fs.readFileSync(outFile, "utf8")).toBe("PR 本文\n2行目\n");
  });
});

describe("本文契約: comment_list の本文ファイル出力（Comment 操作の本文ファイル入出力）", () => {
  function commentListRunner(): FakeRunner {
    return new FakeRunner(async (request) => {
      if (request.operation === "comment_list") {
        return {
          ok: true,
          payload: {
            number: 7,
            comments: [
              {
                commentId: "101",
                body: "本文A\r\n2行目\r\n",
                createdAt: "2026-12-24T00:00:00Z",
                updatedAt: "2026-12-24T01:00:00Z",
                url: "https://example/c/101",
              },
              {
                commentId: "102",
                body: "コメントB",
                createdAt: "2026-12-24T02:00:00Z",
                updatedAt: null,
                url: null,
              },
            ],
          },
        };
      }
      return { ok: false, error: "unexpected op", exitCode: 1, failureClass: "operation-failed" };
    });
  }

  test("出力先ディレクトリ指定時はコメント 1 件を 1 ファイルへ LF 正規化・UTF-8（BOM なし）で保存し、成功結果から本文全文を除去する", async () => {
    const cwd = makeTempDir("comment-list-out-");
    const outDir = path.join(cwd, "comments");
    fs.mkdirSync(outDir);
    const result = await runAgentdevGhOperation(makeEnv(commentListRunner()), {
      operation: "comment_list",
      number: 7,
      body_out_dir: outDir,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "comment_list") {
      const comments = result.success.comments;
      expect(comments.length).toBe(2);
      const first = comments[0];
      expect(first?.commentId).toBe("101");
      expect(first?.body).toBeUndefined();
      expect(first?.body_out_file).toBe(path.join(outDir, "101.md"));
      expect(first?.bodySha256).toBe(sha256HexOf("本文A\n2行目\n"));
      expect(first?.createdAt).toBe("2026-12-24T00:00:00Z");
      expect(first?.updatedAt).toBe("2026-12-24T01:00:00Z");
      expect(first?.url).toBe("https://example/c/101");
      const second = comments[1];
      expect(second?.commentId).toBe("102");
      expect(second?.body_out_file).toBe(path.join(outDir, "102.md"));
      expect(second?.bodySha256).toBe(sha256HexOf("コメントB"));
      expect(second?.url).toBeNull();
    }
    expect(fs.readdirSync(outDir).sort()).toEqual(["101.md", "102.md"]);
    const firstFile = path.join(outDir, "101.md");
    expect(fs.readFileSync(firstFile, "utf8")).toBe("本文A\n2行目\n");
    expect(fs.readFileSync(firstFile)[0]).not.toBe(0xef);
    expect(fs.readFileSync(path.join(outDir, "102.md"), "utf8")).toBe("コメントB");
  });

  test("出力先ディレクトリを指定しない場合は本文全文を成功結果に含める（現行どおり）", async () => {
    const cwd = makeTempDir("comment-list-out2-");
    const result = await runAgentdevGhOperation(makeEnv(commentListRunner()), {
      operation: "comment_list",
      number: 7,
    }, { cwd });
    expect(result.ok).toBe(true);
    if (result.ok && result.success.operation === "comment_list") {
      expect(result.success.comments[0]?.body).toBe("本文A\r\n2行目\r\n");
      expect(result.success.comments[0]?.body_out_file).toBeUndefined();
      expect(result.success.comments[0]?.bodySha256).toBeUndefined();
    }
    expect(fs.readdirSync(cwd).filter((f) => f.endsWith(".md"))).toEqual([]);
  });

  test("存在しない出力先ディレクトリは operation-failed で拒否され、ディレクトリを作成しない", async () => {
    const cwd = makeTempDir("comment-list-out3-");
    const outDir = path.join(cwd, "absent");
    const result = await runAgentdevGhOperation(makeEnv(commentListRunner()), {
      operation: "comment_list",
      number: 7,
      body_out_dir: outDir,
    }, { cwd });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
      expect(result.failure.detail).toContain("does not exist");
    }
    expect(fs.existsSync(outDir)).toBe(false);
    expect(fs.readdirSync(cwd).filter((f) => f.endsWith(".md"))).toEqual([]);
  });

  test("出力先への書込みが失敗する場合（出力ファイルと同名のディレクトリ）は operation-failed で成功を返さない", async () => {
    const cwd = makeTempDir("comment-list-out5-");
    const outDir = path.join(cwd, "comments");
    fs.mkdirSync(outDir);
    fs.mkdirSync(path.join(outDir, "101.md"));
    const result = await runAgentdevGhOperation(makeEnv(commentListRunner()), {
      operation: "comment_list",
      number: 7,
      body_out_dir: outDir,
    }, { cwd });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
    }
    expect(fs.readdirSync(outDir)).toEqual(["101.md"]);
    expect(fs.statSync(path.join(outDir, "101.md")).isDirectory()).toBe(true);
  });

  test("OS の一時領域（境界外）の出力先は path-unresolvable で副作用の発生前に拒否される", async () => {
    const cwd = makeTempDir("comment-list-out4-");
    const result = await runAgentdevGhOperation(makeEnv(commentListRunner()), {
      operation: "comment_list",
      number: 7,
      body_out_dir: os.tmpdir(),
    }, { cwd });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("path-unresolvable");
    expect(fs.existsSync(path.join(os.tmpdir(), "101.md"))).toBe(false);
    expect(fs.existsSync(path.join(os.tmpdir(), "102.md"))).toBe(false);
  });
});
