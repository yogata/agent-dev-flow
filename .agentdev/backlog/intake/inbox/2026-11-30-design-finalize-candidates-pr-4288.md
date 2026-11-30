---
id: 2026-11-30-design-finalize-candidates-pr-4288
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4288 本文 Design確定候補節、Issue #4265 完了記録コメント 7281328830 の Design 棚卸し)
status: unreviewed
---

# PR #4288 本文の Design 確定候補 2 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4288 (textlint-guard の guard/gate 一致強化と Senpi 編集解釈の是正、Issue #4265) の本文が Design 確定候補 2 件を持ち帰った。(1) Senpi 編集解釈レイヤの引数型解析の自己所有 (ホスト接続側の解釈層としての配置。edit-semantics.ts 共通部のガード間配置契約は変更しない)。正式化する場合は配布依存境界 Design「共有 detector と adapter の契約」節への補足を提案 (本 PR では Design を変更しない)。(2) Senpi の newString 空文字列 (削除意図) と content 空文字列 (空ファイル作成) は本契約では一律検査不能。Senpi 実機の tool 契約で正当操作と確認された場合 (Wave 3 全組合せ試験)、緩和候補 (実機確認を保留境界として記録)
- **期待する処分**: 2 件の採否判断は req-define と phase-artifacts-update の正規経路で行う。(1) は配布依存境界 Design への補足候補、(2) は Senpi 実機確認 (保留境界) を前提とする緩和候補
- **出典**: PR #4288 本文 Design確定候補節、Issue #4265 完了記録コメント 7281328830 (Design 棚卸し。対象行を covers する Design 2 件は accepted、draft 0 件。後者は Senpi 実機の tool 契約の確認が前提)
- **実証根拠**: 2 件は実装と試験 (2 plugin package の単体試験 217 pass / 0 fail、表駆動 20 行を含む) で立証済みの機構の持ち帰り。計測 baseline: 2026-11-30、HEAD c972be256、最終 main 79d769d53
- **関連**: 2026-11-30-design-finalize-candidates-pr-4290.md、2026-11-30-design-finalize-candidates-pr-4289.md、2026-11-30-design-finalize-candidates-pr-4291.md (Wave-4 の同種 intake)、intake: 2026-11-30-edit-semantics-readargs-duplicate.md、2026-11-30-senpi-empty-string-unverifiable.md
