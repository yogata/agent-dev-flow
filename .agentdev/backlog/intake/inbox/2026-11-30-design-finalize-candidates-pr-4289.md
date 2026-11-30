---
id: 2026-11-30-design-finalize-candidates-pr-4289
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4289 本文 Design確定候補節、Issue #4260 完了記録コメント 7280643882 の Design 棚卸し)
status: unreviewed
---

# PR #4289 本文の Design 確定候補 2 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4289 (工程遷移記録の targetVersion 必須化と同時保存排他、Issue #4260) の本文が Design 確定候補 2 件を持ち帰った。(1) 同時保存排他の手段: Design は上書き消失の防止という結果のみを規定し手段を規定しないため、排他生成 (`wx` フラグ) + EEXIST 時の既存記録再照合 (一致→duplicate、不一致→fail-closed 拒否) + 一時的な書込中読取への sleep なし bounded 再読 (5 回、以降は確認不能として拒否) を採用した。Windows のファイルシステムで成立。(2) identity の対象版空値の判定: identity.yaml の対象版が空の場合、記録の対象版との同一性を確認できないため、project の空値と同一規律で保留 (矛盾を報告し、遷移記録に依存する操作は保留)
- **期待する処分**: 2 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (工程遷移・双経路併存モデル Design は手段を規定しない部分の実装の選択であり Design 本文への反映は行わない)
- **出典**: PR #4289 本文 Design確定候補節、Issue #4260 完了記録コメント 7280643882 (Design 棚卸し。対象行を covers する Design 1 件は accepted、draft 0 件)
- **実証根拠**: 2 件は実装と試験 (43 pass / 0 fail、5 連続で決定的) で立証済みの機構の持ち帰り。計測 baseline: 2026-11-30、HEAD 85ec0209d、最終 main 2aea0d0b0
- **関連**: 2026-11-30-design-finalize-candidates-pr-4290.md、2026-11-30-design-finalize-candidates-pr-4291.md、2026-11-30-design-finalize-candidates-pr-4288.md (Wave-4 の同種 intake)、intake: 2026-11-30-identity-yaml-empty-values-hold.md、2026-11-30-targetversion-same-key-rejection-no-test.md
