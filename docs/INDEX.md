---
title: ドキュメント一覧
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# ドキュメント一覧

AgentDevFlow の現行ドキュメント構成は以下のとおりである。

## 入口・思想

- [README.md](../README.md) — プロダクトビジョン・クイックスタート
- [AGENTS.md](../AGENTS.md) — エージェント向けガイドレール
- [charter.md](charter.md) — 憲章・設計思想・責務境界・hard governance 基準
- [PROMPT.md](../packages/adf/PROMPT.md) — LLM 向け最小協業ガイド
- [.agentdev/README.md](../.agentdev/README.md) — Local-first 永続状態ディレクトリ構成

## 要件・意思決定

- [requirements/core-requirements.md](requirements/core-requirements.md) — プロダクト要件定義（`REQ-001`〜`REQ-008`）
- [decisions/architecture-decisions.md](decisions/architecture-decisions.md) — 主要アーキテクチャ意思決定記録（`DEC-001`〜`DEC-006`）

## 設計

- [designs/INDEX.md](designs/INDEX.md) — 設計書インデックス
- [designs/foundations/unified-cli-architecture.md](designs/foundations/unified-cli-architecture.md) — 統一ワークフローエンジン（`adf` CLI）アーキテクチャ
- [designs/foundations/domain-and-state-model.md](designs/foundations/domain-and-state-model.md) — ドメインモデル・状態機械・永続スキーマ詳細
- [designs/foundations/traceability-and-verify.md](designs/foundations/traceability-and-verify.md) — トレーサビリティ・検証ゲート・次アクション・コンテキスト契約

## ガイド

- [guides/workflow-guide.md](guides/workflow-guide.md) — 人間×AI 協業ワークフロー運用ガイド
- [guides/setup-and-contributing.md](guides/setup-and-contributing.md) — 導入・開発運用ガイド
