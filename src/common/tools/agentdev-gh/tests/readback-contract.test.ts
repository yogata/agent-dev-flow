//
// GitHub 共通操作の読み戻し照合・構成拒否・末尾改行/長文保全・重複防止の契約テスト。
//

import { afterAll, describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { parseCloseAcceptanceRecord } from "../close-acceptance.ts";
import {
  buildGhToolEnv,
  interpretGhToolConfig,
  resolveToolPaths,
  type PathProber,
} from "../engine.ts";
import { runAgentdevGhOperation } from "../index.ts";
import type { GhRunner, GhRunnerReply, GhRunnerRequest } from "../runner.ts";
import { deriveCloseReason, TRACKING_ROLE_LABEL } from "../tracking-schema.ts";

const okProber: PathProber = { tempDir: () => "/tmp" };
const VALID_CONFIG = { repo: "owner/repo" };

// body_file 要求の本文ファイル（一時ディレクトリ。テスト終了後に回収する）。
// 本文ファイルは「作業ツリー配下」の境界判定を通すため、runAgentdevGhOperation の
// deps.cwd を本文ファイルのディレクトリへ設定する。
const bodyDirs: string[] = [];
function makeBodyFile(content: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "readback-body-"));
  bodyDirs.push(dir);
  const file = path.join(dir, "body.md");
  fs.writeFileSync(file, content, "utf8");
  return file;
}
function bodyFileDeps(bodyFile: string): { cwd: string } {
  return { cwd: path.dirname(bodyFile) };
}
afterAll(() => {
  for (const dir of bodyDirs) fs.rmSync(dir, { recursive: true, force: true });
});

function makeRunner(handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>): GhRunner {
  return { run: handler };
}

function makeEnv(handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>) {
  const env = buildGhToolEnv(VALID_CONFIG, okProber, makeRunner(handler));
  if (!env.ok) throw new Error(`unexpected env failure: ${env.failure.detail}`);
  return env.env;
}

describe("不正 config・パス・日付・closeReason の拒否", () => {
  test.each([
    ["親ディレクトリ参照 owner", { repo: "../repo" }],
    ["ドットのみ owner", { repo: "./repo" }],
    ["ドットのみ name", { repo: "owner/." }],
    ["親ディレクトリ参照 name", { repo: "owner/.." }],
    ["ホスト名なし apiBaseUrl", { repo: "owner/repo", apiBaseUrl: "https://" }],
    ["空パスのみ apiBaseUrl", { repo: "owner/repo", apiBaseUrl: "https:///" }],
    ["空白を含む apiBaseUrl", { repo: "owner/repo", apiBaseUrl: "https://example.com /api" }],
    ["ポートのみ apiBaseUrl", { repo: "owner/repo", apiBaseUrl: "https://:443" }],
  ])("interpretGhToolConfig は不正設定を拒否する（%s）", (_label, raw) => {
    const res = interpretGhToolConfig(raw);
    expect(res.ok).toBe(false);
  });

  test.each([
    ["相対パス", "tmp"],
    ["カレント相対パス", "./tmp"],
    ["親相対パス", "../tmp"],
  ])("resolveToolPaths は相対パスを拒否する（%s）", (_label, dir) => {
    const res = resolveToolPaths({ tempDir: () => dir });
    expect(res.ok).toBe(false);
  });

  test.each([
    ["2月30日", "2026-02-30T00:00:00Z"],
    ["非閏年2月29日", "2026-02-29T00:00:00Z"],
    ["4月31日", "2026-04-31T12:00:00Z"],
    ["13月", "2026-13-01T00:00:00Z"],
    ["25時", "2026-01-01T25:00:00Z"],
  ])("parseCloseAcceptanceRecord は暦上不正な日付を拒否する（%s）", (_label, generatedAt) => {
    const res = parseCloseAcceptanceRecord(
      JSON.stringify({
        issueNumber: 1,
        targetRevision: "2026-01-01T00:00:00Z",
        generatedAt,
        accepted: true,
      }),
    );
    expect(res.ok).toBe(false);
  });

  test("deriveCloseReason は closed で理由 null/未知値を completed として推測しない", () => {
    expect(deriveCloseReason([TRACKING_ROLE_LABEL], "closed", null)).toBeNull();
    expect(deriveCloseReason([TRACKING_ROLE_LABEL], "closed", undefined)).toBeNull();
    expect(deriveCloseReason([TRACKING_ROLE_LABEL], "closed", "unknown")).toBeNull();
    expect(deriveCloseReason([TRACKING_ROLE_LABEL], "closed", "completed")).toBe("completed");
    expect(deriveCloseReason([TRACKING_ROLE_LABEL], "closed", "not_planned")).toBe("not_planned");
  });
});

describe("結果不明時の重複防止（retryable: false）", () => {
  test("副作用操作で成功応答が契約に適合せず解析不能な場合、retryable は false になる", async () => {
    const env = makeEnv(async () => ({
      ok: true,
      // number 欠落で parseSuccess が null を返す（副作用実行後の応答解析不能）
      payload: { url: "https://example/i/1" },
    }));
    const bodyFile = makeBodyFile("B");
    const result = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, bodyFileDeps(bodyFile));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.failure.kind).toBe("operation-failed");
      expect(result.failure.retryable).toBe(false);
    }
  });
});

describe("全書込み・読取操作の読み戻し照合（反例拒否）", () => {
  test("issue_create は読み戻しの本文不一致を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "issue_create") {
        return { ok: true, payload: { number: 1, url: "https://example/i/1" } };
      }
      return {
        ok: true,
        payload: { number: 1, title: "T", body: "wrong-body", state: "open", labels: [], role: "case" },
      };
    });
    const bodyFile = makeBodyFile("expected-body");
    const res = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, bodyFileDeps(bodyFile));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("issue_create は読み戻しのラベル不一致を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "issue_create") {
        return { ok: true, payload: { number: 1, url: "https://example/i/1" } };
      }
      return {
        ok: true,
        payload: { number: 1, title: "T", body: "B", state: "open", labels: ["other"], role: "case" },
      };
    });
    const bodyFile = makeBodyFile("B");
    const res = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: ["bug"],
    }, bodyFileDeps(bodyFile));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("issue_read は要求番号と異なる番号の応答を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "issue_read" && req.args.number === 10) {
        return {
          ok: true,
          payload: { number: 20, title: "T", body: "B", state: "open", labels: [], role: "case" },
        };
      }
      return {
        ok: true,
        payload: { number: 20, title: "T", body: "B", state: "open", labels: [], role: "case" },
      };
    });
    const res = await runAgentdevGhOperation(env, { operation: "issue_read", number: 10 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("comment_list は要求 Issue 番号と異なる番号の応答を拒否する", async () => {
    const env = makeEnv(async () => ({
      ok: true,
      payload: { number: 99, comments: [] },
    }));
    const res = await runAgentdevGhOperation(env, { operation: "comment_list", number: 10 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_read は要求番号と異なる番号の応答を拒否する", async () => {
    const env = makeEnv(async () => ({
      ok: true,
      payload: {
        number: 20,
        title: "PR",
        body: "B",
        state: "open",
        mergeable: "MERGEABLE",
        isDraft: false,
        checks: [],
      },
    }));
    const res = await runAgentdevGhOperation(env, { operation: "pr_read", number: 10 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_create は明示的な head 所有者（owner:branch）の相違を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "pr_create") {
        return { ok: true, payload: { number: 5, url: "https://example/p/5" } };
      }
      return {
        ok: true,
        payload: {
          number: 5,
          title: "PR",
          body: "B",
          state: "open",
          mergeable: "MERGEABLE",
          isDraft: false,
          base: "main",
          head: "my-owner:feat/x",
          createBody: "B",
        },
      };
    });
    const bodyFile = makeBodyFile("B");
    const res = await runAgentdevGhOperation(env, {
      operation: "pr_create",
      title: "PR",
      body_file: bodyFile,
      base: "main",
      head: "other-owner:feat/x",
    }, bodyFileDeps(bodyFile));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("release_create は読み戻しの題名・本文の不一致を拒否する", async () => {
    const mismatchTitleEnv = makeEnv(async (req) => {
      if (req.operation === "release_create") {
        return {
          ok: true,
          payload: { tagName: "v1.0.0", url: "https://example/r/1", draft: true, prerelease: false },
        };
      }
      return {
        ok: true,
        payload: {
          releases: [
            { tagName: "v1.0.0", title: "wrong-title", body: "body", draft: true, prerelease: false, url: "https://example/r/1" },
          ],
        },
      };
    });
    const titleFile = makeBodyFile("body");
    const r1 = await runAgentdevGhOperation(mismatchTitleEnv, {
      operation: "release_create",
      tagName: "v1.0.0",
      title: "expected-title",
      body_file: titleFile,
      prerelease: false,
    }, bodyFileDeps(titleFile));
    expect(r1.ok).toBe(false);

    const mismatchBodyEnv = makeEnv(async (req) => {
      if (req.operation === "release_create") {
        return {
          ok: true,
          payload: { tagName: "v1.0.0", url: "https://example/r/1", draft: true, prerelease: false },
        };
      }
      return {
        ok: true,
        payload: {
          releases: [
            { tagName: "v1.0.0", title: "expected-title", body: "wrong-body", draft: true, prerelease: false, url: "https://example/r/1" },
          ],
        },
      };
    });
    const bodyFile = makeBodyFile("expected-body");
    const r2 = await runAgentdevGhOperation(mismatchBodyEnv, {
      operation: "release_create",
      tagName: "v1.0.0",
      title: "expected-title",
      body_file: bodyFile,
      prerelease: false,
    }, bodyFileDeps(bodyFile));
    expect(r2.ok).toBe(false);
  });

  test("release_read は要求タグと異なるタグの応答を拒否する", async () => {
    const env = makeEnv(async () => ({
      ok: true,
      payload: {
        tagName: "v2.0.0",
        title: "v2",
        body: "B",
        draft: false,
        prerelease: false,
        url: "https://example/r/2",
        publishedAt: "2026-01-01T00:00:00Z",
      },
    }));
    const res = await runAgentdevGhOperation(env, { operation: "release_read", tagName: "v1.0.0" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("comment_delete は要求コメント ID と異なる ID の応答を拒否する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "comment_delete") {
        return { ok: true, payload: { commentId: "200", number: 1 } };
      }
      return { ok: true, payload: { number: 1, comments: [] } };
    });
    const res = await runAgentdevGhOperation(env, { operation: "comment_delete", commentId: "100" });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });

  test("pr_merge は mergeCommit 不一致を拒否し、一致時に成功する", async () => {
    const mismatchEnv = makeEnv(async (req) => {
      if (req.operation === "pr_merge") {
        return { ok: true, payload: { number: 9, merged: true, mergeCommit: "deadbeef" } };
      }
      return {
        ok: true,
        payload: {
          number: 9,
          title: "PR",
          body: "B",
          state: "merged",
          mergeable: "UNKNOWN",
          isDraft: false,
          mergeCommit: "other-sha",
        },
      };
    });
    const r1 = await runAgentdevGhOperation(mismatchEnv, {
      operation: "pr_merge",
      number: 9,
      method: "squash",
      commitHash: "deadbeef",
    });
    expect(r1.ok).toBe(false);
    if (!r1.ok) expect(r1.failure.kind).toBe("verification-incomplete");

    const okEnv = makeEnv(async (req) => {
      if (req.operation === "pr_merge") {
        return { ok: true, payload: { number: 9, merged: true, mergeCommit: "deadbeef" } };
      }
      return {
        ok: true,
        payload: {
          number: 9,
          title: "PR",
          body: "B",
          state: "merged",
          mergeable: "UNKNOWN",
          isDraft: false,
          mergeCommit: "deadbeef",
        },
      };
    });
    const r2 = await runAgentdevGhOperation(okEnv, {
      operation: "pr_merge",
      number: 9,
      method: "squash",
      commitHash: "deadbeef",
    });
    expect(r2.ok).toBe(true);
  });
});

describe("末尾改行・長文・UTF-8 保全（sha256 正規化照合）", () => {
  test("issue_create は長文・UTF-8 を正規化後の sha256 照合で確認し、末尾改行と CRLF の差異を吸収する", async () => {
    const longBody = `${"日本語の長文テスト行。\r\n".repeat(600)}末尾\r\n`;
    let storedBody = "";
    const envOk = makeEnv(async (req) => {
      if (req.operation === "issue_create") {
        storedBody = String(req.args.body ?? "");
        return { ok: true, payload: { number: 1, url: "https://example/i/1" } };
      }
      return {
        ok: true,
        payload: { number: 1, title: "長文", body: storedBody, state: "open", labels: [], role: "case" },
      };
    });
    const bodyFile = makeBodyFile(longBody);
    const okRes = await runAgentdevGhOperation(envOk, {
      operation: "issue_create",
      title: "長文",
      body_file: bodyFile,
      labels: [],
    }, bodyFileDeps(bodyFile));
    expect(okRes.ok).toBe(true);

    // 読み戻しの末尾の改行と CRLF は物理表現の差異として吸収される（7 操作共通の正規化）。
    const envTrimmed = makeEnv(async (req) => {
      if (req.operation === "issue_create") {
        return { ok: true, payload: { number: 1, url: "https://example/i/1" } };
      }
      return {
        ok: true,
        payload: {
          number: 1,
          title: "長文",
          body: longBody.replace(/\r\n/g, "\n").replace(/\n+$/, ""),
          state: "open",
          labels: [],
          role: "case",
        },
      };
    });
    const trimmedFile = makeBodyFile(longBody);
    const failRes = await runAgentdevGhOperation(envTrimmed, {
      operation: "issue_create",
      title: "長文",
      body_file: trimmedFile,
      labels: [],
    }, bodyFileDeps(trimmedFile));
    expect(failRes.ok).toBe(true);
  });

  test("issue_create は正規化後に同数の文字置換を sha256 の不一致として検出する", async () => {
    const env = makeEnv(async (req) => {
      if (req.operation === "issue_create") {
        return { ok: true, payload: { number: 1, url: "https://example/i/1" } };
      }
      return {
        ok: true,
        payload: { number: 1, title: "T", body: "本文Ｂ", state: "open", labels: [], role: "case" },
      };
    });
    const bodyFile = makeBodyFile("本文B");
    const res = await runAgentdevGhOperation(env, {
      operation: "issue_create",
      title: "T",
      body_file: bodyFile,
      labels: [],
    }, bodyFileDeps(bodyFile));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.failure.kind).toBe("verification-incomplete");
  });
});
