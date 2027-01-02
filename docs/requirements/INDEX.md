---
title: プロダクト要件インデックス
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# プロダクト要件インデックス

統一ワークフローエンジン（`packages/adf/`）が満たすべき要件一覧。

| ID | status | タイトル | 要約 |
|---|---|---|---|
| [REQ-001](REQ-001.md) | accepted | 工程駆動（Waterfall）ワークフロー管理 | 採用工程列・テーマ分離と未決引き継ぎ・採否ログ SHA-256 冪等・明示承認遷移 |
| [REQ-002](REQ-002.md) | accepted | 変更駆動（Agile）ケース管理 | `fast` / `define` 2 モード・状態遷移制約・証跡＋トレース必須クローズ |
| [REQ-003](REQ-003.md) | accepted | 人間×AI 協業プロトコルと不変条件 | `adf context` 供給・`adf next` 優先順位・自動完了／自動昇格の禁止 |
| [REQ-004](REQ-004.md) | accepted | グラフ型トレーサビリティ | 9 ノード・4 関係マトリクス・循環／孤立検出・カバレッジ・影響分析 |
| [REQ-005](REQ-005.md) | accepted | Local-first 永続状態と安全性 | `.agentdev/` SSoT・破損 fail-closed・`lock.json` 自動排他 |
| [REQ-006](REQ-006.md) | accepted | 外部境界アダプタ | GitHub 3 モード・読み戻し SHA-256 検証・`git worktree` 安全操作 |
| [REQ-007](REQ-007.md) | accepted | 機械検証ゲート | `adf verify` の `config` / `trace` / `docs` / `cmd:*` 一括 fail-closed 検証 |
| [REQ-008](REQ-008.md) | accepted | 自己学習の純化と配布非汚染 | `adf learning` 4 カテゴリ限定・外部依存ゼロ・単一バイナリ・ゼロ汚染 |
