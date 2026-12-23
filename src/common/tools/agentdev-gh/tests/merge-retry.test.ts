//
// pr_merge の一時的失敗分類と再試行制御のテスト。
//
// gh の出力形式（終了コード・stdout〔--include の応答ヘッダ〕・stderr）を
// 記録した fixture を分類器へ入力し、再試行対象の失敗クラスを検証する。
// 再試行ループは gh 実行を注入した偽 exec と待機回数を記録する偽 clock で
// 駆動し、待機の回数・値・マージ要求の送信回数を機械検証する。
// 実際の GitHub へのマージ要求送信は行わない。
//

import { afterEach, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  classifyMergeFailure,
  MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS,
  MERGE_RETRY_INTERVAL_MS,
  MERGE_RETRY_MAX_ATTEMPTS,
} from "../merge-retry.ts";
import { createCliRunner, type GhExec, type GhSpawnError } from "../runner-cli.ts";
import { buildGhToolEnv } from "../engine.ts";
import { runAgentdevGhOperation } from "../index.ts";
import type { GhToolResult } from "../contracts.ts";
import type { GhRunner, GhRunnerReply, GhRunnerRequest } from "../runner.ts";

interface ExecCall {
  readonly file: string;
  readonly args: readonly string[];
}

type ExecReply = {
  status: number | null;
  stdout: string;
  stderr: string;
  error?: GhSpawnError;
};

const createdTempDirs = new Set<string>();

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(import.meta.dir, "tmp-merge-retry-"));
  createdTempDirs.add(dir);
  return dir;
}

afterEach(() => {
  for (const dir of createdTempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  createdTempDirs.clear();
});

// ---------------------------------------------------------------------------
// fixture: gh の出力形式（gh 2.106.1 実測形式。--include 時は stdout に
// HTTP ステータス行とヘッダ、stderr に「gh: <message> (HTTP <code>)」）
// ---------------------------------------------------------------------------

function mergeFailureFixture(
  statusCode: number,
  headers: readonly string[] = [],
): ExecReply {
  return {
    status: 1,
    stdout: [
      `HTTP/2.0 ${statusCode} Response`,
      ...headers,
      "",
      JSON.stringify({ message: "Request failed" }),
    ].join("\n"),
    stderr: `gh: Request failed (HTTP ${statusCode})`,
  };
}

function headerlessFailureFixture(stderr: string): ExecReply {
  return { status: 1, stdout: "", stderr };
}

function mergeSuccessFixture(): ExecReply {
  return {
    status: 0,
    stdout: [
      "HTTP/2.0 200 OK",
      "Content-Type: application/json; charset=utf-8",
      "",
      JSON.stringify({ merged: true, sha: "abc" }),
    ].join("\n"),
    stderr: "",
  };
}

function prViewFixture(state: string): ExecReply {
  return {
    status: 0,
    stdout: JSON.stringify({
      number: 9,
      title: "T",
      body: "B",
      state: state.toUpperCase(),
      mergeable: "MERGEABLE",
      isDraft: false,
      baseRefName: "main",
      headRefName: "feat",
      headRepositoryOwner: { login: "owner" },
      mergeCommit: { oid: "c1" },
      statusCheckRollup: [],
    }),
    stderr: "",
  };
}

const RATE_LIMIT_REMAINING_HEADER = "X-RateLimit-Remaining: 0";
const RETRY_AFTER_53_HEADER = "Retry-After: 53";

// ---------------------------------------------------------------------------
// classifyMergeFailure: 失敗クラスの fixture テーブル
// ---------------------------------------------------------------------------

function classifyOf(reply: ExecReply): ReturnType<typeof classifyMergeFailure> {
  return classifyMergeFailure({
    status: reply.status,
    stdout: reply.stdout,
    stderr: reply.stderr,
  });
}

describe("classifyMergeFailure: 再試行対象の失敗クラス", () => {
  test.each([500, 502, 503])(
    "HTTP %i は http-5xx に分類される",
    (statusCode) => {
      const c = classifyOf(mergeFailureFixture(statusCode));
      expect(c.kind).toBe("http-5xx");
      expect(c.retryAfterSeconds).toBeUndefined();
    },
  );

  test("ヘッダなしで stderr に HTTP 500 を含む応答も http-5xx に分類される", () => {
    const c = classifyOf(headerlessFailureFixture("gh: Server Error (HTTP 500)"));
    expect(c.kind).toBe("http-5xx");
  });

  test.each([
    ["connection refused", "gh: dial tcp 127.0.0.1:443: connect: connection refused"],
    ["DNS 失敗", "gh: dial tcp: lookup api.github.invalid: no such host"],
    ["TLS 失敗", "gh: tls: failed to verify certificate: x509: unknown"],
  ])("要求送信前の接続失敗（%s）は connection-before-send に分類される", (_label, stderr) => {
    const c = classifyOf(headerlessFailureFixture(stderr));
    expect(c.kind).toBe("connection-before-send");
    expect(c.retryAfterSeconds).toBeUndefined();
  });

  test("応答 timeout は timeout に分類される", () => {
    const c = classifyOf(headerlessFailureFixture("gh: context deadline exceeded"));
    expect(c.kind).toBe("timeout");
  });
});

describe("classifyMergeFailure: レート制限の応答ヘッダ根拠", () => {
  test("HTTP 429 は retry-after ヘッダ値を待機秒数として rate-limit に分類される", () => {
    const c = classifyOf(mergeFailureFixture(429, [RETRY_AFTER_53_HEADER]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(53);
  });

  test("HTTP 429 で retry-after が 0 秒の場合は 0 を待機秒数とする", () => {
    const c = classifyOf(mergeFailureFixture(429, ["Retry-After: 0"]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(0);
  });

  test("HTTP 429 で retry-after ヘッダがない場合は既定秒数を待機秒数とする", () => {
    const c = classifyOf(mergeFailureFixture(429));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS);
  });

  test("x-ratelimit-remaining が 0 の 403 は rate-limit に分類される", () => {
    const c = classifyOf(mergeFailureFixture(403, [RATE_LIMIT_REMAINING_HEADER]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS);
  });

  test("retry-after 付きの 403 は rate-limit に分類される", () => {
    const c = classifyOf(mergeFailureFixture(403, ["Retry-After: 30"]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(30);
  });

  test("ヘッダ名は大文字小文字を区別せずに読まれる", () => {
    const c = classifyOf(mergeFailureFixture(403, ["x-ratelimit-remaining: 0", "retry-after: 12"]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(12);
  });

  test("retry-after の値が数値でない場合は既定秒数に落ちる", () => {
    const c = classifyOf(mergeFailureFixture(429, ["Retry-After: Wed, 21 Oct 2026 07:28:00 GMT"]));
    expect(c.kind).toBe("rate-limit");
    expect(c.retryAfterSeconds).toBe(MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS);
  });
});

describe("classifyMergeFailure: 再試行しない失敗", () => {
  test("ヘッダ根拠のない 403（権限不足）は non-retryable に分類される", () => {
    const c = classifyOf(mergeFailureFixture(403, ["X-RateLimit-Remaining: 4999"]));
    expect(c.kind).toBe("non-retryable");
  });

  test("ヘッダが一切取得できない 403 も non-retryable に分類される（再試行しない側に倒す）", () => {
    const c = classifyOf(headerlessFailureFixture("gh: Must have admin rights (HTTP 403)"));
    expect(c.kind).toBe("non-retryable");
  });

  test.each([
    ["409（競合）", 409],
    ["405（not mergeable）", 405],
    ["404（対象不在）", 404],
    ["401（認証失敗）", 401],
  ])("%s は non-retryable に分類される", (_label, statusCode) => {
    const c = classifyOf(mergeFailureFixture(statusCode));
    expect(c.kind).toBe("non-retryable");
    expect(c.retryAfterSeconds).toBeUndefined();
  });

  test("パターン不一致の HTTP 応答なし失敗は non-retryable に分類される", () => {
    const c = classifyOf(headerlessFailureFixture("gh: unexpected failure"));
    expect(c.kind).toBe("non-retryable");
  });
});

// ---------------------------------------------------------------------------
// pr_merge 再試行ループ: 偽 exec シーケンス + 記録 clock
// ---------------------------------------------------------------------------

function fakeExecSequence(replies: readonly ExecReply[]): { exec: GhExec; calls: ExecCall[] } {
  const calls: ExecCall[] = [];
  let next = 0;
  const exec: GhExec = (file, args) => {
    calls.push({ file, args });
    const reply = replies[next];
    next += 1;
    if (reply === undefined) {
      return { status: 1, stdout: "", stderr: "unexpected extra gh call" };
    }
    return reply;
  };
  return { exec, calls };
}

function mergeCallCount(calls: readonly ExecCall[]): number {
  return calls.filter((c) => c.args[0] === "api").length;
}

function prViewCallCount(calls: readonly ExecCall[]): number {
  return calls.filter((c) => c.args[0] === "pr").length;
}

/** 1 失敗試行分のシーケンス（マージ要求失敗 + 再試行の前の状態読取）。 */
function retryCycle(failure: ExecReply): ExecReply[] {
  return [failure, prViewFixture("open")];
}

async function runPrMerge(
  replies: readonly ExecReply[],
): Promise<{ reply: GhRunnerReply; calls: ExecCall[]; sleeps: number[] }> {
  const { exec, calls } = fakeExecSequence(replies);
  const sleeps: number[] = [];
  const runner = createCliRunner({
    repo: "owner/repo",
    tempDir: makeTempDir(),
    exec,
    mergeRetryClock: {
      sleep: (ms: number) => {
        sleeps.push(ms);
        return Promise.resolve();
      },
    },
  });
  const reply = await runner.run({ operation: "pr_merge", args: { number: 9, method: "merge" } });
  return { reply, calls, sleeps };
}

describe("pr_merge 再試行: 系(1) HTTP 5xx・要求送信前の接続失敗", () => {
  test("5xx が上限回数続いた後に成功した場合、5 秒間隔で最大 5 回再試行して成功する", async () => {
    const cycle = retryCycle(mergeFailureFixture(500));
    const { reply, calls, sleeps } = await runPrMerge([
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      mergeSuccessFixture(),
    ]);
    expect(reply.ok).toBe(true);
    if (reply.ok) expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "abc" });
    expect(sleeps).toEqual(
      Array.from({ length: MERGE_RETRY_MAX_ATTEMPTS }, () => MERGE_RETRY_INTERVAL_MS),
    );
    expect(mergeCallCount(calls)).toBe(MERGE_RETRY_MAX_ATTEMPTS + 1);
    expect(prViewCallCount(calls)).toBe(MERGE_RETRY_MAX_ATTEMPTS);
  });

  test("5xx が上限を超えて続く場合、上限超過で verification-incomplete を返し成功を返さない", async () => {
    const cycle = retryCycle(mergeFailureFixture(503));
    const { reply, calls, sleeps } = await runPrMerge([
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      mergeFailureFixture(503),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    expect(sleeps).toHaveLength(MERGE_RETRY_MAX_ATTEMPTS);
    expect(mergeCallCount(calls)).toBe(MERGE_RETRY_MAX_ATTEMPTS + 1);
    expect(prViewCallCount(calls)).toBe(MERGE_RETRY_MAX_ATTEMPTS);
  });

  test("要求送信前の接続失敗も 5 秒間隔の再試行対象であり、上限は 5xx と共有する", async () => {
    const conn = headerlessFailureFixture("gh: dial tcp 127.0.0.1:443: connect: connection refused");
    const cycle = retryCycle(conn);
    const { reply, sleeps } = await runPrMerge([
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      ...cycle,
      conn,
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    expect(sleeps).toHaveLength(MERGE_RETRY_MAX_ATTEMPTS);
    expect(sleeps.every((ms) => ms === MERGE_RETRY_INTERVAL_MS)).toBe(true);
  });
});

describe("pr_merge 再試行: 系(2) レート制限", () => {
  test("429 は retry-after の待ち時間を 1 回だけ待って試し直し、その後成功する", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(429, [RETRY_AFTER_53_HEADER]),
      prViewFixture("open"),
      mergeSuccessFixture(),
    ]);
    expect(reply.ok).toBe(true);
    expect(sleeps).toEqual([53_000]);
    expect(mergeCallCount(calls)).toBe(2);
    expect(prViewCallCount(calls)).toBe(1);
  });

  test("retry-after がない 429 は既定秒数を 1 回だけ待つ", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(429),
      prViewFixture("open"),
      mergeSuccessFixture(),
    ]);
    expect(reply.ok).toBe(true);
    expect(sleeps).toEqual([MERGE_RATE_LIMIT_FALLBACK_WAIT_SECONDS * 1000]);
    expect(mergeCallCount(calls)).toBe(2);
  });

  test("レート制限が 2 回出た場合、試し直しは 1 回までで打ち切られ成功を返さない", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(429, [RETRY_AFTER_53_HEADER]),
      prViewFixture("open"),
      mergeFailureFixture(429),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    expect(sleeps).toEqual([53_000]);
    expect(mergeCallCount(calls)).toBe(2);
  });

  test("5xx とレート制限が交互に出る場合、系(2) の待機は系(1) の回数と間隔に含まれない", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(500),
      prViewFixture("open"),
      mergeFailureFixture(429, [RETRY_AFTER_53_HEADER]),
      prViewFixture("open"),
      mergeFailureFixture(500),
      prViewFixture("open"),
      mergeFailureFixture(429),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    // 5xx ×2 は 5 秒間隔の系(1)、429 ×2 は系(2) として 1 回だけ待つ。2 回目の 429 で打ち切り。
    expect(sleeps).toEqual([
      MERGE_RETRY_INTERVAL_MS,
      53_000,
      MERGE_RETRY_INTERVAL_MS,
    ]);
    expect(mergeCallCount(calls)).toBe(4);
    expect(prViewCallCount(calls)).toBe(3);
  });
});

describe("pr_merge 再試行: 再試行の前の PR 状態読取", () => {
  test("再試行の前に PR 状態を読み merged ならマージ要求を再送せず成功経路へ進む", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(500),
      prViewFixture("merged"),
    ]);
    expect(reply.ok).toBe(true);
    if (reply.ok) expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "c1" });
    expect(sleeps).toEqual([MERGE_RETRY_INTERVAL_MS]);
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(1);
  });

  test("再試行の前に状態読取が失敗した場合、マージ要求を再送せず検証未了の失敗を返す", async () => {
    const { reply, calls } = await runPrMerge([
      mergeFailureFixture(500),
      headerlessFailureFixture("gh: Not Found (HTTP 404)"),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(1);
  });
});

describe("pr_merge 再試行: 応答 timeout（再送しない）", () => {
  const timeout = headerlessFailureFixture("gh: context deadline exceeded");

  test("timeout 後の PR 状態読取で merged なら再送せず成功経路へ進む", async () => {
    const { reply, calls, sleeps } = await runPrMerge([timeout, prViewFixture("merged")]);
    expect(reply.ok).toBe(true);
    if (reply.ok) expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "c1" });
    expect(sleeps).toEqual([]);
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(1);
  });

  test("timeout 後の PR 状態読取で非 merged なら再送せず失敗を返す", async () => {
    const { reply, calls } = await runPrMerge([timeout, prViewFixture("open")]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("operation-failed");
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(1);
  });

  test("timeout 後の状態読取も失敗した場合は検証未了の失敗を返す", async () => {
    const { reply, calls } = await runPrMerge([
      timeout,
      headerlessFailureFixture("gh: Not Found (HTTP 404)"),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("verification-incomplete");
    expect(mergeCallCount(calls)).toBe(1);
  });
});

describe("pr_merge 再試行: 再試行しない失敗と既存動作", () => {
  test("権限不足の 403 は再試行せず operation-failed を返す", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      mergeFailureFixture(403, ["X-RateLimit-Remaining: 4999"]),
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("operation-failed");
    expect(sleeps).toEqual([]);
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(0);
  });

  test("409（競合）は再試行せず operation-failed を返す", async () => {
    const { reply, calls, sleeps } = await runPrMerge([mergeFailureFixture(409)]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("operation-failed");
    expect(sleeps).toEqual([]);
    expect(mergeCallCount(calls)).toBe(1);
  });

  test("最初の要求で merged 応答なら再試行せず成功する", async () => {
    const { reply, calls, sleeps } = await runPrMerge([mergeSuccessFixture()]);
    expect(reply.ok).toBe(true);
    if (reply.ok) expect(reply.payload).toEqual({ number: 9, merged: true, mergeCommit: "abc" });
    expect(sleeps).toEqual([]);
    expect(mergeCallCount(calls)).toBe(1);
    expect(prViewCallCount(calls)).toBe(0);
  });

  test("gh が起動しなかった場合（status null）は再試行せず enforcement-crashed を返す", async () => {
    const { reply, calls, sleeps } = await runPrMerge([
      {
        status: null,
        stdout: "",
        stderr: "",
        error: { code: "ENOENT", message: "spawn gh ENOENT" },
      },
    ]);
    expect(reply.ok).toBe(false);
    if (!reply.ok) expect(reply.failureClass).toBe("enforcement-crashed");
    expect(sleeps).toEqual([]);
    expect(calls).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// pr_merge VERIFY: merged 読戻しの伝播遅延吸収（上限付き再照合）
// ---------------------------------------------------------------------------

class MergeVerifyStubRunner implements GhRunner {
  private readIndex = 0;

  constructor(
    private readonly mergeReply: GhRunnerReply,
    private readonly readReplies: readonly GhRunnerReply[],
  ) {}

  async run(request: GhRunnerRequest): Promise<GhRunnerReply> {
    if (request.operation === "pr_merge") return this.mergeReply;
    const reply = this.readReplies[this.readIndex];
    this.readIndex += 1;
    if (reply === undefined) {
      return {
        ok: false,
        error: "no more pr_read replies",
        exitCode: 1,
        failureClass: "operation-failed",
      };
    }
    return reply;
  }
}

function prReadReply(state: string): GhRunnerReply {
  return { ok: true, payload: { number: 9, state, mergeCommit: "c1" } };
}

async function runPrMergeThroughEngine(
  readReplies: readonly GhRunnerReply[],
): Promise<{ result: GhToolResult; sleeps: number[] }> {
  const runner = new MergeVerifyStubRunner(
    { ok: true, payload: { number: 9, merged: true } },
    readReplies,
  );
  const env = buildGhToolEnv({ repo: "owner/repo" }, { tempDir: () => makeTempDir() }, runner);
  if (!env.ok) throw new Error("env build failed");
  const sleeps: number[] = [];
  const result = await runAgentdevGhOperation(
    env.env,
    { operation: "pr_merge", number: 9, method: "merge" },
    {
      mergeVerifyClock: {
        sleep: (ms: number) => {
          sleeps.push(ms);
          return Promise.resolve();
        },
      },
    },
  );
  return { result, sleeps };
}

describe("pr_merge VERIFY: merged 読戻しの伝播遅延吸収", () => {
  test("最初の読取が merged なら待機せず VERIFY を通過する", async () => {
    const { result, sleeps } = await runPrMergeThroughEngine([prReadReply("merged")]);
    expect(result.ok).toBe(true);
    expect(sleeps).toEqual([]);
  });

  test("伝播遅延（open）の後に merged を読めた場合、待機付き再照合で VERIFY を通過する", async () => {
    const { result, sleeps } = await runPrMergeThroughEngine([
      prReadReply("open"),
      prReadReply("open"),
      prReadReply("merged"),
    ]);
    expect(result.ok).toBe(true);
    expect(sleeps).toEqual([400, 1200]);
  });

  test("読取失敗は再照合で吸収され、後続の merged 読取で VERIFY を通過する", async () => {
    const { result, sleeps } = await runPrMergeThroughEngine([
      { ok: false, error: "transient read failure", exitCode: 1, failureClass: "operation-failed" },
      prReadReply("merged"),
    ]);
    expect(result.ok).toBe(true);
    expect(sleeps).toEqual([400]);
  });

  test("上限を超えて merged を確認できない場合、成功を返さず verification-incomplete となる", async () => {
    const { result, sleeps } = await runPrMergeThroughEngine([
      prReadReply("open"),
      prReadReply("open"),
      prReadReply("open"),
      prReadReply("open"),
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.failure.kind).toBe("verification-incomplete");
    expect(sleeps).toHaveLength(3);
  });
});
