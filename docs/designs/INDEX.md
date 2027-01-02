---
title: Design インデックス
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# Design インデックス

現在の採用設計書一覧。

| Design | status | タイトル | 責務 |
|---|---|---|---|
| [foundations/unified-cli-architecture.md](foundations/unified-cli-architecture.md) | accepted | 統一ワークフローエンジン（adf CLI）アーキテクチャ | ホスト非依存の統一 CLI エンジン、WF/アジャイル統合、Local-first 永続状態と GitHub 3 モード、協業プロトコル、サブコマンド体系の全体設計 |
| [foundations/domain-and-state-model.md](foundations/domain-and-state-model.md) | accepted | ドメインモデル・状態機械・永続スキーマ詳細 | 設定・ID 規約、`Initiative` / `Theme` / `DecisionLog` / `Case` / `Learning` の状態遷移・冪等性・`lock.json` 排他契約 |
| [foundations/traceability-and-verify.md](foundations/traceability-and-verify.md) | accepted | トレーサビリティ・検証ゲート・次アクション・コンテキスト契約 | `VALID_MATRIX`、`checkTraceGraph` 判定基準、`verify` / `doc-verify` 検証規約、`adf next` 優先順位、`adf context` バンドル構造 |
