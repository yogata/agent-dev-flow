---
id: 2026-12-03-traceability-implementation-declaration-placement-vs-derived-conflicts
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4340 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# テストが直接 import する実装モジュールに同一 REQ の implementation 宣言を置くと derived-declaration-conflicts になる（検証対応必須行の宣言は直接 import しない成果物へ置く）

- **問題事象**: トレーサビリティ導出機構（traceability/derivations.yaml test-verifications）と検証対応必須行（REQ-012-030）の相互作用により、テストが直接 import する実装モジュールへ同一 REQ の implementation 宣言（sidecar / inline いずれも）を置くと、その REQ を検証するテストが導出被覆され、REQ-012-061 の手動 verification 宣言と derived-declaration-conflicts として衝突する
- **発生局面**: 実装（PR #4340 の REQ-010-087 implementation 宣言の配置検討）
- **検知方法**: トレーサビリティ check の derived-declaration-conflicts 検出（case-run で 2 件を観測・解消）
- **根本原因**: 導出宣言は「テストが import する実装」をその REQ の implementation として自動被覆するため、同一 REQ の手動宣言と二重定義になる
- **自律対応内容**: REQ-010-087 の implementation 宣言を、当該 REQ を直接 import しない実装成果物（scripts/cli.ts）へ配置し、検証宣言を新設の回帰試験（runner-rule-selection.test.ts）へ置く構成で解消（2026-12-02・PR #4340）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（既存契約に従う宣言配置）
- **横展開観点**: 検証対応必須行（REQ-012-030）の implementation 宣言は、当該 REQ をテストが直接 import しない実装成果物へ置く構成を選ぶ
- **再発条件**: 同一 REQ を検証するテストが import するモジュールへ、その REQ の implementation 宣言（sidecar・inline いずれも）を追加した場合
- **予防策候補**: traceability-model Design「永続情報と導出可能情報の分離」節への declare 配置の実務規則（境界注記）の追加候補
- **想定反映先**: agentdev-traceability の sidecar 宣言手順、traceability-model Design
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-30-sidecar-declaration-aggregation-rules.md`（同一 artifact × role の集約規則・既存学び）、Issue #4333、PR #4340
- **タグ**: `#トレーサビリティ` `#導出宣言` `#配置規則`
