// cli-rule-input.test.ts — 検証エンジン cli.ts の --rule 入力検証（fail-closed）
// の spawn テスト。spawn 形式は req-id-roundtrip.test.ts に準じる。
//
// 未知 ID・値欠落（直後に別のフラグ、引数列の尽き、空文字列）は検査を
// 1 件も実行せず終了コード 2 で停止し、stdout にレポート JSON を出力しない。
// 既知 ID は現行どおり mode "rule"・rulesRun 1 で実行する。

import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { rules } from "../../rules/index.ts";

const script = join(process.cwd(), "src/common/skills/repo-agentdev-integrity/scripts/cli.ts");

describe("--rule 入力検証（fail-closed）", () => {
  // 期待値は規則レジストリの宣言から導出する（実装の出力から逆算しない）。
  const availableIds = rules.map((r) => r.id);
  const firstId = availableIds[0]!;
  expect(availableIds).not.toContain("IR-999");

  test("未知 ID は終了コード 2 で停止し stderr に指定 ID と選択可能 ID 一覧を含める", () => {
    const result = spawnSync(process.execPath, [script, "--rule", "IR-999", "--json"], {
      encoding: "utf8",
    });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("[integrity-engine]");
    expect(result.stderr).toContain("IR-999");
    expect(result.stderr).toContain(firstId);
  });

  test.each([
    { label: "引数列の尽き", args: ["--rule"] },
    { label: "直後に別のフラグ", args: ["--rule", "--json"] },
    { label: "空文字列", args: ["--rule", ""] },
  ])("値欠落（$label）は終了コード 2 で停止し未知 ID の文言と ID 一覧を含めない", ({ args }) => {
    const result = spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("[integrity-engine]");
    expect(result.stderr).toContain("--rule");
    expect(result.stderr).not.toContain("unknown rule id");
    expect(result.stderr).not.toContain("available");
    expect(result.stderr).not.toContain(firstId);
  });

  test("値欠落（直後に別のフラグ）で後続フラグを規則 ID として受理しない", () => {
    const result = spawnSync(process.execPath, [script, "--rule", "--json"], { encoding: "utf8" });
    expect(result.status).toBe(2);
    expect(result.stderr).not.toContain("--json");
  });

  // 既知 ID の実行はコミット済みの独立 fixture リポジトリに対して行う
  //（実リポジトリは作業中で未追跡ファイルを持ち得るため、終了コード 0 の
  // 決定的な証明には使えない）。
  const knownIdFixture = mkdtempSync(join(process.cwd(), ".agentdev/tmp/cli-rule-input-known-id-"));
  afterAll(() => rmSync(knownIdFixture, { recursive: true, force: true }));

  test("既知 ID は mode rule・rulesRun 1・終了コード 0 で実行する（非退行）", () => {
    // fixture は発番済み識別子や docs 配下のパスを持たない単純な追跡ファイルで
    // 構成する（配布物の追加行への識別子混入の回避）。
    mkdirSync(join(knownIdFixture, "records"), { recursive: true });
    writeFileSync(join(knownIdFixture, "records/notes.md"), "# notes\n\nplain text fixture\n", "utf8");
    expect(spawnSync("git", ["init", "--quiet"], { cwd: knownIdFixture }).status).toBe(0);
    expect(spawnSync("git", ["add", "records"], { cwd: knownIdFixture }).status).toBe(0);
    expect(
      spawnSync(
        "git",
        ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", "commit", "--quiet", "-m", "fixture"],
        { cwd: knownIdFixture },
      ).status,
    ).toBe(0);
    const result = spawnSync(
      process.execPath,
      [script, "--rule", "IR-067", "--json", "--root", knownIdFixture],
      { encoding: "utf8", maxBuffer: 10_000_000 },
    );
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).not.toBe("");
    const report = JSON.parse(result.stdout) as { mode: string; rulesRun: number };
    expect(report.mode).toBe("rule");
    expect(report.rulesRun).toBe(1);
  });
});
