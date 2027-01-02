---
title: 人間×AI 協業ワークフロー運用ガイド
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# 人間×AI 協業ワークフロー運用ガイド

本文書は、AgentDevFlow（`adf` CLI）を使った日常の進め方、工程駆動と変更駆動の使い分け、および成果物と永続状態の責務境界を解説する。

## 1. 共通の 4 ステップ協業ループ

1. **根拠取得（CLI）**: `adf next --json` で次アクションを確認し、`adf context --initiative <id>` または `adf context --case <id>` で現在の根拠バンドルを取得する。
2. **対話・起案・意味レビュー（LLM×人間）**: 根拠バンドルをもとに壁打ち・案の比較・文書起案・実装・意味的矛盾レビューを行う。
3. **明示承認（人間）**: 採用方針・工程遷移・トレードオフ判断を人間が明示的に承認する。
4. **検証・永続化（CLI）**: `adf phase apply` / `adf phase transition` / `adf case close` / `adf trace` / `adf verify` で検証し永続化する。

## 2. 工程駆動と変更駆動の使い分け

| 規模・状況 | 推奨モード | 主な流れ |
|---|---|---|
| 新規プロダクト・大規模設計（段階的詳細化が必要） | 工程駆動（`phase`） | `phase start` → `tasks add/retire` → `apply` → `transition`（`--approved-by` 必須） |
| 中規模の機能追加・仕様整理を伴う変更 | 変更駆動（`case --mode define`） | `case open` → `case ready` → `case run` → `trace` 更新 → `case close` |
| 小規模な修正・明確なバグ対応 | 変更駆動（`case --mode fast`） | `case open` → `case run` → `trace` 更新 → `case close` |

### 工程駆動から変更駆動への接続

工程駆動で確定した設計書（`design-basic` / `design-detail`）をもとに、`adf case open --initiative <id>` で実装案件を起票する。完了時は根拠リンク（`code --implements--> design-*`）を `trace` へ反映し、`adf case close` と `adf verify` を通過させる。

## 3. 正規成果物（Markdown）と状態ストア（JSON）の境界

- **正規成果物（`docs/` 等）**: 要件・意思決定・設計の中身そのもの（SSoT）。`adf trace node add --path ...` でトレースグラフへ紐づけ、`adf verify` の `docs` ゲートで構造を検証する。
- **永続状態ストア（`.agentdev/engine/`）**: 取組の現在工程・遷移履歴・検討テーマ・採否証跡・案件状態・根拠リンク・学習知見。状態遷移と機械検証のための情報源であり、**検討テーマを正式成果物の第二原本にしない**。

## 4. GitHub 3 モード別の運用

- **`none`**: GitHub に依存せず、すべての状態管理・トレース・検証をローカル `.agentdev/` で完結させる。
- **`read-only`**: `adf gh issue view` / `pr view` で外部 Issue・PR を参照しつつ、記録・状態更新はローカル `.agentdev/engine/` で明示的に管理する（GitHub 書き込み操作は fail-closed で拒否される）。
- **`sync`**: `adf gh issue create`（読み戻し SHA-256 検証付き）および `issue comment` を含む読み書き連携を利用する。
