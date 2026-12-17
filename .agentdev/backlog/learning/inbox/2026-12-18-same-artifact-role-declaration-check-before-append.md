---
id: 2026-12-18-same-artifact-role-declaration-check-before-append
created_at: 2026-12-18T07:38:00+09:00
source: case-run (Root Case #4464 の宣言追随。PR #4466 本文の Findings 節から分離)
status: unreviewed
---

# 宣言追随の追記判定は REQ 行の有無ではなく同一 artifact × role の実在宣言の有無で行う

- **問題事象**: REQ-130 の修復対象パスは Definition PR が各 skill の sidecar に REQ-130 行を追加済みのため、case-run 側の `traceability/req-130-*` sidecar への重複追記は duplicate-inconsistencies（同一 artifact × role の複数情報源矛盾）を生む。また REQ-130 行の有無だけの判定では不十分だった
- **発生局面**: case-run（Root Case #4464）の宣言追随。`write-guard-norms.md` は REQ-130 行がなくても REQ-125 行の実在宣言が `context-budget.yaml` にあり、req-130 sidecar への追記が行集合不一致の duplicate-inconsistencies になる事例を確認
- **検知方法**: definition-traceability-gate の check（duplicate-inconsistencies の検出）と sidecar 全量の grep
- **根本原因**: 判定基準を「対象 REQ 行の有無」としており、同一 artifact × role の実在宣言の他 sidecar 存在を見ていなかった
- **自律対応内容**: 既存 sidecar に REQ-130 行が既に在るかを先に確認し、不在のパスだけを case-run 用 sidecar に追加する運用に変更。さらに判定は同一 artifact パス × role の実在宣言が他 sidecar にあるかで行うようにした
- **ユーザー確認有無**: なし（case-run の自律判断として報告済み）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 新規 REQ の宣言追随では、対象 REQ 行の有無ではなく「同一 artifact パス × role の実在宣言が全 sidecar に存在するか」を判定基準にする
- **再発条件**: 対象 REQ 行の有無だけを見て sidecar 追記を判定する場合
- **予防策候補**: sidecar 追記前の全 sidecar 横断 grep を手順化する
- **想定反映先**: `agentdev-traceability`、case-run の宣言追随手順
- **関連**: `2026-12-04-precheck-existing-declarations-by-artifact-and-role.md`、`2026-12-09-sidecar-covers-duplicate-across-sidecars-detected-as-duplicate-inconsistencies.md`、Root Case #4464
- **タグ**: `#トレーサビリティ` `#sidecar` `#宣言追随`
