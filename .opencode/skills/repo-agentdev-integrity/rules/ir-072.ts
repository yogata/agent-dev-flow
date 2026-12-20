// rules/ir-072.ts — markdown-bracket-quote-pairing。
// ルール詳細: docs/designs/integrity/rules/IR-072-markdown-bracket-quote-pairing.md
// 検出コアは rules/distribution-md-core.ts を IR-073 / IR-074 と共有する。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  DISTRIBUTION_MD_GLOBS,
  checkBracketPairing,
  collectDistributionMdFiles,
} from "./distribution-md-core.ts";

export const ir072: IntegrityRule = {
  id: "IR-072",
  slug: "markdown-bracket-quote-pairing",
  title: "Markdown 括弧・引用符対応",
  description:
    "配布対象 Markdown の本文・表セル・見出しについて、括弧と引用符の開き・閉じの対応を検証する（コードブロック内は対象外）。",
  relatedReqs: ["REQ-010-088"],
  targetGlobs: [...DISTRIBUTION_MD_GLOBS],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    for (const file of collectDistributionMdFiles(ctx)) {
      for (const d of checkBracketPairing(file)) {
        violations.push({
          ruleId: "IR-072",
          severity: "error",
          filePath: file.path,
          line: d.line,
          message: `Unbalanced bracket or quote: ${d.detail}`,
          remediationHint: "対応する閉じ括弧・閉じ引用符を追記するか、過剰な開き括弧を削除する",
        });
      }
    }
    return violations;
  },
};
