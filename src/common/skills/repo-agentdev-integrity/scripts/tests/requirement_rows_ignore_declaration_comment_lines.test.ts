// 要求文書の要件行抽出が ADF-COVERS 宣言コメント行の影響を受けないことの回帰検証。
// 宣言コメント行の有無・内容のみが異なる 2 つの要求文書から、要件行の集合と
// 行本文が同一に抽出されることを固定する。抽出は check と同一の
// currentRequirementLineIds（agentdev-traceability scripts/lib）を直接利用し、
// 実リポジトリの状態は pin しない（一時 fixture のみを使用）。

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { currentRequirementLineIds } from "../../../../skills/agentdev-traceability/scripts/lib/requirements.ts";

// 前提ディレクトリの自動作成（worktree 等 .agentdev 未整備環境での mkdtempSync ENOENT fail を解消する）。
// 後片付け契約は rmSync 対象を mkdtempSync 自己生成物に限定する。
mkdirSync(join(process.cwd(), ".agentdev/tmp"), { recursive: true });
const root = mkdtempSync(join(process.cwd(), ".agentdev/tmp/req-rows-decl-comment-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const REQUIREMENTS_DIR = "req-docs";
const REQ_DOC = "REQ-998.md";
// 架空の concrete 要件行 ID（実在する発番済み ID を使わない）。
const ROW_A = ["REQ", "998", "001"].join("-");
const ROW_B = ["REQ", "998", "002"].join("-");
// 宣言コメントにのみ登場させ、テーブル行として存在しない ID（抽出に混入したら差分になる監視役）。
const DECL_ONLY_A = ["REQ", "998", "003"].join("-");
const DECL_ONLY_B = ["REQ", "998", "004"].join("-");
const DECL_ONLY_C = ["REQ", "998", "005"].join("-");
const DECL_ONLY_D = ["REQ", "998", "006"].join("-");

// 宣言マーカーはパーツ結合で組み立てる（テストソース自体が実宣言として誤検出されることを防ぐ既存慣行）。
const MARKER = ["ADF", "COVERS"].join("-");
const decl = (role: string, ids: string) => `<!-- ${MARKER}(${role}): ${ids} -->`;

const TABLE_ROWS = [
  `| ${ROW_A} | fixture row A |`,
  `| ${ROW_B} | fixture row B |`,
];

const baselineBody = ["# 要件", "", TABLE_ROWS[0], TABLE_ROWS[1]].join("\n");
const variantWithDeclarations = [
  decl("implementation", DECL_ONLY_A),
  "# 要件",
  "",
  decl("verification", `${DECL_ONLY_B}, ${DECL_ONLY_C}`),
  TABLE_ROWS[0],
  TABLE_ROWS[1],
].join("\n");
const variantWithChangedDeclaration = [
  decl("design", DECL_ONLY_D),
  "# 要件",
  "",
  decl("verification", `${DECL_ONLY_C}, ${DECL_ONLY_B}`),
  TABLE_ROWS[0],
  TABLE_ROWS[1],
].join("\n");

function linesContaining(content: string, id: string): string[] {
  return content.split("\n").filter((line) => line.includes(id));
}

function nonCommentLines(content: string): string[] {
  return content.split("\n").filter((line) => !line.trimStart().startsWith("<!--"));
}

beforeAll(() => {
  for (const [variant, body] of [
    ["baseline", baselineBody],
    ["decl-added", variantWithDeclarations],
    ["decl-changed", variantWithChangedDeclaration],
  ] as const) {
    const dir = join(root, variant, REQUIREMENTS_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, REQ_DOC), body, "utf8");
  }
});

describe("ADF-COVERS 宣言コメント行のみの差分と要件行抽出", () => {
  const EXPECTED_ROWS = [ROW_A, ROW_B];

  test("宣言コメント行の追加（有無のみの差分）で要件行の集合が不変", () => {
    expect(currentRequirementLineIds(join(root, "baseline"), REQUIREMENTS_DIR)).toEqual(EXPECTED_ROWS);
    expect(currentRequirementLineIds(join(root, "decl-added"), REQUIREMENTS_DIR)).toEqual(EXPECTED_ROWS);
  });

  test("宣言コメント行の内容（ID 列挙）のみの変更でも要件行の集合が不変", () => {
    expect(currentRequirementLineIds(join(root, "decl-changed"), REQUIREMENTS_DIR)).toEqual(EXPECTED_ROWS);
  });

  test("宣言コメント行は要件行として数えられない（宣言のみの ID は抽出に混入しない）", () => {
    const added = currentRequirementLineIds(join(root, "decl-added"), REQUIREMENTS_DIR);
    for (const declOnlyId of [DECL_ONLY_A, DECL_ONLY_B, DECL_ONLY_C]) {
      expect(added).not.toContain(declOnlyId);
    }
    expect(currentRequirementLineIds(join(root, "decl-changed"), REQUIREMENTS_DIR)).not.toContain(DECL_ONLY_D);
  });

  test("各行の行本文は宣言コメント行のみの差分で変化しない", () => {
    const baseline = readFileSync(join(root, "baseline", REQUIREMENTS_DIR, REQ_DOC), "utf8");
    for (const variantName of ["decl-added", "decl-changed"]) {
      const variant = readFileSync(join(root, variantName, REQUIREMENTS_DIR, REQ_DOC), "utf8");
      expect(nonCommentLines(variant)).toEqual(nonCommentLines(baseline));
      for (const id of [ROW_A, ROW_B]) {
        const baselineLines = linesContaining(baseline, id);
        expect(baselineLines).toHaveLength(1);
        expect(linesContaining(variant, id)).toEqual(baselineLines);
      }
    }
  });
});
