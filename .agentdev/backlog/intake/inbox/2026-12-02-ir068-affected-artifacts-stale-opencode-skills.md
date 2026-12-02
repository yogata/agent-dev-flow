---
id: 2026-12-02-ir068-affected-artifacts-stale-opencode-skills
created_at: 2026-12-02T12:00:00+09:00
source: case-open capture (Root Case #4321 の case-open STEP-5 横断依存検査準備で設計PR #4322 の差分を精読した際の所見。出典はマージ後 main a68e2cce5 の Design 文書)
status: unreviewed
---

# IR-068 Design 文書の affected_artifacts (20 行) に .opencode/skills 配下の旧投影入口が残存する

- **課題**: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md (status accepted) の affected_artifacts (20 行) が `[src/common/skills/*, .opencode/skills/*, src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml, .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml]` のまま。同一文書の description (16 行)・detection_method (19 行)・検査項目 2 (35 行) は PR #4322 で現行実装 (.agents/skills 投影との突合) の文言に修正されたが、20 行の投影入口 `.opencode/skills/*` は RU-0337 の差分に含まれず旧配置のまま残っている (manifest の複製 `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` は索引自動生成の書込対象として現存する)
- **期待する処分**: IR-068 Design 文書の affected_artifacts の投影入口を現行実装 (.agents/skills/*) に一致させる更新を正規経路 (phase-artifacts-update 等の Design 更新、または新規 RU) で行う
- **出典**: 設計PR #4322 の差分精読 (case-open STEP-5)、マージ後 main a68e2cce5 の同文書 16・19・20・35 行
- **実証根拠**: main a68e2cce5 の IR-068-skill-projection-manifest.md 16 行 (description「.agents/skills 投影スキル集合の突合」)、19 行 (detection_method「src ↔ .agents/skills 投影」)、35 行 (検査項目 2「.agents/skills 投影に存在すること」) に対し、20 行は投影入口を `.opencode/skills/*` と記す。計測 baseline: 2026-12-02、HEAD a68e2cce5
- **関連**: 2026-11-30-ir-068-design-doc-stale-wording.md (16 行・35 行の文言不一致の intake。PR #4322 で解消)、Issue #4321、PR #4322
