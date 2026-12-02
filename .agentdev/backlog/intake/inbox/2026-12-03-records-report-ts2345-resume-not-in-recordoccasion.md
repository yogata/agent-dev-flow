---
id: 2026-12-03-records-report-ts2345-resume-not-in-recordoccasion
created_at: 2026-12-03T06:05:00+09:00
source: case-close capture (CC-4274-A: Issue #4274 / PR #4345 本文 Findings C-8)
status: unreviewed
---

# case-auto records-report.test.ts の base 起因 typecheck error（TS2345）が未修正で残っている

- **課題**: `src/common/skills/agentdev-workflow-case-auto/scripts/tests/records-report.test.ts(262,24)` に TS2345（`"resume"` が `RecordOccasion` に不適合）が存在する。PR #4345 の 27 staged パス外・base 起源のため case 4274 では修正せず既出として記録
- **期待する処分**: 起票して修正する（`RecordOccasion` への値追加またはテスト期待値の修正のいずれか正しい方）。base 起因のため case 4274 では対応対象外
- **出典**: PR #4345 本文 Findings C-8、Issue #4274 完了記録コメント 7357909367（検証差分 (j) typecheck 行）
- **実証根拠**: typecheck（package 境界あり・case-auto scripts）で検出。計測 baseline: 2026-12-03、PR HEAD `5963dcfc` / merge `5fc434ef2`
- **関連**: intake: 2026-12-03-case-open-scripts-typecheck-preexisting-3-errors.md（別 package の既存型エラー。本件は case-auto scripts で別物）
