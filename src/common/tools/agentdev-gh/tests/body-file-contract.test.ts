//
// body_file 本文契約の engine テスト（TS-001 / TS-003 / TS-004 / TS-007 / TS-008 相当）。
//
// 本文を扱う 7 操作の文字列本文要求は契約外フィールドとして副作用発生前に拒否され
// （runner は呼ばれない）、body_file で渡された本文のみが受理される。本文ファイルの
// パス境界（作業ツリーのルート配下・メイン repo root 配下の .agentdev/tmp/）と
// 読取条件（不在・ディレクトリ・BOM・不正バイト列）を検証する。成功結果の bodySha256
// は正規化後本文の sha256 として独立計算で照合し、読み取り操作の body_out_file 指定時は
// 成功結果から本文全文が除去され、出力ファイルへ LF 正規化済み本文が書き込まれること、
// 書込み失敗は operation-failed として成功扱いにならないことを検証する。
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

describe("本文契約: 文字列本文は公開入力契約に存在しない（TS-001 相当）", () => {
  test("issue_create の文字列 body は契約外フィールドとして副作用発生前に拒否され、runner は呼ばれない", async () => {
    const runner = new FakeRunner(async () => ({ ok: true, payload: {} }));
    const result = await runAgentdevGhOperation(makeEnv(runner), {
      operation: "issue_create",
      title: "T",
      body: "文字列本文",
      labels: [],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("invalid-input");
      expect(result.failure.detail).toContain("body");
    }
    expect(runner.requests.length).toBe(0);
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
