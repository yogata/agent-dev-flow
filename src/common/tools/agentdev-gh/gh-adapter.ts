// agentdev-gh Custom Tool のホスト接続 adapter 共通部（GitHub 実行経路は gh 固定）。
//
// Custom Tool を登録できないホスト（Codex・Antigravity）の adapter が共通に持つ
// 処理（対象リポジトリ解決、gh 用 runner の構築、gh の事前認証確認、engine 実行）
// を所有する。実行経路の選択・切替の仕組みは持たず、常に既存の gh 用 runner
// （runner-cli.ts の CliRunner）を使う。gh CLI の既存の認証を使い、利用者に別途
// PAT の設定を要求しない。操作前に gh repo view で対象リポジトリへの認証と権限を
// 確認し、不足していれば GitHub 操作の前に停止する。いずれの失敗も暗黙の経路
// 切り替えを行わず、構造化失敗（GhToolResult）として返す。
//
// 対象リポジトリ解決は repo-resolution.ts、操作の実行は index.ts（engine・操作
// スペック・読戻し照合〔VERIFY〕）へ委譲する。

import * as os from "node:os";
import type { GhToolResult } from "./contracts.ts";
import { buildGhToolEnv } from "./engine.ts";
import { runAgentdevGhOperation } from "./index.ts";
import { createCliRunner, defaultGhExec, type GhExec } from "./runner-cli.ts";
import { defaultResolveRepo, type RepoResolution } from "./repo-resolution.ts";
import type { GhRunner } from "./runner.ts";

/** adapter の差し替え点（テストは偽実装を差し込める）。 */
export interface AgentdevGhAdapterDeps {
  /** 対象リポジトリ（owner/name）の解決。既定は環境変数 → gh repo view。 */
  readonly resolveRepo?: (worktree: string) => RepoResolution;
  /** gh の実行（事前確認と CliRunner の実行）。既定は実 gh。 */
  readonly execGh?: GhExec;
  readonly tmpDir?: () => string;
}

const NO_CONTINGENCY = { fallbacks: [], canContinue: false } as const;

function configFailure(detail: string): GhToolResult {
  return {
    ok: false,
    failure: {
      kind: "config-uninterpretable",
      retryable: false,
      detail,
      contingency: NO_CONTINGENCY,
    },
  };
}

/** gh repo view による事前確認（認証と対象リポジトリへの権限）。 */
function preflightGhRepo(
  exec: GhExec,
  repo: string,
): { ok: true } | { ok: false; detail: string } {
  const r = exec("gh", ["repo", "view", repo, "--json", "nameWithOwner"]);
  if (r.status === 0) return { ok: true };
  const stderr = r.stderr.trim();
  return {
    ok: false,
    detail:
      `gh route preflight failed for ${repo} (exit ${r.status ?? "null"}): ` +
      (stderr.length > 0
        ? stderr
        : "(empty stderr; check gh authentication and the AGENTDEV_GH_REPO setting)"),
  };
}

/** 1 操作をリポジトリ解決から engine 実行まで通す（失敗はすべて構造化 GhToolResult）。 */
export async function runAgentdevGhAdapter(
  deps: AgentdevGhAdapterDeps,
  worktree: string,
  rawRequest: unknown,
): Promise<GhToolResult> {
  const resolveRepo = deps.resolveRepo ?? defaultResolveRepo;
  const resolution = resolveRepo(worktree);
  if (resolution.repo === null) {
    const d = resolution.diagnostics;
    return configFailure(
      `cannot resolve the target repository (tried ${d.attemptedMeans.join(", ")}; ` +
        `gh exit ${d.ghExitCode ?? "n/a"}: ${d.ghStderrSummary}); ` +
        "set AGENTDEV_GH_REPO=owner/name or run inside a gh repository",
    );
  }
  const repo = resolution.repo;
  const exec = deps.execGh ?? defaultGhExec();
  const preflight = preflightGhRepo(exec, repo);
  if (!preflight.ok) {
    return configFailure(
      `${preflight.detail}; the gh route requires authentication and permission ` +
        "for the target repository before any GitHub operation",
    );
  }
  const runner: GhRunner = createCliRunner({
    repo,
    tempDir: deps.tmpDir?.() ?? os.tmpdir(),
    workspaceRoot: worktree,
    exec,
  });
  const env = buildGhToolEnv(
    { repo },
    { tempDir: () => deps.tmpDir?.() ?? os.tmpdir() },
    runner,
  );
  if (!env.ok) {
    return { ok: false, failure: env.failure };
  }
  return runAgentdevGhOperation(env.env, rawRequest, { cwd: worktree });
}

/** ホスト接続の操作契約 surface（共通 helper（four-combination-shared）と同じ呼出形式）。 */
export type AgentdevGhAdapterSurface = (
  args: { request: unknown },
  worktree: string,
) => Promise<{ output: string; metadata?: Record<string, unknown> }>;

/** deps から操作契約 surface を構築する。 */
export function createAgentdevGhAdapterSurface(
  deps: AgentdevGhAdapterDeps,
): AgentdevGhAdapterSurface {
  return async (args, worktree) => {
    const raw = args?.request;
    const operation =
      typeof raw === "object" && raw !== null && "operation" in raw
        ? String((raw as Record<string, unknown>).operation)
        : null;
    const result = await runAgentdevGhAdapter(deps, worktree, raw);
    return {
      output: JSON.stringify(result, null, 2),
      metadata: { ok: result.ok, operation },
    };
  };
}
