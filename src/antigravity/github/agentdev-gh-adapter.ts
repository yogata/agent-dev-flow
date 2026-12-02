// Antigravity ホスト接続領域の agentdev_gh adapter（Custom Tool 未登録ホスト向けの操作契約提供面）。
//
// Antigravity は Custom Tool を登録できないため、GitHub 操作は本 adapter が共通の
// agentdev_gh 操作契約（engine・操作スペック・VERIFY）を提供する。実行経路は
// gh に固定されており、既存の gh 用 runner（gh CLI）を使う。gh CLI の既存の
// 認証を使い、利用者に PAT の追加設定を要求しない。経路の選択・切替の仕組みは
// 持たず、gh の認証・権限が不足する場合は GitHub 操作の前に停止する。
// agent は本ファイルを導入先リポジトリ root から bun で起動する:
//   bun .agents/agentdev/antigravity/github/agentdev-gh-adapter.ts --input request.json
// （起動手順の案内は agentdev-host-github-guidance スキルが所有する）

import * as fs from "node:fs";
import {
  createAgentdevGhAdapterSurface,
  type AgentdevGhAdapterDeps,
  type AgentdevGhAdapterSurface,
} from "../../common/tools/agentdev-gh/gh-adapter.ts";
import { runAgentdevGhAdapterCli } from "../../common/tools/agentdev-gh/gh-adapter-cli.ts";

/** Antigravity adapter の既定 deps（gh 経路固定。差し替え点は共通部と同じ）。 */
export const antigravityAgentdevGhAdapterDeps: AgentdevGhAdapterDeps = {};

/** Antigravity 向けの操作契約 surface（共通 helper と同じ形。テストが利用する）。 */
export function createAntigravityAgentdevGhSurface(): AgentdevGhAdapterSurface {
  return createAgentdevGhAdapterSurface(antigravityAgentdevGhAdapterDeps);
}

if (import.meta.main) {
  process.exitCode = await runAgentdevGhAdapterCli(
    antigravityAgentdevGhAdapterDeps,
    process.cwd(),
    process.argv.slice(2),
    {
      readFile: (p) => fs.readFileSync(p, "utf8"),
      stdout: (t) => process.stdout.write(`${t}\n`),
    },
  );
}
