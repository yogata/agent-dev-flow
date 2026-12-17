---
id: 2026-12-18-sidecar-own-entry-append-same-artifact-role-ok
created_at: 2026-12-18T07:37:00+09:00
source: case-run (Root Case #4464。モジュール R-4 の宣言追随追試。PR #4466 本文の Findings 節から分離)
status: unreviewed
---

# 同一 artifact × role の既存宣言を持つ所有 sidecar の当該エントリ直下への行追記は duplicate-inconsistencies を生まない

- **問題事象**: REQ-130 の implementation 宣言の追随で、既存宣言を持つ所有 sidecar への REQ-130 行追記が duplicate-inconsistencies を生むかが不確かだった
- **発生局面**: case-run（Root Case #4464）モジュール R-4。`agentdev-workflow-lifecycle` references `write-guard-norms.md` の REQ-130 行不在の解消
- **検知方法**: definition-traceability-gate の check 実行（12/12 pass、duplicate-inconsistencies 0 件で追試確定）
- **根本原因**: R-3 の学びにある失敗パターン（所有先と異なる sidecar への新規宣言）と対になる成功パターンが整理されていなかった
- **自律対応内容**: 同一 artifact パス × role の既存宣言を持つ所有 sidecar（`context-budget.yaml`）の当該エントリ直下へ REQ-130-003/004 を追記し、check で duplicate-inconsistencies 0 件を確認した
- **ユーザー確認有無**: なし（case-run の自律判断として報告済み）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: sidecar 追記の可否は「所有 sidecar の当該エントリ直下への追記」か「所有先と異なる sidecar への新規宣言」かで分岐する。前者は追記可、後者は duplicate-inconsistencies を生む
- **再発条件**: 所有先と異なる sidecar へ同一 artifact × role の宣言を新規追加する場合
- **予防策候補**: sidecar 追記前に所有 sidecar の特定を確認する手順の明記
- **想定反映先**: `agentdev-traceability` の sidecar 規律、case-run の宣言追随手順
- **関連**: R-3 の学び（所有先と異なる sidecar への新規宣言の失敗パターン）、Root Case #4464
- **タグ**: `#トレーサビリティ` `#sidecar` `#duplicate-inconsistencies`
