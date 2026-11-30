---
id: 2026-11-30-senpi-empty-string-unverifiable
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4288 本文の Design確定候補 2 件目、Issue #4265 完了記録コメント 7281328830 所見 (6) と Design 棚卸し)
status: unreviewed
---

# Senpi の newString 空文字列 (削除意図) と content 空文字列 (空ファイル作成) は本契約では一律検査不能。Senpi 実機の tool 契約で正当操作と確認された場合の緩和候補 (実機確認は保留境界)

- **課題**: Issue #4265 (PR #4288) の Senpi 編集解釈の是正で、newString 空文字列 (削除意図) と content 空文字列 (空ファイル作成) は一律検査不能 (fail-closed の block) として扱われる。Senpi 実機の tool 契約でこれらの操作が正当と確認された場合の緩和候補がある。実機確認は利用者が Senpi の実機テストを対象外とした Epic の保留境界
- **期待する処分**: Senpi 実機の tool 契約での正当操作の確認 (保留境界の解消) を経て、緩和の要否を判断する。緩和する場合は edit-interpretation.ts の検査条件の変更と表駆動試験の追随
- **出典**: PR #4288 本文の Design確定候補 2 件目、Issue #4265 完了記録コメント 7281328830 の所見 (6) と Design 棚卸し (後者は Senpi 実機の tool 契約の確認が前提)
- **実証根拠**: 表駆動 20 行の試験 (prototype 名 5、空文字列 4、edit パラメータ 3 を含む) が一律拒否を固定。計測 baseline: 2026-11-30、HEAD c972be256
- **関連**: intake: 2026-11-30-edit-semantics-readargs-duplicate.md (.agentdev/backlog/intake/inbox/、readStringArg の挙動差の記録)
