// B3-5b 統合名簿の契約テスト（Issue #4034）。
//
// lib/workflow_trigger.ts 冒頭の統合名簿と実態の一致を機械検証する:
// - 削除対象: 両 checker が WORKFLOW_TRIGGER_ITEM 定数・対象集合導出・
//   frontmatter description 抽出をローカル二重保持していないこと
//   （同一検査の二重保守 0 件の静的検証）
// - 意図的に残す検査: 両 checker の検査段階（check 3 / AG-005）が実在すること
// - 正本資産の値と導出挙動の固定

import { afterAll, describe, expect, test } from "bun:test";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  CAPABILITY_WORKFLOW_PREFIX_SKILLS,
  WORKFLOW_TRIGGER_ITEM,
  WORKFLOW_TRIGGER_ITEM_FULL_FORM,
  commandBoundWorkflowSkillName,
  listCommandBoundWorkflowSkills,
  listSoftGuardWorkflowSkills,
  parseSkillFrontMatterFields,
} from "../../lib/workflow_trigger.ts";

const SCRIPTS_DIR = path.resolve(__dirname, "..");

function readCheckerSource(fileName: string): string {
  return fs.readFileSync(path.join(SCRIPTS_DIR, fileName), "utf-8");
}

describe("正本資産の値と導出挙動", () => {
  test("AG-004 検出語と Design 権威形", () => {
    expect(WORKFLOW_TRIGGER_ITEM).toBe("単独起動");
    expect(WORKFLOW_TRIGGER_ITEM_FULL_FORM).toBe(
      "単独起動（対応する /agentdev/* コマンド経由で利用すること）",
    );
    expect(WORKFLOW_TRIGGER_ITEM_FULL_FORM.startsWith(WORKFLOW_TRIGGER_ITEM)).toBe(true);
  });

  test("commandBoundWorkflowSkillName 導出", () => {
    expect(commandBoundWorkflowSkillName("demo")).toBe("agentdev-workflow-demo");
  });

  test("listCommandBoundWorkflowSkills: .md を結び付け README.md と非 .md を除外", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "wf-trigger-lib-"));
    ROOTS.push(root);
    const cmdDir = path.join(root, "src", "common", "commands", "agentdev");
    fs.mkdirSync(cmdDir, { recursive: true });
    fs.writeFileSync(path.join(cmdDir, "demo.md"), "# demo");
    fs.writeFileSync(path.join(cmdDir, "README.md"), "# index");
    fs.writeFileSync(path.join(cmdDir, "notes.txt"), "n");
    expect(listCommandBoundWorkflowSkills(root)).toEqual(
      new Set(["agentdev-workflow-demo"]),
    );
    expect(listCommandBoundWorkflowSkills(path.join(root, "missing"))).toEqual(
      new Set(),
    );
  });

  test("CAPABILITY_WORKFLOW_PREFIX_SKILLS 名簿は Design 節の4スキルを固定する", () => {
    expect(CAPABILITY_WORKFLOW_PREFIX_SKILLS).toEqual(
      new Set([
        "agentdev-workflow-lifecycle",
        "agentdev-workflow-routing",
        "agentdev-workflow-orchestration",
        "agentdev-workflow-templates",
      ]),
    );
  });

  test("listSoftGuardWorkflowSkills: command-bound と Capability 名簿を除外して内部 workflow skill を導出", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "wf-trigger-lib-"));
    ROOTS.push(root);
    const cmdDir = path.join(root, "src", "common", "commands", "agentdev");
    const skillsDir = path.join(root, "src", "common", "skills");
    fs.mkdirSync(cmdDir, { recursive: true });
    fs.mkdirSync(skillsDir, { recursive: true });
    fs.writeFileSync(path.join(cmdDir, "demo.md"), "# demo");
    for (const name of [
      "agentdev-workflow-demo",
      "agentdev-workflow-case-run",
      "agentdev-workflow-lifecycle",
      "agentdev-workflow-templates",
    ]) {
      fs.mkdirSync(path.join(skillsDir, name), { recursive: true });
    }
    fs.writeFileSync(path.join(skillsDir, "not-a-skill.txt"), "n");
    expect(listSoftGuardWorkflowSkills(root)).toEqual(
      new Set(["agentdev-workflow-case-run"]),
    );
    expect(listSoftGuardWorkflowSkills(path.join(root, "missing"))).toEqual(
      new Set(),
    );
  });

  test("parseSkillFrontMatterFields: 単一行抽出・trim・重複キー初出優先・frontmatter 不備は null", () => {
    const fields = parseSkillFrontMatterFields(
      '---\nname: agentdev-x\ndescription: "demo"。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。\ndescription: second\n---\n\nbody',
    );
    expect(fields?.name).toBe("agentdev-x");
    expect(fields?.description).toBe(
      '"demo"。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。',
    );
    expect(
      parseSkillFrontMatterFields("---\r\nname: crlf\r\ndescription: v\r\n---\r\n\r\nbody"),
    ).toEqual({ name: "crlf", description: "v" });
    expect(parseSkillFrontMatterFields("no frontmatter")).toBeNull();
    expect(parseSkillFrontMatterFields("---\nname: only-start\n")).toBeNull();
  });
});

describe("B3-5b 統合名簿と実態の一致", () => {
  test("削除対象: 残存 checker は WORKFLOW_TRIGGER_ITEM をローカル二重保持しない", () => {
    const src = readCheckerSource("lint_skills.ts");
    expect(src).not.toMatch(/const WORKFLOW_TRIGGER_ITEM\s*=/);
    expect(src).toContain('from "../lib/workflow_trigger.ts"');
  });

  test("削除対象: 旧ローカル導出・旧ローカル抽出の関数定義が残存しない", () => {
    expect(
      readCheckerSource("lint_skills.ts"),
    ).not.toMatch(/function listCommandBoundWorkflowSkills/);
  });

  test("意図的に残す検査: checker の検査段階が実在する", () => {
    const lint = readCheckerSource("lint_skills.ts");
    expect(lint).toContain('"workflow trigger item"');
  });

  test("検証エンジン本体は本不変式の検出語を所有しない（大規模検査器との責務境界）", () => {
    // 旧 check_integrity.ts は検証エンジン（cli.ts + rules レジストリ）へ統合済み。
    // 統合先の engine/cli.ts も trigger 語彙を所有しない境界を維持する。
    const integrity = fs.readFileSync(
      path.join(SCRIPTS_DIR, "cli.ts"),
      "utf-8",
    );
    expect(integrity).not.toContain("WORKFLOW_TRIGGER_ITEM");
    expect(integrity).not.toContain("workflow-soft-guard");
    expect(integrity).not.toContain('"workflow trigger item"');
  });
});

// 実行時 fixture の回収（REQ-118-003）: 清掃失敗は握りつぶさずテスト失敗として伝達する。
const ROOTS: string[] = [];
afterAll(() => {
  const failures: string[] = [];
  for (const root of ROOTS) {
    try {
      fs.rmSync(root, { recursive: true, force: true });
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
