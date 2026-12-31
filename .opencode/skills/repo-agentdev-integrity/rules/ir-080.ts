// rules/ir-080.ts — design-frontmatter-id-path-match。
// ルール詳細: docs/designs/integrity/rules/IR-080-design-frontmatter-id-path-match.md

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  DESIGNS_DIR,
  extractFrontmatterFields,
  extractFrontmatterLines,
  hasDetectionSignalKey,
  isExcludedDesignFile,
  stripYamlQuotes,
} from "./ir-070.ts";

export const ir080: IntegrityRule = {
  id: "IR-080",
  slug: "design-frontmatter-id-path-match",
  title: "design-frontmatter-id-path-match",
  description:
    "docs/designs/** の Design 文書の frontmatter id が存在する場合、id（引用符除去後）が配置パス（docs/designs/ 相対・拡張子なし）と一致することを機械検査する。id 欠落・frontmatter 解析不能は対象外。",
  relatedReqs: ["REQ-010-063"],
  targetGlobs: ["docs/designs/**/*.md"],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    for (const file of ctx.getFilesByGlob(`${DESIGNS_DIR}/**/*.md`)) {
      const relPath = file.path;
      if (isExcludedDesignFile(relPath)) continue;
      const fmLines = extractFrontmatterLines(file.rawContent);
      if (fmLines === null) continue;
      if (hasDetectionSignalKey(fmLines)) continue;
      const idRaw = extractFrontmatterFields(fmLines).get("id");
      if (idRaw === undefined) continue;
      const expected = relPath.slice(DESIGNS_DIR.length + 1).replace(/\.md$/, "");
      const actual = stripYamlQuotes(idRaw);
      if (actual !== expected) {
        violations.push({
          ruleId: "IR-080",
          severity: "error",
          filePath: relPath,
          message: `frontmatter id '${actual}' does not match design path '${expected}'`,
          remediationHint:
            "frontmatter id を配置パスと一致させる値へ修正するか、id を除去する",
        });
      }
    }
    return violations;
  },
};
