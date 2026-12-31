// rules/ir-077.ts — 配布 Markdown パス参照実在（backtick パス / Markdown リンク）。
// ルール詳細: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
// 検出コアは rules/distribution-md-core.ts を IR-076 / IR-078 と共有する。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  DISTRIBUTION_MD_GLOBS,
  checkPathReferences,
  collectDistributionMdFiles,
} from "./distribution-md-core.ts";

export const ir077: IntegrityRule = {
  id: "IR-077",
  slug: "distributed-markdown-path-reference",
  title: "配布 Markdown パス参照実在",
  description:
    "配布対象 Markdown から張られた backtick 内パスと Markdown リンクについて、参照元配置位置からの相対解決を第一に実在を検証する（投影対応写像と配布単位ルートを順に適用）。",
  relatedReqs: ["REQ-010-089"],
  targetGlobs: [...DISTRIBUTION_MD_GLOBS],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    for (const file of collectDistributionMdFiles(ctx)) {
      for (const d of checkPathReferences(file, ctx)) {
        const ambiguous = d.kind.startsWith("ambiguous-");
        const crossSkill = d.kind === "cross-skill-references";
        violations.push({
          ruleId: "IR-077",
          severity: "error",
          filePath: file.path,
          line: d.line,
          message: crossSkill
            ? `Cross-skill reference (cross-skill-references): ${d.detail}`
            : ambiguous
              ? `Ambiguous path reference: ${d.detail}`
              : `Unresolved path reference: ${d.detail}`,
          remediationHint: crossSkill
            ? "参照先 skill は skill 名と責務名で参照する（他 skill の references/ 内部へのパスを書かない）"
            : "参照先のパスを実在する位置へ修正する（相対解決・配布単位ルート・投影対応写像のいずれかで 1 つに解決される形）",
        });
      }
    }
    return violations;
  },
};
