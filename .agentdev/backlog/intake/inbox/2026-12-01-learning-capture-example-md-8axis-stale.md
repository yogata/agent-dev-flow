---
id: 2026-12-01-learning-capture-example-md-8axis-stale
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295。PR #4295 本文 out-of-scope・Findings/learning、Issue #4266 完了記録コメント 7294979582 所見 (2)、qg4-4266/00-verification-report.md 2.3 (a)・6.3)
status: unreviewed
---

# learning-capture references/example.md の「8軸評価スコアを算出し…」記述の陳腐化 (PR #4295 の採点廃止後の範囲外残存)

- **課題**: PR #4295 で learning/intake の固定 8 軸・5 段階採点を廃止して意味評価へ移行したが、learning-capture の references/example.md 190 行 (capture 側の例文中の promote 挙動説明) に「8軸評価スコアを算出し evaluation-report.md を生成」の記述が残存している。learning-capture は Issue #4266 と兄弟 #4262 のいずれの所有対象でもないため変更せず、out-of-scope として記録された
- **期待する処分**: example.md の該当記述を現行の意味評価表現へ現行化 (後続の陳腐化解消 Case、または backlog/learning 経由の promote での処置)
- **出典**: PR #4295 本文 (out-of-scope・Findings/learning)、Issue #4266 完了記録コメント 7294979582 所見 (2)、qg4-4266/00-verification-report.md 2.3 (a) (採点語残存の全件列挙のうちの範囲外 1 行)・6.3 (要判断事項 3)
- **実証根拠**: src/common と scripts の全域 grep による採点語残存の全件列挙 (配布対象の残存は禁止文言 2 箇所 + 構造試験の検査文字列 1 箇所、加えてこの範囲外 1 行)。計測 baseline: 2026-12-01、main f8f7104e4
- **関連**: intake: 2026-12-01-learning-pipeline-design-disposition-count-mismatch.md (.agentdev/backlog/intake/inbox/、同一 PR 由来の別の表記不整合)
