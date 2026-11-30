// rules/ir-068.ts — skill-projection-manifest。
// ルール詳細: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
// manifest ↔ src/common/skills 突合、入口投影突合（.agents/skills。junction 実在時のみ）、
// copy_projections 登録の実在突合（IR-016 が内容突合を専担）。
// 入口投影の配置契約の正は multi-host-canonical-model Design「投影モデル」節
// （入口投影は .agents/skills へ統一。ホスト別の複製入口投影 .opencode/skills/agentdev-* は配置しない）。

import type {
  IntegrityContext,
  IntegrityRule,
  RuleViolation,
} from "../engine/types.ts";
import {
  MANIFEST_REL,
  loadProjectionManifest,
} from "./projection-manifest.ts";

const ENTRY_PROJECTION_SKILLS_REL = ".agents/skills";

function listProjectionSkillEntries(ctx: IntegrityContext): {
  resolvable: Set<string>;
  broken: string[];
} {
  const resolvable = new Set<string>();
  const broken: string[] = [];
  for (const name of ctx.listDir(ENTRY_PROJECTION_SKILLS_REL)) {
    if (name.startsWith("repo-")) continue;
    if (ctx.readRaw(`${ENTRY_PROJECTION_SKILLS_REL}/${name}`) !== null) {
      broken.push(name);
      continue;
    }
    resolvable.add(name);
  }
  return { resolvable, broken };
}

export const ir068: IntegrityRule = {
  id: "IR-068",
  slug: "skill-projection-manifest",
  title: "skill-projection-manifest",
  description:
    "manifest ↔ src/common/skills の突合、入口投影（.agents/skills）突合、copy 投影登録の実在突合を検査データ（skill-projection-manifest.yaml）で実施する。",
  relatedReqs: ["REQ-010-068", "REQ-018-002"],
  targetGlobs: [
    ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml",
    ".agents/skills/**",
    ".opencode/skills/**",
  ],
  globalScan: true,
  severity: "strict",
  check(ctx: IntegrityContext): RuleViolation[] {
    const violations: RuleViolation[] = [];
    const manifest = loadProjectionManifest(ctx);
    const toleratedThirdParty = new Set(manifest.thirdPartySkills);
    for (const w of manifest.warnings) {
      violations.push({
        ruleId: "IR-068",
        severity: "warning",
        filePath: MANIFEST_REL,
        message: `Manifest schema warning: ${w} (IR-068)`,
        remediationHint: "manifest entries must be unique lowercase skill dir names",
      });
    }
    if (manifest.skills === null) {
      return violations;
    }

    const srcSet = new Set(
      ctx
        .listDir("src/common/skills")
        // repo-*（repo-agentdev-integrity 等）は copy 投影登録（copy_projections:）の
        // 管理対象であり、skills:（junction 投影の検出ビュー）の突合対象から除外する
        // （generate_indexes deriveSkillProjectionManifestSkills と同一規則）。
        .filter((d) => !d.startsWith("repo-")),
    );
    const manifestSet = new Set(manifest.skills);

    for (const name of [...manifestSet].sort()) {
      if (!srcSet.has(name)) {
        violations.push({
          ruleId: "IR-068",
          severity: "error",
          filePath: MANIFEST_REL,
          message: `Manifest declares skill '${name}' but src/common/skills does not contain it (IR-068)`,
          remediationHint: `remove '${name}' from the manifest or add src/common/skills/${name}/`,
        });
      }
    }
    for (const name of [...srcSet].sort()) {
      if (!manifestSet.has(name)) {
        violations.push({
          ruleId: "IR-068",
          severity: "error",
          filePath: MANIFEST_REL,
          message: `Skill '${name}' exists in src/common/skills but is missing from ${MANIFEST_REL} (IR-068)`,
          remediationHint: `add '${name}' to the manifest (detection view of src enumeration)`,
        });
      }
    }

    const { resolvable: projSet, broken: brokenProj } = listProjectionSkillEntries(ctx);
    // 入口投影 (.agents/skills) に非 repo-* エントリが存在しない環境（fresh worktree、
    // junction 未伝播、REQ-018）では入口投影突合をスキップする（skill-projection-manifest.yaml の契約に準拠）。
    if (projSet.size > 0 || brokenProj.length > 0) {
      for (const name of [...srcSet].sort()) {
        if (!projSet.has(name)) {
          violations.push({
            ruleId: "IR-068",
            severity: "error",
            filePath: ENTRY_PROJECTION_SKILLS_REL,
            message: `Skill '${name}' exists in src/common/skills but is missing from .agents/skills entry projection (IR-068)`,
            remediationHint: `rebuild junctions (scripts/install.ps1 -Mode apply) or create .agents/skills/${name}`,
          });
        }
      }
      for (const name of [...projSet].sort()) {
        if (!srcSet.has(name)) {
          if (toleratedThirdParty.has(name)) continue;
          violations.push({
            ruleId: "IR-068",
            severity: "error",
            filePath: `${ENTRY_PROJECTION_SKILLS_REL}/${name}`,
            message: `Skill '${name}' exists in .agents/skills entry projection but not in src/common/skills (stale entry, IR-068)`,
            remediationHint: "remove the stale entry .agents/skills/" + name + " (rebuild via scripts/install.ps1 -Mode apply)",
          });
        }
      }
      for (const name of [...brokenProj].sort()) {
        violations.push({
          ruleId: "IR-068",
          severity: "error",
          filePath: `${ENTRY_PROJECTION_SKILLS_REL}/${name}`,
          message: `Projection entry '${name}' exists under .agents/skills but does not resolve to a directory (broken junction or stray entry, IR-068)`,
          remediationHint: "remove the stale entry .agents/skills/" + name + " (rebuild via scripts/install.ps1 -Mode apply)",
        });
      }
    }

    for (const entry of manifest.copyProjections) {
      if (!ctx.pathExists(entry.canonical) || !ctx.pathExists(entry.projection)) {
        violations.push({
          ruleId: "IR-068",
          severity: "error",
          filePath: MANIFEST_REL,
          message: `copy_projections entry '${entry.canonical}' -> '${entry.projection}' does not resolve to existing directories (IR-068)`,
          remediationHint: "fix the registration or rebuild the copy projection",
        });
      }
    }
    return violations;
  },
};
