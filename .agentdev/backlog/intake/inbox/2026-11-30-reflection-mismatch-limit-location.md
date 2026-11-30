---
id: 2026-11-30-reflection-mismatch-limit-location
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4291 本文の対論型レビューの結果と Findings、Issue #4261 完了記録コメント 7281242347 所見 (1))
status: unreviewed
---

# 反映照合の行集合包含は言い替えられた反映を未反映に計上し得る。限界の明記は scripts と成果物反映側にあるが、Capability Skill 自身の SKILL.md には「必要条件」の語がない

- **課題**: Issue #4261 (PR #4291) で追加した反映照合 (採用項目と正規成果物の行集合包含による機械照合) は、言い替えられた反映を未反映に計上し得る限界がある。限界の明記は scripts (lib/reflection.ts、src/reflection.ts、scripts/README.md) と成果物反映側 (phase-artifacts-update の SKILL.md と references) にあるが、Capability Skill (agentdev-phase-theme-collaboration) 自身の SKILL.md には「機械照合合格は反映の必要条件」という語がなく、過大な主張は生じない構造ではあるが限界の説明の配置が不均一
- **期待する処分**: Capability Skill 自身の SKILL.md への限界の明記の追他要否の判断 (req-define と phase-artifacts-update の正規経路)。重複適用の危険方向は包含の過剰判定 (未反映に計上) であり厳格包含は安全側である点の説明の配置整理
- **出典**: PR #4291 本文の対論型レビューの結果 (確定事項 1) と Findings、Issue #4261 完了記録コメント 7281242347 の所見 (1)
- **実証根拠**: 対論型レビューの反証後に確認した限界の性質 (未反映列挙は反映確認対象の限定であり、適用前の実ファイル照合と採用判断を代替しない)。計測 baseline: 2026-11-30、HEAD a741c2df5、新規照合試験 14 件が合格
- **関連**: intake: 2026-11-30-design-finalize-candidates-pr-4291.md (.agentdev/backlog/intake/inbox/、反映照合の決定的基準の候補)
