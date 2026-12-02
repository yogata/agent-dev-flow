// scripts/tests/cli-advisory-report-level.e2e.fixtures.ts — advisory 報告水準 e2e の fixture 集合。
// fixture rule（advisory/error の最小ルール）、fixture 定数、fixture 生成 helper、および e2e 本体が
// 使う engine 実行経路の取り込み口をここに集約する。本モジュールは対応宣言を持たないテストローカル
// fixture であり、e2e 本体（cli-advisory-report-level.e2e.test.ts）の相対 import 面をこの 1 本に限定
// することで、e2e 本体を導出根拠を持たない手動付与対象の検証手段として維持する（導出機構はテスト
// 本体の直接相対 import のみを根拠とするため、宣言を持たない fixture モジュール経由なら導出されない）。

import { buildContext } from "../../engine/context.ts";
import {
  computeSummary,
  emitIntake,
  formatJsonReport,
  formatMarkdownReport,
  writeReportFile,
} from "../../engine/reporter.ts";
import { runRules, selectRules } from "../../engine/runner.ts";
import { createNodeTargetedDeps, runTargetedDocsGate } from "../../engine/targeted-gate.ts";
import type { IntegrityContext, IntegrityRule, RuleViolation } from "../../engine/types.ts";

export {
  buildContext,
  computeSummary,
  createNodeTargetedDeps,
  emitIntake,
  formatJsonReport,
  formatMarkdownReport,
  runRules,
  runTargetedDocsGate,
  selectRules,
  writeReportFile,
};

export const ADVISORY_RULE_ID = "IR-E2E-ADV";
export const ERROR_RULE_ID = "IR-E2E-ERR";
export const ADVISORY_SKILL_REL = "src/common/skills/agentdev-e2e-adv/SKILL.md";

/** 251 行の SKILL.md（行数上限相当 250 を超過。fixture rule の advisory 検出対象）。 */
export function overLimitSkill(): string {
  const lines = [
    "---",
    'title: "fixture"',
    "---",
    "",
    "## USE FOR",
    "",
    "- fixture scope for the advisory contract run",
  ];
  for (let i = lines.length; i < 251; i++) {
    lines.push(`line ${i}`);
  }
  return lines.join("\n") + "\n";
}

function countLines(content: string): number {
  let text = content;
  if (text.endsWith("\n")) text = text.slice(0, -1);
  if (text === "") return 0;
  return text.split("\n").length;
}

/** advisory を返す最小 fixture ルール（advisory 報告契約の題材）。 */
export const advisoryFixtureRule: IntegrityRule = {
  id: ADVISORY_RULE_ID,
  slug: "e2e-advisory-fixture",
  title: "e2e-advisory-fixture",
  description:
    "advisory 報告水準の契約検証用 fixture ルール（251 行超過の SKILL.md を advisory で報告する）。",
  relatedReqs: [],
  targetGlobs: [ADVISORY_SKILL_REL],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    return ctx
      .getFilesByGlob(ADVISORY_SKILL_REL)
      .filter((f) => countLines(f.rawContent) > 250)
      .map((f) => ({
        ruleId: ADVISORY_RULE_ID,
        severity: "advisory",
        filePath: f.path,
        message: `fixture advisory: file exceeds the fixture budget (lines: ${countLines(f.rawContent)}/250)`,
        remediationHint: "split the fixture file within the fixture budget",
      }));
  },
};

/** error を返す fixture ルール（混在時の失敗判定検証用）。 */
export const errorFixtureRule: IntegrityRule = {
  id: ERROR_RULE_ID,
  slug: "e2e-error-fixture",
  title: "e2e-error-fixture",
  description: "advisory と error の混在検証用 fixture ルール（error で報告する）。",
  relatedReqs: [],
  targetGlobs: [ADVISORY_SKILL_REL],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    return ctx
      .getFilesByGlob(ADVISORY_SKILL_REL)
      .filter((f) => countLines(f.rawContent) > 250)
      .map((f) => ({
        ruleId: ERROR_RULE_ID,
        severity: "error",
        filePath: f.path,
        message: "fixture error: file exceeds the fixture budget",
        remediationHint: "fix the fixture file",
      }));
  },
};
