//
// 3 skill scripts 配下の typecheck 組込み検査。
//
// 本体リポジトリの品質検査経路（integrity suite・bun test 分割①）から
// agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の
// 3 skill scripts 配下の typecheck（tsc --noEmit）を実行し、緑（exit 0）を機械検証する。
// bun test 正規形（QG-4 3 cwd 分割実行）の実行経路・検査対象集合を変化させない
// （本テストは分割① integrity suite の対象である）。対象ディレクトリは repo ルート
// 基準（lib/cli_utils.ts の findRepoRoot。worktree 判定対応）で解決する。
// 依存未解決環境では bun:test の正式な skip として表示し、合格として扱わない
// （skip 文言は実因と一致させる）。

import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import * as path from "node:path";
import { findRepoRoot } from "../../lib/cli_utils.ts";

const repoRoot = findRepoRoot(import.meta.dir);
const TARGET_SCRIPTS_DIRS = [
  "agentdev-decision-file-manager",
  "agentdev-epic-tracker",
  "agentdev-skill-resolution",
].map((name) => ({
  name,
  dir: path.join(repoRoot, "src", "common", "skills", name, "scripts"),
}));

// 子プロセス（bun run typecheck = tsc --noEmit）を起動するため、
// テスト単位の timeout を明示指定する。
const TYPECHECK_TEST_TIMEOUT_MS = 60000;

describe("3 skill scripts typecheck の品質検査経路組込み", () => {
  for (const target of TARGET_SCRIPTS_DIRS) {
    // 依存（typescript・@types/bun）が未解決の場合は typecheck を実行できないため、
    // 既存例（case_run_scripts_typecheck.test.ts）と同一の条件付き skip 形で
    // 正式な skip として表示する（console.warn + return による合格扱いは行わない）。
    const typecheckDepsReady =
      existsSync(path.join(target.dir, "node_modules", "typescript")) &&
      existsSync(path.join(target.dir, "node_modules", "@types", "bun"));
    const it_typecheck = typecheckDepsReady ? test : test.skip;
    const skipNote = typecheckDepsReady
      ? ""
      : `（skip: ${target.name} scripts の依存 typescript・@types/bun が未解決。正規整備手段: bun install --cwd src/common/skills/${target.name}/scripts）`;
    it_typecheck(
      `${target.name}/scripts 配下の tsc --noEmit が緑であること${skipNote}`,
      () => {
        const result = spawnSync("bun", ["run", "typecheck"], {
          cwd: target.dir,
          encoding: "utf8",
          timeout: TYPECHECK_TEST_TIMEOUT_MS,
        });
        if (result.status !== 0) {
          console.error(`[${target.name} typecheck output]`, result.stdout, result.stderr);
        }
        expect(result.status).toBe(0);
      },
      TYPECHECK_TEST_TIMEOUT_MS,
    );
  }
});
