---
name: agentdev-workflow-backlog-auto
description: backlog-auto command の workflow 実装本体。工程間順序、昇格 3 系統の並行実行と直列化、fan-in 判定、停止伝播、再開を制御し、backlog-review 工程とバックログレビュー統合知識を持つ。実行時に使用。
---

# backlog-auto workflow スキル

`/agentdev/backlog-auto` コマンドの制御本体である。滞留した改善・診断・学びの棚卸しから確定項目の実行経路接続までを制御し、各子工程の内部ロジックは複製しない。

## 工程順序

| Stage | 工程 | 接続先 / 内容 |
|---|---|---|
| Stage 1 | 診断 | `agentdev-workflow-inspect-docs` で文書・配布物の意味整合性を診断し inbox へ保存 |
| Stage 2 | 昇格 3 系統 | `intake-promote` / `learning-promote` / `inspect-promote` を実行（並行可、同一ファイル更新は直列化） |
| Stage 3 | fan-in・レビュー | 全系統完了または停止境界到達後に重複排除・依存整理・優先順位付け（`backlog-review`） |
| Stage 4 | 実行接続 | 承認確定した小規模修正を `/agentdev/case-fast`、設計判断を伴う項目を `/agentdev/case-define` へ渡す |

## 停止伝播・再開原則

- **停止伝播**: いずれかの系統で HITL 質問待ち・環境障害・検証不通過が発生した場合、依存する後続 Stage へ進まず状態を保存して停止する。
- **独立再開**: 解決後は未完了系統または Stage 3 から再開し、完了済み項目の二重処理を避ける。
- **肥大化防止**: 滞留ゼロを機械フックで強制せず、必要なときだけ明示起動する。
- **反映原則**: スキル Markdown へ失敗事例や手順を追記せず、決定論的チェッカーまたはコード修正へ昇格させる。
