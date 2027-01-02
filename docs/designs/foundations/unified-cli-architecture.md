---
title: 統一ワークフローエンジン（adf CLI）アーキテクチャ
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# 統一ワークフローエンジン（adf CLI）アーキテクチャ

## 1. 目的とランタイム選定

本 Design は、ウォーターフォール開発（工程駆動）とアジャイル開発（変更駆動）の両方を単一のホスト非依存ワークフローエンジンとして実行する `adf` CLI のアーキテクチャを定める。

- **決定論と推論の分離**: ワークフローの状態遷移、文書構造と根拠リンクの管理、外部 I/O、機械ゲート、LLM への根拠コンテキスト供給と永続状態・入力制約の検証は `adf` CLI（決定論的コード）が担う。要件の掘り下げ、方式検討、設計起案、実装、壁打ち、意味的レビューを LLM が担う。
- **ランタイム選定**: Bun + TypeScript を採用する。既存の TypeScript 資産との親和性、標準内蔵の高速テストランナー（`bun test`）、外部依存を最小化した単一バイナリ配布（`bun build --compile`）を両立できる。

## 2. パッケージ・モジュール構成

```text
packages/adf/
  PROMPT.md             # LLM 向け最小協業ガイド（ワークフロー制御を持たない）
  package.json          # 単一の依存・テスト・実行・単一バイナリビルド（bun run build -> ./dist/adf）定義
  tsconfig.json         # strict TypeScript 構成
  src/
    core/               # 統一ドメインモデル・Local-first 永続ストア（.agentdev/）
    engine/             # ワークフロー状態機械（工程駆動 / 変更駆動 / 学習 / 検証 / 次アクション）・ロック・再開
    trace/              # グラフ型トレーサビリティ（Stage 1 `manufacturing` / Stage 2 `v-model` 検証）・影響分析
    collab/             # 協業プロトコル（根拠コンテキスト生成）
    adapters/           # 外部連携（git/worktree、GitHub 3モード・読み戻し検証）
    cli/                # `adf` サブコマンド入口・JSON/テキスト出力
  tests/                # 単一の自動テストスイート
```

エージェントホストへ渡す Markdown（コマンド／スキル）はワークフロー制御を持たず、協業時の思考観点と `adf` CLI 呼び出し規約を示す薄いガイドに限定する。

## 3. 統一ドメインモデル

工程駆動（Waterfall）と変更駆動（Agile）を同一エンジン上の 2 モードとして統合し、同じ永続状態・正規成果物・根拠グラフを共有する。

- **工程駆動モード（Phase-driven）**: 採用済み工程列（既定: `requirements` → `issues` → `architecture` → `design` → `implementation`）に沿って段階遷移する。
- **変更駆動モード（Case-driven）**: 大小の機能追加・修正を `Case` 単位で管理する。工程駆動で確定した設計成果物から `Case` を起票し、変更結果は同一の根拠グラフへ反映する。

エンジンの不変条件として以下をコードで強制する。

- 工程完了をエンジンが自動認定しない（遷移は利用者の明示判断のみ）。
- 参考候補を正式な要求・決定へ自動昇格しない。
- 検討テーマを正式成果物の第二原本にしない。

## 4. Local-first 永続状態スキーマと GitHub アダプタ 3 モード

リポジトリ内の永続状態を標準の単一情報源（SSoT）とする Local-first 設計を採る。

```text
.agentdev/
  adf.json                  # 採用工程列・github.mode・trace.stage 設定（schemaVersion: 1）
  engine/
    initiatives/            # 取組・対象版・現在工程・遷移履歴（追記専用・冪等）
    cases/                  # 変更駆動 Case の状態・受入条件・検証証跡
    themes/                 # 工程ごとの検討テーマ原本
    decisions/              # 採否記録・外部戻り受領の証跡ログ（SHA-256 ダイジェスト付き）
    trace/                  # 根拠リンク宣言（`graph.json`）
    learnings/              # 4カテゴリ限定の自己学習ログ（domain / architecture / design / collaboration）
    lock.json               # 局所排他制御（二重実行防止）
```

設定破損・スキーマ違反・未知の列挙値・別オーナーによるロック保持はすべて fail-closed で拒否する。すべての書き込み系 CLI コマンド（`phase` / `case` / `trace` / `learning`）は実行時に `lock.json` を自動取得・解放し、ロック保持中は `init --force` を含めて拒否する。

### GitHub アダプタ（`github.mode`）

| モード | 読み取り | 書き込み | 想定環境 |
|---|---|---|---|
| `none` | 不可 | 不可 | GitHub なし／オフライン環境 |
| `read-only` | 可 | 不可（GitHub 書き込み操作は fail-closed で拒否；状態はローカル `.agentdev/engine/` で管理） | GitHub 参照のみ環境 |
| `sync` | 可 | 可（読み戻し検証付き） | 通常の GitHub 連携環境 |

`adf.json` の `github.repo`（任意）を指定した場合、すべての `gh` 呼び出しに `--repo <owner/name>` を付与する。GitHub 操作はシェル経由ではなく引数配列で `gh` CLI を呼び出す（`readIssue`, `readPr`, `createIssue`, `addIssueComment`）。`createIssue` は作成後に Issue を読み戻し、CRLF/LF 正規化後の SHA-256 ダイジェスト一致を検証する（不一致・番号抽出失敗時は fail-closed）。

`git worktree` アダプタも引数配列で `git` を呼び出し、`listWorktrees`, `createWorktree`（既存パス上書き拒否）, `removeWorktree`（メイン作業ツリー削除拒否）を fail-closed で提供する。

## 5. グラフ型トレーサビリティモデル

工程間の根拠・対応関係を有向グラフ（`TraceLink`: `from`, `to`, `relation`）として表現する。

- **Stage 1（`manufacturing`: 構築・製造まで）**:
  `requirement` ←`resolves`— `issue` ←`refines`— `decision` ←`refines`— `design-basic` / `design-detail` ←`implements`— `code`
- **Stage 2（`v-model`: テスト検証リンクと不足警告チェックを実装）**:
  - `test-unit` —`verifies`→ `design-detail` / `code`
  - `test-integration` —`verifies`→ `design-basic` / `decision`
  - `test-system` —`verifies`→ `requirement`

許容される関係マトリクスと検証ルールの詳細は [traceability-and-verify.md](traceability-and-verify.md) を参照する。

## 6. 人間×AI 協業プロトコル

工程駆動・変更駆動を問わず、すべての作業を共通の 4 ステップ協業ループで統一する。

1. **CLI**: 現在の工程・根拠ドキュメント・未決課題・規約を構造化バンドルとして供給する（`adf context`）。
2. **LLM×人間**: 根拠バンドルをもとに壁打ち・起案・意味的レビューを行う。
3. **人間**: 採用・遷移を明示承認する。
4. **CLI**: 入力制約・排他ロック・根拠整合性を検証し、永続状態へ記録・遷移する（`adf phase apply / transition`, `adf case close`, `adf verify`）。正規成果物（Markdown 等）はトレースノードとして紐づけ、`adf verify` で構造と整合性を検証する。

## 7. 統一 CLI サブコマンド体系

| コマンド | 役割 |
|---|---|
| `adf init` | プロジェクト初期化（採用工程列・`github.mode`・`trace.stage`） |
| `adf status` | 現在状態・GitHub 権限・ロック状態の参照 |
| `adf next` | 次アクションの決定論的判定 |
| `adf context` | 現在工程（`--initiative`）／案件（`--case`）の根拠バンドル出力 |
| `adf phase <start\|tasks add\|tasks retire\|apply\|transition>` | 工程駆動の開始・テーマ管理・採用反映・明示遷移 |
| `adf trace <node add\|node remove\|link add\|link remove\|check\|coverage\|impact>` | 根拠リンクの追加・削除・検証・カバレッジ・上流変更影響分析 |
| `adf case <open\|ready\|run\|block\|close>` | 変更駆動の案件管理・実行境界・クローズ（トレース検証必須） |
| `adf gh <issue view\|issue create\|issue comment\|pr view>` | `github.mode` 境界・読み戻し SHA-256 検証付き GitHub 操作 |
| `adf learning <add\|list>` | 4 カテゴリ限定の自己学習知見の記録・参照 |
| `adf worktree <list\|create\|remove>` | `git worktree` の安全な一覧・作成・削除 |
| `adf verify` | 設定・根拠整合・関連 Markdown 文書構造（`docs`）・任意コマンドの一括 fail-closed 検証 |

## 関連設計書

- [domain-and-state-model.md](domain-and-state-model.md) — ドメインモデル・状態機械・永続スキーマ詳細
- [traceability-and-verify.md](traceability-and-verify.md) — トレーサビリティ・検証ゲート・次アクション・コンテキスト契約
