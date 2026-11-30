---
id: 2026-12-01-mech-input-json-build-procedure-not-in-distribution
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。launch-log.txt 01:11・01:44:45・01:45:40、Issue #4259 完了記録コメント 7287549816)
status: unreviewed
---

# case-close の配布物 (SKILL.md と references) に機械工程の入力 JSON の構築手順 (verdicts の構造化、--req の対象行、contractStatePaths の導出) が明示されていない。工程ごとに一時スクリプトを複製している現状

- **課題**: case-close の機械工程 pre-merge の入力 JSON (make-mech-input.ts の --verdicts に渡す変換後 verdicts、--req の対象行一覧、contractStatePaths の導出) の構築手順が配布物に明示されていない。Wave-5 では w4 の道具 15 本を複製してパスの違いだけ直して使った (launch-log.txt 01:11 STEP-1)。この手順の不明確さが、1 回目の機械工程で変換前の verdicts.json を渡す入力ミスを生んだ
- **期待する処分**: 機械工程の入力 JSON 構築手順の配布物 (case-close workflow の SKILL.md と references) への反映要否の検討 (手順の明文化またはスクリプトの配布)
- **出典**: launch-log.txt 01:11・01:44:45・01:45:40、Issue #4259 完了記録コメント 7287549816
- **実証根拠**: 機械工程 1 回目の fail (verdict-derived-from-self-report ×2) が入力ミス由来であったことの実測 (case-close-4259/mech-premerge-run1-fail/mech-premerge-summary.json)。計測 baseline: 2026-12-01、Issue #4259 head aef1b8399
- **関連**: learning: 2026-12-01-mech-input-verdicts-structured-grounds.md (.agentdev/backlog/learning/inbox/、同一事象の再発防止知見側)
