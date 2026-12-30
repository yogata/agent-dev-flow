---
id: 2026-12-31-case-run-4645-sidecar-verification-declaration-check-derivations-first
created_at: 2026-12-31T07:47:10+09:00
source: case-close capture (Root Case #4645 の実装PR #4647 本文「Findings / Capture候補」の learning 候補から。case-run が sidecar への verification 対応追加時に traceability check の手戻りを経験したことによる)
status: inbox
---

## 2026-12-31: sidecar へ verification 対応を追加する前に導出対象テストの導出結果との重複を確認する

- **問題事象**: 対象 6 行（REQ-010-092〜094、REQ-061-057〜059）の verification 対応を sidecar へ追加した後の traceability check（`check.ts --req` 対象 6 行、`--root` は作業 worktree）で、duplicate-inconsistencies 1 件（cross_dependency_inspection.test.ts の inline 宣言と sidecar の artifact×role 二重保持）と derived-declaration-conflicts 3 件（runner-rule-selection.test.ts の導出結果との重複・部分重複不一致）を検出した。baseline: 最終検証 HEAD 01affb7b1309d7faacba6926c08bc35f0dca1c4f、2026-12-31、修正後の同 check は 12 pass / 0 fail（PR #4647 本文「検証差分」の case-run 行）
- **発生局面**: 実装（case-run の後払い対応である traceability sidecar への verification 対応追加）
- **検知方法**: traceability check の fail（duplicate-inconsistencies / derived-declaration-conflicts）。PR 本文への検証差分記録時に判明
- **根本原因**: `traceability/derivations.yaml` の導出対象テストディレクトリ配下のテストは、テストが import するモジュールの宣言から verification 導出が自動生成される。導出結果と同じ論理関係を sidecar や inline で手動宣言すると二重保持・部分重複不一致になる
- **自律対応内容**: inline 優先規則（同一論理関係は inline を優先保持）に従い cross_dependency_inspection.test.ts の inline 宣言へ REQ-061-057/058/059 を統合し sidecar 側を除去した。runner-rule-selection.test.ts の手動宣言から導出対象 ID（REQ-010-092/094）を除去した（REQ-010-087 は交差なしの共存として正当残存）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: sidecar へ verification 対応を追加する際、導出対象テストディレクトリ配下のテストについては追加前に導出結果との重複・部分重複を確認する。導出対象 artifact の手動宣言は「交差なしの共存」のみが正当残存となる
- **再発条件**: derivations.yaml の導出対象配下のテストを verification 対応として sidecar や inline で手動宣言するとき
- **予防策候補**: verification 対応の追加手順に「導出対象テストかどうかの確認」と「導出結果との重複確認（check の duplicate-inconsistencies / derived-declaration-conflicts の事前実行）」を前置する
- **想定反映先**: `agentdev-workflow-case-run` スキル（後払い対応の宣言作成手順）、`agentdev-traceability` スキルの references
- **関連**: Root Case #4645、実装PR #4647、`traceability/derivations.yaml`、`traceability/agentdev-workflow-case-open.yaml`、`traceability/repo-agentdev-integrity.yaml`
- **タグ**: `#case-run` `#traceability` `#sidecar` `#derivations`
