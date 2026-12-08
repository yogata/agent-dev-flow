---
id: 2026-12-08-records-report-test-262-passes-value-outside-recordoccasion-fails-typecheck-at-base
created_at: 2026-12-08T16:53:10+09:00
source: case-close capture (PR #4405 の Findings/intake。Epic #4389 Wave 2 #4395)
status: unreviewed
---

# records-report.test.ts:262 が RecordOccasion の値域外の値を渡し、typecheck が base で失敗する

- **課題**: `src/common/skills/agentdev-workflow-case-auto/scripts/tests/records-report.test.ts` 262 行目が `RecordOccasion` の値域外の値 (`"resume"`) を渡し、`tsc --noEmit` (case-auto scripts 配下 typecheck) が base (fe521b29b) で失敗する (TS2345)。bun test は型検査しないためテスト実行だけでは green に見える。base からの既存 fail であり #4395 の変更対象外だが、Wave 2 実行中の typecheck 検証で毎回観測される
- **期待する変更**: 実装側の RecordOccasion 値域拡張 (`"resume"` を正当値にする) かテスト側修正 (値域内の値を使う) のいずれかを所有判断で行う
- **出典・実証根拠**: typecheck 実測 `.agentdev/tmp/phase3b1/case-close-w2/typecheck-4395-stdout.txt` (tests/records-report.test.ts(262,24): error TS2345)、変更差分に records-report.test.ts を含まない機械確認 (`git diff fe521b29b..193e5b38d --name-only` に該当なし)、PR #4405 Findings 申告
- **スコープ注記**: Epic #4389 (Phase 3b-1) の対象外。本 Case では修正していない
- **関連**: #4395・PR #4405 (完了条件 5 の観察事項として完了記録コメントにも記録)
