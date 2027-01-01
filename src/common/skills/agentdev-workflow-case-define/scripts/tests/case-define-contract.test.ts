import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "../../../../../..");
const CMD_PATH = resolve(REPO_ROOT, "src/common/commands/agentdev/case-define.md");
const README_PATH = resolve(REPO_ROOT, "src/common/commands/agentdev/README.md");
const SKILL_DIR = resolve(REPO_ROOT, "src/common/skills/agentdev-workflow-case-define");
const SKILL_PATH = resolve(SKILL_DIR, "SKILL.md");

describe("agentdev-workflow-case-define contract", () => {
  test("公開コマンド定義が薄い委譲入口として存在し README に登録されている", () => {
    expect(existsSync(CMD_PATH)).toBe(true);
    const cmd = readFileSync(CMD_PATH, "utf8");
    expect(cmd).toContain("agentdev-workflow-case-define");
    expect(cmd).toContain("src/common/commands/agentdev/README.md");

    const readme = readFileSync(README_PATH, "utf8");
    expect(readme).toContain("/agentdev/case-define");
  });

  test("SKILL.md が references/ なしで 10,000 bytes 以下かつ必須節・要件キーワードを含む", () => {
    expect(existsSync(SKILL_PATH)).toBe(true);
    expect(existsSync(resolve(SKILL_DIR, "references"))).toBe(false);

    const skill = readFileSync(SKILL_PATH, "utf8");
    expect(Buffer.byteLength(skill, "utf8")).toBeLessThanOrEqual(10_000);

    for (const heading of [
      "## 適用条件と経路選択",
      "## 2 つの実行モード",
      "## 対論レビューの発動条件",
      "## 手順（直接編集・設計 PR 1 本で完結）",
      "## 最小テンプレート（本ファイル完結）",
      "## 不変条件・停止条件",
      "## 完了報告",
    ]) {
      expect(skill).toContain(heading);
    }

    expect(skill).toContain("壁打ちモード");
    expect(skill).toContain("確定入力直行モード");
    expect(skill).toContain("中間ドラフト");
    expect(skill).toContain("設計 PR のマージをもって実行準備完了");
  });

  test("配布物ゼロ汚染およびホスト非依存を満たす", () => {
    const reqIdPattern = /\bREQ-\d+/;
    const docsPathPattern = /\bdocs\//;
    const hostNamePattern = /\b(opencode|hermes|codex|antigravity)\b/i;

    for (const path of [CMD_PATH, SKILL_PATH]) {
      const content = readFileSync(path, "utf8");
      expect(reqIdPattern.test(content)).toBe(false);
      expect(docsPathPattern.test(content)).toBe(false);
      expect(hostNamePattern.test(content)).toBe(false);
    }
  });
});
