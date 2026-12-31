// rules/ir-007.ts — Skill frontmatter name ↔ dir。
// ルール詳細: docs/designs/integrity/rules/IR-007-skill-name-dir-match.md

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";

const SKILLS_DIR = "src/common/skills";

export const ir007: IntegrityRule = {
  id: "IR-007",
  slug: "skill-name-dir-match",
  title: "Skill frontmatter name ↔ dir",
  description:
    "SKILL.md の frontmatter name がディレクトリ名と一致し、reference/ 現行構造を維持する。",
  relatedReqs: ["REQ-010", "REQ-010-063"],
  targetGlobs: ["src/common/skills/**/SKILL.md"],
  globalScan: false,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];

    for (const dir of ctx.listDir(SKILLS_DIR)) {
      const skillMdPath = `${SKILLS_DIR}/${dir}/SKILL.md`;
      const file = ctx.readFile(skillMdPath);
      if (file === null) continue;
      if (file.frontmatter === null) continue;

      const fmName = file.frontmatter["name"];
      if (typeof fmName === "string" && fmName !== dir) {
        violations.push({
          ruleId: "IR-007",
          severity: "error",
          filePath: skillMdPath,
          message: `SKILL.md name '${fmName}' does not match directory '${dir}'`,
          remediationHint: "name must match directory name",
        });
      }

      const hasObsoleteReferenceDir =
        ctx.pathExists(`${SKILLS_DIR}/${dir}/reference`);
      if (hasObsoleteReferenceDir) {
        violations.push({
          ruleId: "IR-007",
          severity: "error",
          filePath: `${SKILLS_DIR}/${dir}/reference`,
          message: `Skill '${dir}' has obsolete 'reference/' directory (should be 'references/')`,
          remediationHint: "references/",
        });
      }
    }
    return violations;
  },
};
