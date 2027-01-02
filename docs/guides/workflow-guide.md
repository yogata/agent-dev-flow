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

## 5. 協業ロールと AI ホストの役割分担

`adf` CLI は決定論的ワークフロー基盤（状態・根拠・承認境界・排他・機械ゲート）を担い、エージェント編成・監視ループ・推論手順は利用側の AI ホストおよび運用が担う。

### 3 つの協業ロールと `adf` CLI の対応

| 協業ロール | AI ホスト / 人間が担うこと | `adf` CLI が提供する基盤 |
|---|---|---|
| **ユーザーと LLM の対論**<br>（壁打ち・論点整理・意思決定） | 対話・批判的レビュー・案の比較・意思決定 | `adf context`（根拠・未決事項・参考候補の供給）、`adf phase tasks add`（必須テーマと `--candidate` 参考候補の分離）、`--approved-by` 必須の `adf phase apply` / `adf phase transition` |
| **長期監督**<br>（複数工程・複数セッションの進行管理・軌道修正） | 常駐エージェントや人間による定期確認・優先度判断・介入 | `.agentdev/engine/` の永続履歴・`adf learning`、`adf status --json` / `adf next --json`（現在地と次アクションの決定論的判定）、`adf trace coverage` / `impact`・`adf verify`（抜け漏れ・影響検知） |
| **タスクの実施**<br>（実装・テスト・変更の消化） | コーディングエージェントや並列ワーカーによる実装・テスト | `adf case open --mode define\|fast --criteria ...`、`adf context --case <id>`、`adf worktree`（作業ツリー分離）、`lock.json`（状態書き込みの排他制御）、証跡＋トレース検証必須の `adf case close` |

### 複数ホスト・複数セッションでの併用

状態の単一情報源（`.agentdev/`）と操作境界（`adf` CLI）が共通であるため、対論・長期監督を担うホストとタスク実施を担うホストを分離・併用しても、同じ根拠と履歴から作業を継続できる。

対論の型、監視の実行機構、ホスト間連携の配線は ADF 本体へ持ち込まず、各 AI ホスト側のプロンプト・スキル・ブリッジから薄く `adf` CLI を呼び出す。
