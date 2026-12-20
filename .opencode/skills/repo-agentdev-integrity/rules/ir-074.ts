// rules/ir-074.ts — 名前解決参照実在（Design 名・節名・Skill 名・Skill 内文書・Script ファイル名）。
// ルール詳細: docs/designs/integrity/rules/IR-074-named-reference-resolution.md
// 検出コアは rules/distribution-md-core.ts を IR-072 / IR-073 と共有する。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  DISTRIBUTION_MD_GLOBS,
  buildNameIndex,
  checkNameReferences,
  collectDistributionMdFiles,
} from "./distribution-md-core.ts";

export const ir074: IntegrityRule = {
  id: "IR-074",
  slug: "named-reference-resolution",
  title: "名前解決参照実在",
  description:
    "配布対象 Markdown から Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による名前解決参照が、所有者表現で絞った候補集合の中の実在する 1 つに解決することを検証する。",
  relatedReqs: ["REQ-010-090"],
  targetGlobs: [...DISTRIBUTION_MD_GLOBS],
  globalScan: true,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const index = buildNameIndex(ctx);
    const violations: RuleViolation[] = [];
    for (const file of collectDistributionMdFiles(ctx)) {
      for (const d of checkNameReferences(file, ctx, index)) {
        violations.push({
          ruleId: "IR-074",
          severity: "error",
          filePath: file.path,
          line: d.line,
          message: `Named reference does not resolve: ${d.detail}`,
          remediationHint: "所有者表現と参照先を実在する見出し・文書名へ一致させる",
        });
      }
    }
    return violations;
  },
};
