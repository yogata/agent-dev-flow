//
// agentdev-gh-tool Plugin のテスト。
//
// 登録形状（registry が要求する args/description/execute）、実行の差し替え
// （投影パスの Local 実装検出）、fail-closed 出力（リポジトリ解決不能）を検証する。
// Local 実装の検出は scripts-behavior 形式の一時フィクスチャで行う（実環境に触れない）。
// 加えて公開スキーマと実行時 validator の一致性（実行時受理集合 ⊆ 公開スキーマ
// 許容集合）を検証する。


import { describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import {
  createAgentdevGhToolDefinition,
  createAgentdevGhToolPlugin,
  REQUEST_PROPERTY_SCHEMA,
  type ToolContext,
} from "../plugin.ts";
import type { GhRunner, GhRunnerReply, GhRunnerRequest } from "../../../../common/tools/agentdev-gh/runner.ts";
import { AGENTDEV_GH_OPERATION_SPECS, AGENTDEV_GH_TOOL_DESCRIPTION } from "../../../../common/tools/agentdev-gh/index.ts";
import { GH_TOOL_OPERATIONS } from "../../../../common/tools/agentdev-gh/contracts.ts";

function makeContext(worktree: string): ToolContext {
  return { sessionID: "s1", directory: worktree, worktree };
}

function fakeRunner(handler: (request: GhRunnerRequest) => Promise<GhRunnerReply>): GhRunner {
  return { run: handler };
}

describe("登録形状（OpenCode registry が要求する構造）", () => {
  test("plugin は tool.agentdev_gh に args/description/execute を持つ定義を返す", async () => {
    const server = createAgentdevGhToolPlugin({
      resolveRepo: () => "owner/repo",
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    const hooks = await server({ worktree: "C:/w", directory: "C:/w" });
    const tool = (hooks as { tool: Record<string, unknown> }).tool;
    expect(tool).toBeDefined();
    const def = tool["agentdev_gh"] as Record<string, unknown>;
    expect(typeof def.description).toBe("string");
    expect((def.description as string).length).toBeGreaterThan(0);
    expect(def.args).toBeDefined();
    const args = def.args as Record<string, unknown>;
    expect(Object.keys(args)).toEqual(["request"]);
    expect(typeof def.execute).toBe("function");
  });

  test("args.request の JSON Schema は22操作を enum で公開する", async () => {
    const server = createAgentdevGhToolPlugin({
      resolveRepo: () => "owner/repo",
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    const hooks = await server({ worktree: "C:/w", directory: "C:/w" });
    const def = ((hooks as { tool: Record<string, unknown> }).tool["agentdev_gh"] ?? {}) as {
      args: { request: { properties: Record<string, { type?: string; enum?: string[] }>; required: string[] } };
    };
    const request = def.args.request;
    expect(request.properties.operation?.enum).toHaveLength(22);
    expect(request.properties.operation?.enum).toContain("pr_update");
    expect(request.properties.operation?.enum).toContain("comment_create");
    expect(request.properties.operation?.enum).toContain("comment_list");
    expect(request.properties.operation?.enum).toContain("comment_update");
    expect(request.properties.operation?.enum).toContain("comment_delete");
    expect(request.properties.operation?.enum).toContain("release_create");
    expect(request.properties.operation?.enum).toContain("release_list");
    expect(request.properties.operation?.enum).toContain("release_read");
    expect(request.properties.operation?.enum).toContain("release_publish");
    expect(request.properties.operation?.enum).not.toContain("issue_comment");
    expect(request.properties.operation?.enum).not.toContain("release_update");
    expect(request.properties.operation?.enum).not.toContain("release_delete");
    expect(request.properties.operation?.enum).not.toContain("release_create_published");
    expect(request.required).toEqual(["operation"]);
    expect(request.properties.draft).toBeUndefined();
    expect(request.properties.approvalBasis).toBeDefined();
    expect(request.properties.approvalBasis?.type).toBe("string");
    expect(request.properties.commentId).toBeDefined();
    expect(request.properties.commentId?.type).toBe("string");
    expect(request.properties.labels).toBeDefined();
    expect(
      (request.properties.labels as { description: string }).description,
    ).toContain("issue_list");
    expect(
      (request.properties.labels as { description: string }).description,
    ).toContain("required for issue_create");
    expect(request.properties.tagName).toBeDefined();
    expect(request.properties.tagName?.type).toBe("string");
    expect(request.properties.prerelease).toBeDefined();
    expect(request.properties.prerelease?.type).toBe("boolean");
  });

  test("公開スキーマの operation enum は操作カタログと一致する", () => {
    const schemaEnum = REQUEST_PROPERTY_SCHEMA.properties.operation.enum;
    expect([...schemaEnum].sort()).toEqual([...GH_TOOL_OPERATIONS].sort());
  });

  test("説明文は engine 原本（AGENTDEV_GH_TOOL_DESCRIPTION）と同一である（B3-5e 原本参照の固定）", () => {
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () => "owner/repo",
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    expect(def.description).toBe(AGENTDEV_GH_TOOL_DESCRIPTION);
  });
});

describe("公開スキーマと実行時 validator の一致性（実行時受理集合 ⊆ 公開スキーマ許容集合）", () => {
  /** 各操作の実行時 validator を通過する代表要求（validator 受理の最小証拠コーパス）。 */
  const VALID_CORPUS: Record<string, unknown>[] = [
    { operation: "issue_create", title: "T", body_file: "b.md", labels: ["bug"] },
    { operation: "issue_create", title: "T", body_file: "b.md", labels: [], role: "tracking" },
    { operation: "issue_create", title: "T", body: "B", labels: ["bug"] },
    { operation: "issue_read", number: 7 },
    { operation: "issue_update", number: 7, title: "T" },
    { operation: "issue_update", number: 7, body_file: "b.md" },
    { operation: "issue_update", number: 7, labels: ["bug"] },
    { operation: "issue_close", number: 7 },
    { operation: "issue_close", number: 7, reason: "not_planned" },
    { operation: "issue_list" },
    { operation: "issue_list", role: "tracking", state: "open", labels: ["x"], search: "語" },
    { operation: "issue_reopen", number: 7 },
    { operation: "pr_create", title: "P", body_file: "b.md", base: "main", head: "feature/x" },
    { operation: "pr_create", title: "P", body_file: "b.md", base: "main", head: "feature/x", number: 7 },
    { operation: "pr_create", title: "P", body: "B", base: "main", head: "feature/x" },
    { operation: "pr_read", number: 9 },
    { operation: "pr_merge", number: 9, method: "squash" },
    { operation: "pr_changed_files", number: 9 },
    { operation: "pr_mergeable", number: 9 },
    { operation: "pr_update", number: 9, title: "P" },
    { operation: "pr_update", number: 9, body_file: "b.md" },
    { operation: "pr_update", number: 9, title: "P", body_file: "b.md" },
    { operation: "pr_close", number: 9 },
    { operation: "pr_list" },
    { operation: "pr_list", state: "open", labels: ["bug"], search: "語" },
    { operation: "comment_create", number: 7, body_file: "b.md" },
    { operation: "comment_create", number: 7, body: "B" },
    { operation: "comment_list", number: 7 },
    { operation: "comment_update", commentId: "101", body_file: "b.md" },
    { operation: "comment_delete", commentId: "101" },
    { operation: "release_create", tagName: "v1.2.3", title: "t", body_file: "b.md", prerelease: false },
    { operation: "release_create", tagName: "v1.2.3-rc.1", title: "t", body_file: "b.md", prerelease: true },
    { operation: "release_create", tagName: "v1.2.3", title: "t", body: "B", prerelease: false },
    { operation: "release_list" },
    { operation: "release_read", tagName: "v1.2.3" },
    { operation: "release_publish", tagName: "v1.2.3", approvalBasis: "HITL 質問 ID: Q-1、回答の記録参照: Q-1-answer" },
  ];

  test("実行時 validator が受理する全操作の要求は公開スキーマの許容集合に含まれる", () => {
    const properties = REQUEST_PROPERTY_SCHEMA.properties;
    for (const request of VALID_CORPUS) {
      const spec = AGENTDEV_GH_OPERATION_SPECS.find(
        (s) => s.operation === (request as { operation: string }).operation,
      );
      if (spec === undefined) throw new Error(`spec missing for corpus entry: ${JSON.stringify(request)}`);
      const validated = spec.validate(request);
      if (!validated.ok) {
        throw new Error(
          `corpus entry rejected by runtime validator: ${JSON.stringify(request)} (${validated.error.code} ${validated.error.field})`,
        );
      }
      for (const [key, value] of Object.entries(request)) {
        const prop = properties[key as keyof typeof properties] as
          | { type?: string; enum?: unknown[] }
          | undefined;
        if (prop === undefined) {
          throw new Error(`runtime-accepted field is not in the public schema: ${key}`);
        }
        const actualType = Array.isArray(value) ? "array" : typeof value;
        if (prop.type !== undefined && prop.type !== actualType) {
          const integerOk =
            prop.type === "integer" && actualType === "number" && Number.isInteger(value);
          if (!integerOk) {
            throw new Error(`field ${key}: schema type ${prop.type} does not accept ${actualType}`);
          }
        }
        if (prop.enum !== undefined && !prop.enum.includes(value)) {
          throw new Error(`field ${key}: value ${String(value)} is not in the schema enum`);
        }
      }
    }
  });

  test("全操作のスペックが定義されている（カタログと過不足なし）", () => {
    expect(AGENTDEV_GH_OPERATION_SPECS.length).toBe(GH_TOOL_OPERATIONS.length);
    const specOps = new Set(AGENTDEV_GH_OPERATION_SPECS.map((s) => s.operation));
    for (const op of GH_TOOL_OPERATIONS) {
      expect(specOps.has(op)).toBe(true);
    }
  });
});

describe("実行（注入 runner による成功・失敗）", () => {
  const deps = {
    resolveRepo: () => "owner/repo" as string | null,
    createRunner: () =>
      fakeRunner(async (request) => {
        if (request.operation === "issue_read") {
          return {
            ok: true,
            payload: { number: 7, title: "T", body: "B", state: "open", labels: [], role: "case", closeReason: null },
          };
        }
        return { ok: false, error: "unexpected op", exitCode: 1, failureClass: "operation-failed" };
      }),
  };

  test("issue_read は検証通過時に ok:true を返す", async () => {
    const def = createAgentdevGhToolDefinition(deps);
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    const parsed = JSON.parse(result.output) as { ok: boolean };
    expect(parsed.ok).toBe(true);
    expect(result.metadata?.ok).toBe(true);
  });

  test("VERIFY 不一致は ok:false（verification-incomplete）を返す", async () => {
    const worktree = fs.mkdtempSync(path.join(os.tmpdir(), "plugin-verify-"));
    const bodyFile = path.join(worktree, "body.md");
    fs.writeFileSync(bodyFile, "B", "utf8");
    const failing = {
      ...deps,
      createRunner: () =>
        fakeRunner(async (request) => {
          if (request.operation === "issue_create") {
            return { ok: true, payload: { number: 8, url: "https://example/i/8" } };
          }
          return { ok: true, payload: { number: 8, title: "different", body: "B", state: "open", labels: [], role: "case", closeReason: null } };
        }),
    };
    const def = createAgentdevGhToolDefinition(failing);
    const result = await def.execute(
      { request: { operation: "issue_create", title: "T", body_file: bodyFile, labels: [] } },
      makeContext(worktree),
    );
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("verification-incomplete");
    fs.rmSync(worktree, { recursive: true, force: true });
  });

  test("リポジトリ解決不能は config-uninterpretable で fail-closed", async () => {
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () => null,
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("config-uninterpretable");
  });

  test("契約外フィールドの要求は invalid-input を返す", async () => {
    const def = createAgentdevGhToolDefinition(deps);
    const result = await def.execute(
      { request: { operation: "issue_read", number: 7, assignee: "x" } },
      makeContext("C:/w"),
    );
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string; detail: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("invalid-input");
    expect(parsed.failure.detail).toContain("assignee");
  });
});

describe("failure detail 診断情報（リポジトリ解決失敗時）", () => {
  function failingRepoDeps() {
    return {
      resolveRepo: () =>
        ({
          repo: null,
          diagnostics: {
            attemptedMeans: [
              "AGENTDEV_GH_REPO environment variable (not set)",
              "gh repo view",
            ],
            ghExitCode: 1,
            ghStderrSummary: "gh: To get started with GitHub CLI, please run: gh auth login",
          },
        }) as const,
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    };
  }

  test("解決失敗偽実装の config-uninterpretable detail に解決手段・終了コード・stderr 要因・解決手続き導線が含まれる", async () => {
    const def = createAgentdevGhToolDefinition(failingRepoDeps());
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string; detail: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("config-uninterpretable");
    expect(parsed.failure.detail).toContain("AGENTDEV_GH_REPO environment variable (not set)");
    expect(parsed.failure.detail).toContain("gh repo view");
    expect(parsed.failure.detail).toContain("gh repo view exitCode=1");
    expect(parsed.failure.detail).toContain("gh repo view stderr cause: gh: To get started with GitHub CLI");
    expect(parsed.failure.detail).toContain("set AGENTDEV_GH_REPO=owner/name");
  });

  test("診断情報があっても fail-closed 挙動は維持される（成功扱いにしない）", async () => {
    const def = createAgentdevGhToolDefinition(failingRepoDeps());
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    expect(result.metadata?.ok).toBe(false);
    const parsed = JSON.parse(result.output) as { ok: boolean };
    expect(parsed.ok).toBe(false);
  });

  test("診断情報を持たない null 返却の resolveRepo でも解決手続き導線つき detail で fail-closed する", async () => {
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () => null,
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string; detail: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("config-uninterpretable");
    expect(parsed.failure.detail).toContain("set AGENTDEV_GH_REPO=owner/name");
  });

  test("TS-003(a): gh repo view 起動不能（spawnSync エラー種別・stderr 空）の診断情報を detail へ転記し fail-closed を維持する", async () => {
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () =>
        ({
          repo: null,
          diagnostics: {
            attemptedMeans: [
              "AGENTDEV_GH_REPO environment variable (not set)",
              "gh repo view",
            ],
            ghExitCode: null,
            ghStderrSummary: "spawn gh ENOENT",
          },
        }) as const,
      createRunner: () =>
        fakeRunner(async () => ({ ok: false, error: "unused", exitCode: 1, failureClass: "operation-failed" })),
    });
    const result = await def.execute({ request: { operation: "issue_read", number: 7 } }, makeContext("C:/w"));
    const parsed = JSON.parse(result.output) as { ok: boolean; failure: { kind: string; detail: string } };
    expect(parsed.ok).toBe(false);
    expect(parsed.failure.kind).toBe("config-uninterpretable");
    expect(parsed.failure.detail).toContain("AGENTDEV_GH_REPO environment variable (not set)");
    expect(parsed.failure.detail).toContain("gh repo view exitCode=null");
    expect(parsed.failure.detail).toContain("spawn gh ENOENT");
    expect(result.metadata?.ok).toBe(false);
  });
});

describe("ローカル版差し替え（投影パスの Local 実装検出）", () => {
  test("投影パスに runner-local.ts がある場合は Local 実装を使用する", async () => {
    const worktree = fs.mkdtempSync(path.join(os.tmpdir(), "tmp-plugin-local-"));
    const projectionDir = path.join(worktree, ".opencode", "tools", "agentdev-gh");
    fs.mkdirSync(projectionDir, { recursive: true });
    fs.writeFileSync(
      path.join(projectionDir, "runner-local.ts"),
      [
        'import type { GhRunner } from "../../../../../../../src/common/tools/agentdev-gh/runner.ts";',
        "export function createLocalRunner(options: { issuesDir: string }): GhRunner {",
        "  return {",
        "    async run(request) {",
        "      if (request.operation === \"issue_read\") {",
        "        return { ok: true, payload: { number: 1, title: \"LOCAL\", body: \"B\", state: \"open\", labels: [], role: \"case\", closeReason: null } };",
        "      }",
        "      return { ok: false, error: \"local stub: unsupported op\", exitCode: null };",
        "    },",
        "  };",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () => "owner/repo",
    });
    const result = await def.execute({ request: { operation: "issue_read", number: 1 } }, makeContext(worktree));
    const parsed = JSON.parse(result.output) as { ok: boolean; success?: { title: string } };
    expect(parsed.ok).toBe(true);
    expect(parsed.success?.title).toBe("LOCAL");
    fs.rmSync(worktree, { recursive: true, force: true });
  });

  test("投影パスに runner-local.ts がない場合は GitHub 実装を使用する", async () => {
    const worktree = fs.mkdtempSync(path.join(os.tmpdir(), "tmp-plugin-gh-"));
    const def = createAgentdevGhToolDefinition({
      resolveRepo: () => "owner/repo",
      createRunner: () =>
        fakeRunner(async (request) => {
          if (request.operation === "issue_read") {
            return { ok: true, payload: { number: 2, title: "GITHUB", body: "B", state: "open", labels: [], role: "case", closeReason: null } };
          }
          return { ok: false, error: "unexpected", exitCode: 1, failureClass: "operation-failed" };
        }),
    });
    const result = await def.execute({ request: { operation: "issue_read", number: 2 } }, makeContext(worktree));
    const parsed = JSON.parse(result.output) as { ok: boolean; success?: { title: string } };
    expect(parsed.ok).toBe(true);
    expect(parsed.success?.title).toBe("GITHUB");
    fs.rmSync(worktree, { recursive: true, force: true });
  });

  test("異なる worktree を渡した場合はそれぞれ独立に runner と repo を束縛する", async () => {
    const createdFor: string[] = [];
    const def = createAgentdevGhToolDefinition({
      resolveRepo: (worktree) => (worktree.endsWith("wt-a") ? "owner/repo-a" : "owner/repo-b"),
      createRunner: (worktree, repo) => {
        createdFor.push(`${path.basename(worktree)}:${repo}`);
        return fakeRunner(async () => ({
          ok: true,
          payload: { number: 1, title: repo, body: "B", state: "open", labels: [], role: "case", closeReason: null },
        }));
      },
    });
    const rA = await def.execute({ request: { operation: "issue_read", number: 1 } }, makeContext("C:/tmp/wt-a"));
    const rB = await def.execute({ request: { operation: "issue_read", number: 1 } }, makeContext("C:/tmp/wt-b"));
    const rA2 = await def.execute({ request: { operation: "issue_read", number: 1 } }, makeContext("C:/tmp/wt-a"));
    expect((JSON.parse(rA.output) as { success?: { title: string } }).success?.title).toBe("owner/repo-a");
    expect((JSON.parse(rB.output) as { success?: { title: string } }).success?.title).toBe("owner/repo-b");
    expect((JSON.parse(rA2.output) as { success?: { title: string } }).success?.title).toBe("owner/repo-a");
    expect(createdFor).toEqual(["wt-a:owner/repo-a", "wt-b:owner/repo-b"]);
  });

  test("Local 投影パスがある場合は resolveRepo 失敗時でも Local 実装として動作する", async () => {
    const worktree = fs.mkdtempSync(path.join(os.tmpdir(), "tmp-plugin-local-norepo-"));
    try {
      const projectionDir = path.join(worktree, ".opencode", "tools", "agentdev-gh");
      fs.mkdirSync(projectionDir, { recursive: true });
      fs.writeFileSync(
        path.join(projectionDir, "runner-local.ts"),
        [
          'import type { GhRunner } from "../../../../../../../src/common/tools/agentdev-gh/runner.ts";',
          "export function createLocalRunner(): GhRunner {",
          "  return {",
          "    async run() {",
          '      return { ok: true, payload: { number: 1, title: "LOCAL-NO-REPO", body: "B", state: "open", labels: [], role: "case", closeReason: null } };',
          "    },",
          "  };",
          "}",
          "",
        ].join("\n"),
        "utf8",
      );
      const def = createAgentdevGhToolDefinition({ resolveRepo: () => null });
      const result = await def.execute({ request: { operation: "issue_read", number: 1 } }, makeContext(worktree));
      const parsed = JSON.parse(result.output) as { ok: boolean; success?: { title: string } };
      expect(parsed.ok).toBe(true);
      expect(parsed.success?.title).toBe("LOCAL-NO-REPO");
    } finally {
      fs.rmSync(worktree, { recursive: true, force: true });
    }
  });
});
