---
id: 2026-11-30-ir-068-design-doc-stale-wording
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。qg4-4253/00-verification-report.md §4 所見 1、Issue #4253 検証証拠コメント 7269035785 の所見 (1)、launch-log.txt 11:48:33)
status: unreviewed
---

# IR-068 Design 文書 (accepted) の description と検査要件 2 が旧配置 (.opencode/skills 突合) の文言のまま

- **課題**: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md (status accepted) の description (16 行「.opencode/skills 投影スキル集合の突合」) と検査要件 2 (35 行「src の全スキルが .opencode/skills 投影に存在する」) が旧配置の文言のまま。checker rules/ir-068.ts は入口投影 .agents/skills 突合へ変更済み (PR #4286) で、実装は multi-host-canonical-model Design と整合して正しく動作しているが、Design 文書の文言が実装に追随していない
- **期待する処分**: IR-068 Design 文書の文言を現行実装 (.agents/skills 突合 + 非 repo-* エントリ不在環境での skip) に一致させる更新 (phase-artifacts-update 等の正規経路)
- **出典**: qg4-4253/00-verification-report.md §4 (所見 1)、Issue #4253 検証証拠コメント 7269035785 の所見 (1)、launch-log.txt 11:48:33
- **実証根拠**: qg4-4253/00 §4: Design 文書 16 行・35 行の文言と ir-068.ts 実装 (ENTRY_PROJECTION_SKILLS_REL の .agents/skills 突合、skip 条件) の突合。実装側は host root 実行で IR-068 OK を証拠化済み。計測 baseline: 2026-11-30、HEAD 7e8b5b68a / e06f2bd5f
- **関連**: 2026-11-30-ir-068-launch-path-difference.md (IR-068 の起動経路差異の intake)
