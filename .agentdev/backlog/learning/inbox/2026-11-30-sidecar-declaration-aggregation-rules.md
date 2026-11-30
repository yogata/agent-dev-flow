---
id: 2026-11-30-sidecar-declaration-aggregation-rules
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。fix-4253/REPORT.md §2「制約の記録」、qg4-4253/01-fix-reverify-report.md §2、Issue #4253 検証証拠コメント 7269035785)
status: unreviewed
---

# トレーサビリティ sidecar の宣言追加は「同一 artifact × role の集約規則」に従い、inline ADF-COVERS と derived 宣言への直宣言はしない

- **問題事象**: 差し戻し (DEL-4253-3) での sidecar 宣言追加には 3 種の制約がある。(1) 既存宣言のある artifact × role を新規 sidecar にすると duplicate-inconsistencies になる。(2) inline ADF-COVERS 宣言を持つ試験 (commands_structure.test.ts、skills_structure.test.ts、lint_skills.ts) は sidecar で宣言できない (同一 artifact × role の REQ 集合が全情報源で一致しないと検出される)。(3) import から導出される宣言 (rules.test.ts、ir-068.ts) は手動追加すると derived-declaration-conflicts になる。V1 レポートの修正案のうち該当 3 試験への直宣言はこの制約で不成立だった
- **発生局面**: case-close (差し戻し DEL-4253-3 の実行)
- **検知方法**: fix-4253 実行時の制約記録と checker 再実行 (duplicate-inconsistencies 0・derived-declaration-conflicts 0 の実測)
- **根本原因**: sidecar・inline ADF-COVERS・derived 宣言の 3 情報源に「同一 artifact × role の REQ 集合は全情報源で一致」する整合性検査がある
- **自律対応内容**: inline 宣言を持つ 3 試験への直宣言を避け、workflow_trigger.test.ts・lint_skills.test.ts・exploration-offload-pins.test.ts・handoff-and-direct-execution-pins.test.ts の検証宣言へ置き換えた。rules.test.ts への追記は意図的に行わなかった (ir-068.ts の sidecar 宣言追加により import 実測から derived 宣言が自動生成されるため)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: sidecar 宣言追加の前に「既存 sidecar の該当 artifact × role への追加統合」「inline ADF-COVERS 保持 artifact への sidecar 直宣言の禁止」「derived 宣言の自動生成 artifact への手動追記の禁止」を確認する
- **再発条件**: 新規 sidecar の作成、inline 宣言 artifact への sidecar 追記、derived 宣言 artifact への手動追記をした場合
- **予防策候補**: 宣言追加前に agentdev-traceability の references/sidecar-and-policy.md「同一 artifact × role の集約規則」を確認し、全情報源の REQ 集合一致を checker 再実行 (duplicate-inconsistencies・derived-declaration-conflicts) で検証する
- **想定反映先**: agentdev-traceability skill (sidecar 編集手順)、case-close の差し戻し手順
- **関連**: 2026-11-30-sidecar-edit-inline-coverage-before-delete.md、fix-4253/REPORT.md §2 制約の記録、qg4-4253/01-fix-reverify-report.md §2
- **タグ**: `#トレーサビリティ` `#sidecar` `#宣言整合`
