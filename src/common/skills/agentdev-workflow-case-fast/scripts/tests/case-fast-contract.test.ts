import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "../../../../../..");
const CMD_PATH = resolve(REPO_ROOT, "src/common/commands/agentdev/case-fast.md");
const README_PATH = resolve(REPO_ROOT, "src/common/commands/agentdev/README.md");
const SKILL_DIR = resolve(REPO_ROOT, "src/common/skills/agentdev-workflow-case-fast");
const SKILL_PATH = resolve(SKILL_DIR, "SKILL.md");

describe("agentdev-workflow-case-fast contract", () => {
  test("公開コマンド定義が薄い委譲入口として存在し README に登録されている", () => {
    expect(existsSync(CMD_PATH)).toBe(true);
    const cmd = readFileSync(CMD_PATH, "utf8");
    expect(cmd).toContain("agentdev-workflow-case-fast");
    expect(cmd).toContain("src/common/commands/agentdev/README.md");

    const readme = readFileSync(README_PATH, "utf8");
    expect(readme).toContain("/agentdev/case-fast");
  });

  test("SKILL.md が references/ なしで 10,000 bytes 以下かつ必須節を含む", () => {
    expect(existsSync(SKILL_PATH)).toBe(true);
    expect(existsSync(resolve(SKILL_DIR, "references"))).toBe(false);

    const skillBytes = Buffer.byteLength(readFileSync(SKILL_PATH, "utf8"), "utf8");
    expect(skillBytes).toBeLessThanOrEqual(10_000);

    const skill = readFileSync(SKILL_PATH, "utf8");
    for (const heading of [
      "## 適用条件（入口境界）",
      "## 禁止・エスカレーション条件",
      "## 手順（1 Issue / 1 PR）",
      "## 履歴と正しさの担保（不変条件）",
      "## 完了報告",
    ]) {
      expect(skill).toContain(heading);
    }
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
