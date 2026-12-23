//
// pr_close・pr_list・pr_read の CI 検査結果の契約テスト（読み戻しを模した runner による検証）。
//
// 実 GitHub への副作用を持たない（GhRunner 側実装を使用する）。CliRunner レベルの
// API 写像・ページング・CI 正規化の組合せは runner-cli.test.ts が所有し、本テストは
// engine の VERIFY 義務（読み戻し確認、時間変化 READ 値の非照合、自己整合）を所有する。
//

import { describe, expect, test } from "bun:test";
import {
  buildGhToolEnv,
  type PathProber,
} from "../engine.ts";
import { AGENTDEV_GH_OPERATION_SPECS, runAgentdevGhOperation } from "../index.ts";
import { validateOperationInput } from "../operation-catalog.ts";
import { prNumber } from "../contracts.ts";
import type { GhRunner, GhRunnerReply, GhRunnerRequest } from "../runner.ts";

const okProber: PathProber = { tempDir: () => "/tmp" };
const VALID_CONFIG = { repo: "owner/repo" };

function makeEnv(handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>) {
  const runner: GhRunner = { run: handler };
  const env = buildGhToolEnv(VALID_CONFIG, okProber, runner);
  if (!env.ok) throw new Error(`unexpected env failure: ${env.failure.detail}`);
  return env.env;
}

function unexpectedReply(): GhRunnerReply {
  return { ok: false, error: "unexpected operation", exitCode: 0, failureClass: "operation-failed" };
}

describe("pr_close の読み戻し（WRITE・統合せずに閉じる）", () => {
  test("pr_close は閉じた後の読み戻しで state=closed を確認してから成功を返す", async () => {
    const calls: string[] = [];
    let closed = false;
    const env = makeEnv(async (req) => {
      calls.push(req.operation);
      if (req.operation === "pr_close") {
        closed = true;
        return { ok: true, payload: { number: 7, state: "closed" } };
      }
      if (req.operation === "pr_read") {
        if (!closed) {
          return { ok: false, error: "read-back before close", exitCode: 0, failureClass: "operation-failed" };
        }
        return {
          ok: true,
          payload: {
            number: 7,
            title: "T",
            body: "B",
            state: "closed",
            mergeable: "MERGEABLE",
            isDraft: false,
            checks: [],
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_close", number: 7 });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_close") {
      expect(res.success).toEqual({ operation: "pr_close", number: prNumber(7), state: "closed" });
    }
    // 統合（pr_merge）の副作用は発生しない。
    expect(calls.includes("pr_merge")).toBe(false);
    // 副作用後の読み戻し（pr_read）が実行されている（読み戻し確認の義務）。
    expect(calls.includes("pr_read")).toBe(true);
  });

  test("pr_close の読み戻しの state が closed でない場合は成功を返さない（verification-incomplete）", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_close") {
        return { ok: true, payload: { number: 7, state: "closed" } };
      }
      if (req.operation === "pr_read") {
        return {
          ok: true,
          payload: {
            number: 7,
            title: "T",
            body: "B",
            state: "open",
            mergeable: "MERGEABLE",
            isDraft: false,
            checks: [],
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_close", number: 7 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_close が読み戻しを返さない場合は成功を返さない（verification-incomplete）", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_close") {
        return { ok: true, payload: { number: 7, state: "closed" } };
      }
      return { ok: false, error: "read-back failed", exitCode: 1, failureClass: "operation-failed" };
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_close", number: 7 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });
});

describe("pr_list の一覧完全性（READ・自己整合）", () => {
  test("pr_list は完全一覧を返す（重複番号の応答は自己整合違反として拒否する）", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_list") {
        return {
          ok: true,
          payload: {
            pullRequests: [
              { number: 3, title: "A", url: "https://example/p/3", state: "open", labels: [] },
              { number: 5, title: "B", url: "https://example/p/5", state: "closed", labels: ["bug"] },
              { number: 3, title: "A2", url: "https://example/p/3", state: "open", labels: [] },
            ],
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_list" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_list は state 絞り込み指定に対する絞り込み違反の応答を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_list") {
        return {
          ok: true,
          payload: {
            pullRequests: [
              { number: 3, title: "A", url: "https://example/p/3", state: "open", labels: [] },
            ],
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_list", state: "closed" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_list は state=closed 指定で merged（統合済みで閉じられた）を含む一覧を受理する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_list") {
        return {
          ok: true,
          payload: {
            pullRequests: [
              { number: 5, title: "B", url: "https://example/p/5", state: "closed", labels: [] },
              { number: 7, title: "C", url: "https://example/p/7", state: "merged", labels: [] },
            ],
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_list", state: "closed" });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_list") {
      expect(res.success.pullRequests.map((p) => p.state)).toEqual(["closed", "merged"]);
    }
  });
});

describe("pr_read の CI 検査結果（時間変化 READ 値・連続読取の非一致要求）", () => {
  test("pr_read は CI 検査結果が時間変化した連続読取でも成功する（連続読取の一致を成功条件としない）", async () => {
    let readCount = 0;
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_read") {
        readCount += 1;
        // 1 回目（実行応答）は保留、2 回目（読み戻し照合）は成功へ時間変化する。
        const checks = readCount === 1
          ? [{ name: "ci", conclusion: "pending" }]
          : [{ name: "ci", conclusion: "success" }];
        return {
          ok: true,
          payload: {
            number: 7,
            title: "T",
            body: "B",
            state: "open",
            mergeable: "MERGEABLE",
            isDraft: false,
            checks,
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_read", number: 7 });
    expect(res.ok).toBe(true);
    if (res.ok && res.success.operation === "pr_read") {
      // 成功結果は実行応答時点の正規化値であり、時間変化は失敗扱いにしない。
      expect(res.success.checks).toEqual([{ name: "ci", conclusion: "pending" }]);
      expect(res.success.checksSummary).toBe("pending");
    }
  });

  test("pr_read は CI 検査結果の一覧と集約の矛盾する応答を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_read") {
        return {
          ok: true,
          payload: {
            number: 7,
            title: "T",
            body: "B",
            state: "open",
            mergeable: "MERGEABLE",
            isDraft: false,
            checks: [{ name: "ci", conclusion: "success" }],
            checksSummary: "failed",
          },
        };
      }
      return unexpectedReply();
    });
    const res = await runAgentdevGhOperation(env, { operation: "pr_read", number: 7 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("operation-failed");
  });
});

describe("pr_close と pr_list の公開入力契約（実行時 validator との一致）", () => {
  const specOf = (op: string) => {
    const spec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === op);
    if (spec === undefined) throw new Error(`spec missing for operation: ${op}`);
    return spec;
  };

  test("pr_close と pr_list の正要求は原本テーブルの共通入力検査と実行時 validator の双方で受理される", () => {
    expect(validateOperationInput("pr_close", { operation: "pr_close", number: 1 })).toBeNull();
    expect(validateOperationInput("pr_list", { operation: "pr_list" })).toBeNull();
    expect(
      validateOperationInput("pr_list", { operation: "pr_list", state: "open", labels: ["a"], search: "q" }),
    ).toBeNull();
    expect(specOf("pr_close").validate({ operation: "pr_close", number: 1 }).ok).toBe(true);
    expect(specOf("pr_list").validate({ operation: "pr_list" }).ok).toBe(true);
    expect(
      specOf("pr_list").validate({ operation: "pr_list", state: "open", labels: ["a"], search: "q" }).ok,
    ).toBe(true);
  });

  test("pr_list は GitHub API のページングを指定する入力を公開入力契約として受理しない", () => {
    const paging = validateOperationInput("pr_list", { operation: "pr_list", page: 2 });
    expect(paging?.error.code).toBe("unknown-field");
    expect(paging?.error.field).toBe("page");
    const perPage = validateOperationInput("pr_list", { operation: "pr_list", per_page: 50 });
    expect(perPage?.error.code).toBe("unknown-field");
    expect(perPage?.error.field).toBe("per_page");
    expect(specOf("pr_list").validate({ operation: "pr_list", page: 2 }).ok).toBe(false);
  });

  test("pr_close は number を必須とし、reopen 相当の state 指定（state: open）を契約外フィールドとして拒否する", () => {
    const missing = validateOperationInput("pr_close", { operation: "pr_close" });
    expect(missing?.error.code).toBe("missing-field");
    expect(missing?.error.field).toBe("number");
    const reopenLike = validateOperationInput("pr_close", { operation: "pr_close", number: 1, state: "open" });
    expect(reopenLike?.error.code).toBe("unknown-field");
    expect(reopenLike?.error.field).toBe("state");
    expect(specOf("pr_close").validate({ operation: "pr_close" }).ok).toBe(false);
    expect(specOf("pr_close").validate({ operation: "pr_close", number: 1, state: "open" }).ok).toBe(false);
  });
});
