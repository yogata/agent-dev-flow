//
// Local ツール package（agentdev-gh/local）の typecheck 組込み検査（REQ-113-002）。
//
// 本体リポジトリの品質検査経路（integrity suite・bun test 分割①）から Local
// package の typecheck（tsc --noEmit）を実行し、緑（exit 0）を機械検証する。
// 対象 package は repo ルート基準（lib/cli_utils.ts の findRepoRoot。worktree
// 判定対応）で解決する。依存未解決環境では bun:test の正式な skip として表示し、
// 合格として扱わない（skip 文言は実因と一致させる）。

import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import * as path from "node:path";
import { findRepoRoot } from "../../lib/cli_utils.ts";

const repoRoot = findRepoRoot(import.meta.dir);
const localPackageDir = path.join(
  repoRoot,
  "src",
  "common",
  "tools",
  "agentdev-gh",
  "local",
);

// 依存（typescript・@types/bun）が未解決の場合は typecheck を実行できないため、
// 既存例（trusted-distribution-gate/launcher.test.ts）と同一の条件付き skip 形で
// 正式な skip として表示する（console.warn + return による合格扱いは行わない）。
const typecheckDepsReady =
  existsSync(path.join(localPackageDir, "node_modules", "typescript")) &&
  existsSync(path.join(localPackageDir, "node_modules", "@types", "bun"));
const it_typecheck = typecheckDepsReady ? test : test.skip;
const skipNote = typecheckDepsReady
  ? ""
  : "（skip: local package の依存 typescript・@types/bun が未解決。正規整備手段: bun install --cwd src/common/tools/agentdev-gh/local）";

describe("REQ-113-002: local package typecheck の品質検査経路組込み", () => {
  it_typecheck(`agentdev-gh/local の tsc --noEmit が緑であること${skipNote}`, () => {
    const result = spawnSync("bun", ["run", "typecheck"], {
      cwd: localPackageDir,
      encoding: "utf8",
    });
    if (result.status !== 0) {
      console.error("[REQ-113-002 typecheck output]", result.stdout, result.stderr);
    }
    expect(result.status).toBe(0);
  }, 30000);
});
