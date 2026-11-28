// Senpi 向け Custom Tool `agentdev_gh` の登録単位。
//
// 操作契約・fail-closed ゲート・VERIFY は Tool engine（src/common/tools/agentdev-gh/）が
// 所有し、本モジュールは Tool 登録単位と、引数（host 非依存公開スキーマの参照）、
// 結果（SenpiToolResult への直列化）、実行 context（worktree から runner 構築）の
// 変換のみを担う。
//
// バックエンド選択（単一選択。両バックエンドの同時有効化は行わない）:
//   - 既定: GitHub 実装（runner-cli.ts）で gh CLI を実行する
//   - ローカル版: Senpi 向け投影パスに Local 実装（runner-local.ts）が存在する場合、
//     それを動的に読み込んで差し替える。Workflow は差を認識しない
//
// 公開スキーマ・リポジトリ解決は host 非依存の正本（public-schema.ts、
// repo-resolution.ts）を参照する（ホスト別複製を持たない）。

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { pathToFileURL } from "node:url";
import {
  AGENTDEV_GH_TOOL_DESCRIPTION,
  runAgentdevGhOperation,
} from "../../../common/tools/agentdev-gh/index.ts";
import { createCliRunner } from "../../../common/tools/agentdev-gh/runner-cli.ts";
import { buildGhToolEnv } from "../../../common/tools/agentdev-gh/engine.ts";
import { AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA } from "../../../common/tools/agentdev-gh/public-schema.ts";
import { defaultResolveRepo, type RepoResolution } from "../../../common/tools/agentdev-gh/repo-resolution.ts";
import type { CloseAcceptanceIo } from "../../../common/tools/agentdev-gh/close-acceptance.ts";
import type { GhRunner } from "../../../common/tools/agentdev-gh/runner.ts";
import type { SenpiToolContext, SenpiToolDefinition, SenpiToolResult } from "../tool-registration.ts";

/** Senpi 向け Local 実装の投影パス（worktree 相対。仮確定、Design確定候補参照）。 */
export const LOCAL_RUNNER_PROJECTION = path.join(".senpi", "tools", "agentdev-gh", "runner-local.ts");

/** 依存の注入点（テストは偽実装を差し込める）。 */
export interface AgentdevGhSenpiDeps {
  /** リポジトリ（owner/name）の解決。失敗時は null。既定は gh repo view と環境変数。 */
  readonly resolveRepo?: (worktree: string) => string | RepoResolution | null;
  /** 実行の構築。既定は投影パスの Local 実装検出 → GitHub 実装。 */
  readonly createRunner?: (worktree: string, repo: string) => GhRunner | Promise<GhRunner>;
  /** Local 実装投影パスの検出。既定は worktree 配下の LOCAL_RUNNER_PROJECTION。 */
  readonly detectLocalRunner?: (worktree: string) => string | null;
  /** issue_close の終了前提検証が読み取る判定記録 I/O（省略時は既定の node 実装）。 */
  readonly closeAcceptanceIo?: CloseAcceptanceIo;
  readonly tmpDir?: () => string;
}

function defaultDetectLocalRunner(worktree: string): string | null {
  const localPath = path.join(worktree, LOCAL_RUNNER_PROJECTION);
  return fs.existsSync(localPath) ? localPath : null;
}

function createDefaultRunner(
  detectLocalRunner: (worktree: string) => string | null,
  closeAcceptanceIo?: CloseAcceptanceIo,
): (worktree: string, repo: string) => Promise<GhRunner> {
  return async (worktree: string, repo: string): Promise<GhRunner> => {
    const localPath = detectLocalRunner(worktree);
    if (localPath !== null) {
      const mod = (await import(pathToFileURL(localPath).href)) as {
        createLocalRunner?: (options: { issuesDir: string; closeAcceptanceIo?: CloseAcceptanceIo }) => GhRunner;
      };
      if (typeof mod.createLocalRunner === "function") {
        return mod.createLocalRunner({ issuesDir: path.join(worktree, ".agentdev", "issues"), ...(closeAcceptanceIo !== undefined ? { closeAcceptanceIo } : {}) });
      }
      // 破損した Local 実装投影は GitHub 実装へ暗黙 fallback させず fail-closed する（必須能力不足の暗黙吸収禁止）。
      throw new Error(
        `the Local runner projection at ${LOCAL_RUNNER_PROJECTION} exists but does not export createLocalRunner; ` +
          `the Local backend selection is broken and must not silently fall back to the GitHub implementation`,
      );
    }
    return createCliRunner({ repo, tempDir: os.tmpdir(), workspaceRoot: worktree, ...(closeAcceptanceIo !== undefined ? { closeAcceptanceIo } : {}) });
  };
}

/** 登録する Tool 定義（host 非依存の構造的定義。zod 非依存）。 */
export function createAgentdevGhSenpiRegistration(deps: AgentdevGhSenpiDeps = {}): SenpiToolDefinition {
  // worktree ごとに単一 runner を構築・保持する（異なる worktree 間の混同を防ぐ）。
  const cachedByWorktree = new Map<string, { readonly runner: GhRunner; readonly repo: string }>();

  function resolveRepoFor(worktree: string): { readonly repo: string } | { readonly error: string } {
    const resolution = deps.resolveRepo ? deps.resolveRepo(worktree) : defaultResolveRepo(worktree);
    const repo = typeof resolution === "string" ? resolution : (resolution?.repo ?? null);
    if (repo !== null) {
      return { repo };
    }
    return {
      error: `cannot resolve the target repository (set AGENTDEV_GH_REPO=owner/name or run inside a gh repo)`,
    };
  }

  async function runnerFor(
    worktree: string,
  ): Promise<{ readonly runner: GhRunner; readonly repo: string } | { readonly error: string }> {
    const key = path.resolve(worktree);
    const cached = cachedByWorktree.get(key);
    if (cached !== undefined) return cached;

    const detect = deps.detectLocalRunner ?? defaultDetectLocalRunner;
    if (deps.createRunner === undefined && detect(worktree) !== null) {
      let runner: GhRunner;
      try {
        runner = await createDefaultRunner(detect, deps.closeAcceptanceIo)(worktree, "local/issues");
      } catch (e) {
        return { error: e instanceof Error ? e.message : String(e) };
      }
      const resolvedRepo = resolveRepoFor(worktree);
      const repo = "repo" in resolvedRepo ? resolvedRepo.repo : "local/issues";
      const entry = { runner, repo };
      cachedByWorktree.set(key, entry);
      return entry;
    }

    const resolvedRepo = resolveRepoFor(worktree);
    if ("error" in resolvedRepo) {
      return resolvedRepo;
    }
    const create = deps.createRunner ?? createDefaultRunner(detect, deps.closeAcceptanceIo);
    let runner: GhRunner;
    try {
      runner = await create(worktree, resolvedRepo.repo);
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
    const entry = { runner, repo: resolvedRepo.repo };
    cachedByWorktree.set(key, entry);
    return entry;
  }

  return {
    name: "agentdev_gh",
    description: AGENTDEV_GH_TOOL_DESCRIPTION,
    args: {
      request: AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA,
    },
    async execute(args, context: SenpiToolContext): Promise<SenpiToolResult> {
      const raw = args?.request;
      const operation =
        typeof raw === "object" && raw !== null && "operation" in raw
          ? String((raw as Record<string, unknown>).operation)
          : null;
      const resolved = await runnerFor(context.worktree);
      if ("error" in resolved) {
        return {
          title: `agentdev_gh ${operation ?? "?"} failed (config-uninterpretable)`,
          output: JSON.stringify(
            {
              ok: false,
              failure: { kind: "config-uninterpretable", retryable: false, detail: resolved.error },
            },
            null,
            2,
          ),
          metadata: { ok: false, operation },
        };
      }
      const env = buildGhToolEnv(
        { repo: resolved.repo },
        { tempDir: () => deps.tmpDir?.() ?? os.tmpdir() },
        resolved.runner,
      );
      if (!env.ok) {
        return {
          title: `agentdev_gh ${operation ?? "?"} failed (${env.failure.kind})`,
          output: JSON.stringify({ ok: false, failure: env.failure }, null, 2),
          metadata: { ok: false, operation },
        };
      }
      const result = await runAgentdevGhOperation(env.env, raw, {
        cwd: context.worktree,
        ...(deps.closeAcceptanceIo !== undefined
          ? { closeAcceptanceIo: deps.closeAcceptanceIo }
          : {}),
      });
      const ok = result.ok;
      return {
        title: ok
          ? `agentdev_gh ${result.success.operation} ok`
          : `agentdev_gh ${operation ?? "?"} failed (${result.failure.kind})`,
        output: JSON.stringify(result, null, 2),
        metadata: { ok, operation },
      };
    },
  };
}
