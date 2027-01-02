---
name: agentdev-workflow-phase-artifacts-update
description: phase-artifacts-update command workflow。採用済み内容を現行の正規成果物への増分反映または新規作成として反映する実装本体。同コマンド実行時に使用。
---

# phase-artifacts-update workflow スキル

採用済みの検討内容を、現行の正規成果物（要件・Decision・Design 等）への増分反映または新規作成として反映する。

## 原則

- 採用根拠が未確定の候補を正規成果物へ混入させない。
- 更新は「現在の姿」を直接書き換え、過去の経緯や旧案比較を残さない。
- 反映後は全量整合性・トレーサビリティ検査を通過させ、完了報告に未決事項との重なりや前提の行き先を含める。
