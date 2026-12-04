---
id: 2026-12-04-learning-promote-problem-class-wording-residual-4-lines
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4366 の Findings/intake・担当間隙候補。Epic #4351 stage 4)
status: unreviewed
---

# learning-pipeline / workflow-learning-promote の references に廃止対象記述が 4 行残存する

- **課題**: 廃止対象記述 (問題クラス分類・多軸評価の旧文言) が `src/common/skills/agentdev-learning-pipeline/references/promote-judgment-logic.md` (23・28 行目) と `src/common/skills/agentdev-workflow-learning-promote/references/analysis-and-review.md` (78・79 行目) に残存する。Issue #4355 の主な変更対象に含まれないため PR #4366 では編集されなかった。AG-011 の対象範囲への組み込み要否の確認が必要
- **期待する処分**: AG-011 の対象範囲の解釈に照らして、本 Epic の対象とするか別要件とするかを判定し、解消する場合は正規経路 (req-define または別件の対応) で編集する
- **出典**: PR #4366 の本文「Findings / Capture候補 / intake」第 1 項 (https://github.com/yogata/agent-dev-flow/pull/4366)
- **実証根拠**: 統合検証 integration.md E6 (190-194 行): 4 行とも統合後 (tree 59da55c55) も同一行で存在を確認。Issue #4355 側で Findings 記録済み
- **関連**: Issue #4355、Epic #4351、AG-011
