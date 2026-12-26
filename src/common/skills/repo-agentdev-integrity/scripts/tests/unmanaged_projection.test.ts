// IR-016 の管理外パス除外の文脈 (IntegrityContext) 経由の統合テスト。
// 一時 git リポジトリで追跡状態と ignore 規則を作り、次の比較対象の決定を検証する:
// - 追跡済みで ignore 規則に合致するファイルは比較対象 (同一内容なら違反なし)
// - 未追跡で ignore 規則に合致するファイル (依存整備の副産物) は除外
// - 未追跡で ignore 規則に合致しないファイルは比較対象
// - git 除外解決の問い合わせは repo root を cwd として行われるため、
//   repo root と異なる cwd からの起動でも同じ結果になる
// - git 管理外の判定が不能な文脈 (git 作業ツリーでない) では全件を比較する

import { afterAll, describe, expect, test } from "bun:test";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildContext } from "../../engine/context.ts";
import { compareCopyProjection } from "../../rules/ir-016.ts";

const CANONICAL = "src/common/skills/repo-sample";
const PROJECTION = ".opencode/skills/repo-sample";

// 実行時 fixture の回収: 清掃失敗は握りつぶさずテスト失敗として伝達する。
const ROOTS: string[] = [];
afterAll(() => {
  const failures: string[] = [];
  for (const root of ROOTS) {
    try {
      rmSync(root, { recursive: true, force: true });
    } catch (error) {
      failures.push(`${root}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (failures.length > 0) {
    throw new Error(
      `fixture cleanup failed (${failures.length}/${ROOTS.length} roots):\n${failures.join("\n")}`,
    );
  }
});

function makeRoot(): string {
  const root = mkdtempSync(path.join(tmpdir(), "integrity-unmanaged-"));
  ROOTS.push(root);
  return root;
}

function write(root: string, rel: string, content: string): void {
  const abs = path.join(root, ...rel.split("/"));
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, content, "utf-8");
}

function git(root: string, args: string[]): void {
  execFileSync("git", args, { cwd: root, encoding: "utf-8" });
}

function violationMessages(root: string): string[] {
  const ctx = buildContext(root);
  return compareCopyProjection(ctx, CANONICAL, PROJECTION).map((v) => v.message);
}

/** git 作業ツリーの fixture。追跡・未追跡・ignore の状態を混在させる。 */
function makeGitRoot(): string {
  const root = makeRoot();
  write(root, ".gitignore", "node_modules/\nbun.lock\n");
  // 追跡対象・同一内容
  write(root, `${CANONICAL}/engine/types.ts`, "export const a = 1;\n");
  write(root, `${PROJECTION}/engine/types.ts`, "export const a = 1;\n");
  // 追跡対象・内容不一致
  write(root, `${CANONICAL}/lib/a.ts`, "export const b = 1;\n");
  write(root, `${PROJECTION}/lib/a.ts`, "export const b = 2;\n");
  // 追跡済みで ignore 規則に合致 (強制追加)。同一内容 → 比較対象として違反なし
  write(root, `${CANONICAL}/bun.lock`, "tracked-lock-v1\n");
  write(root, `${PROJECTION}/bun.lock`, "tracked-lock-v1\n");
  git(root, ["init", "--quiet"]);
  git(root, ["config", "core.autocrlf", "false"]);
  git(root, ["config", "user.name", "test"]);
  git(root, ["config", "user.email", "test@example.invalid"]);
  git(root, ["add", ".gitignore", `${CANONICAL}/engine/types.ts`, `${PROJECTION}/engine/types.ts`, `${CANONICAL}/lib/a.ts`, `${PROJECTION}/lib/a.ts`]);
  git(root, ["add", "-f", `${CANONICAL}/bun.lock`, `${PROJECTION}/bun.lock`]);
  git(root, ["commit", "--quiet", "-m", "fixture"]);
  // 未追跡で ignore 規則に合致 (依存整備の副産物)。原本側のみ
  write(root, `${CANONICAL}/node_modules/lib/index.js`, "m\n");
  // 未追跡で ignore 規則に合致しない新規ファイル。copy 投影側のみ
  write(root, `${PROJECTION}/rules/new-rule.ts`, "export const c = 1;\n");
  return root;
}

describe("IR-016 の比較対象と管理外パス (文脈経由)", () => {
  test("追跡済み ignore 合致は比較対象・未追跡 ignore 合致は除外・未追跡非 ignore は比較対象", () => {
    const root = makeGitRoot();
    const ctx = buildContext(root);
    const unmanaged = ctx.listUnmanagedPaths();
    if (unmanaged === null) {
      throw new Error("git 作業ツリーの fixture で管理外判定が不能になりました");
    }
    // 追跡済み bun.lock は管理外の集合に含まれない (比較対象のまま)
    expect(unmanaged.has(`${CANONICAL}/bun.lock`)).toBe(false);
    // 未追跡かつ ignore の node_modules は管理外
    expect(unmanaged!.has(`${CANONICAL}/node_modules/lib/index.js`)).toBe(true);

    const messages = violationMessages(root);
    // 内容不一致 (追跡対象) は検出される
    expect(messages.some((m) => m.includes("content mismatch") && m.includes("lib/a.ts"))).toBe(true);
    // 追跡対象の bun.lock は同一内容なので違反なし (比較対象であることの間接証拠)
    expect(messages.filter((m) => m.includes("bun.lock"))).toEqual([]);
    // 未追跡で ignore 合致の node_modules (片側のみ) は除外される
    expect(messages.filter((m) => m.includes("node_modules"))).toEqual([]);
    // 未追跡で ignore 非合致の新規ファイル (片側のみ) は検出される
    expect(messages.some((m) => m.includes("new-rule.ts"))).toBe(true);
  });

  test("repo root と異なる cwd から起動しても同じ結果になる", () => {
    const root = makeGitRoot();
    const expected = JSON.stringify(violationMessages(root));
    const scratch = makeRoot();
    const engineUrl = pathToFileURL(path.resolve(import.meta.dir, "../../engine/context.ts")).href;
    const rulesUrl = pathToFileURL(path.resolve(import.meta.dir, "../../rules/ir-016.ts")).href;
    const code = [
      `const { buildContext } = await import(${JSON.stringify(engineUrl)});`,
      `const { compareCopyProjection } = await import(${JSON.stringify(rulesUrl)});`,
      `const ctx = buildContext(${JSON.stringify(root)});`,
      `const out = compareCopyProjection(ctx, ${JSON.stringify(CANONICAL)}, ${JSON.stringify(PROJECTION)}).map((v) => v.message);`,
      "console.log(JSON.stringify(out));",
    ].join("\n");
    const result = spawnSync(process.execPath, ["-e", code], { cwd: scratch, encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout)).toEqual(JSON.parse(expected));
  });

  test("git 管理外の判定が不能な文脈 (git 作業ツリーでない) では全件を比較する", () => {
    const root = makeRoot(); // git init しない
    write(root, `${CANONICAL}/engine/types.ts`, "export const a = 1;\n");
    write(root, `${PROJECTION}/engine/types.ts`, "export const a = 1;\n");
    write(root, `${CANONICAL}/node_modules/lib/index.js`, "m\n");
    const ctx = buildContext(root);
    expect(ctx.listUnmanagedPaths()).toBeNull();
    const messages = violationMessages(root);
    // 判定不能 → 除外せず全件比較 → 片側のみの node_modules も違反
    expect(messages.some((m) => m.includes("node_modules") && m.includes("missing from copy projection"))).toBe(true);
  });
});
