---
id: 2026-12-01-verification-log-line-count-stale
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。Issue #4259 完了記録コメント 7287549816 所見 (2)、qg4-4259/00-verification-report.md 節 6 所見 3)
status: unreviewed
---

# agentdev-req-analysis の references/verification-log.md 25 行の行数記載 (163 行) が、req-define-detailed-gates.md の実際の行数 (162 行) とずれた

- **課題**: PR #4259 の編集で req-define-detailed-gates.md が 163 行から 162 行になったが、検証記録側の verification-log.md 25 行「**行数**: 163 行 (申告どおり)」が追随していない。prose のみのずれで機械検査は通過している (bun test・cli 0 件)
- **期待する処分**: verification-log.md 25 行の行数記載を現行の 162 行へ揃える (次回このファイルに触る際の修正候補)
- **出典**: Issue #4259 完了記録コメント 7287549816 所見 (2)、qg4-4259/00-verification-report.md 節 6 所見 3
- **実証根拠**: 独立検証の wc -l 実測 (req-define-detailed-gates.md は 162 行)。計測 baseline: 2026-12-01、base main 6bbf9081c、Issue #4259 head aef1b8399
