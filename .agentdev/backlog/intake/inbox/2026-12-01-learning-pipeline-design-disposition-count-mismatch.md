---
id: 2026-12-01-learning-pipeline-design-disposition-count-mismatch
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295。PR #4295 本文 Findings/intake、Issue #4266 完了記録コメント 7294979582 所見 (3)、design-promotion/00-design-promotion-report.md 3.2・5.3)
status: unreviewed
---

# learning-pipeline Design の処分区分表記 (「11処分区分 + duplicate」「11カテゴリ」) と配布物 (「7カテゴリ + duplicate」) の件数不一致

- **課題**: learning-pipeline Design (docs/designs/skills/agentdev-learning-pipeline.md、accepted) の 30 行「処分区分 (11処分区分 + duplicate)」、31 行「11廃棄判定カテゴリ」、120 行 (Step 7)「廃棄判定、11カテゴリ + duplicate」の表記に対し、配布物側 (learning-pipeline SKILL.md 81・92 行、disposition-and-artifact-schema.md 3 行、promote-judgment-logic.md 38 行、workflow-learning-promote SKILL.md 92 行) は「7カテゴリ + duplicate」で統一されている。Design と配布物の区分件数表記が不一致。PR #4295 の対象 (採点廃止・契約集約) とは別問題のため本 PR では変更せず、現行の 7 カテゴリ表記を維持した
- **期待する処分**: 別 Case での Design と配布物の件数整合 (どちらの区分件数が正かの判断と、正でない側の現行化)
- **出典**: PR #4295 本文 Findings/intake、Issue #4266 完了記録コメント 7294979582 所見 (3)、design-promotion/00-design-promotion-report.md 3.2 節 (Design 3 箇所と配布物 5 箇所の実読記録)・5.3 節 (要判断事項)
- **実証根拠**: Design 3 箇所と配布物 5 箇所の実読 (D1 レポートの行番号つき記録)。計測 baseline: 2026-12-01、main f8f7104e4 (両 worktree HEAD でも同一)
- **関連**: intake: 2026-12-01-learning-capture-example-md-8axis-stale.md (.agentdev/backlog/intake/inbox/、同一 PR 由来の別の陳腐化)、learning-pipeline 関係の既知 intake finding
