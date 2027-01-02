---
title: AgentDevFlow プロダクト要件定義
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# AgentDevFlow プロダクト要件定義

本文書は、統一ワークフローエンジン（`packages/adf/`）が満たすべき機能要件・非機能要件と受入基準を定義する。

## 要件一覧

### REQ-001: 工程駆動（Waterfall）ワークフロー管理

採用工程列に沿って段階的に検討・承認・遷移できること。

- **受入基準**:
  - 既定工程列（`requirements` → `issues` → `architecture` → `design` → `implementation`）またはカスタム工程列で初期化できる。
  - `Initiative` を開始し、必須テーマ（`isCandidate=false`）と参考候補（`isCandidate=true`）を分離して管理できる。
  - テーマを `merged` で退役させる場合は後継テーマ（`successorIds`）を必須とし、未決事項を後継へ自動引き継ぎする。
  - 採否記録（`direct-user` / `external-return`）は `approvedBy` を必須とし、SHA-256 ダイジェストで同一内容の冪等復元と内容不一致拒否を行う。
  - 工程遷移は `--approved-by` を必須とし、参考候補テーマの `adopted` 組み込みを拒否する。遷移履歴は冪等キーで保護し、最終工程の次で終端（`terminated=true`）となる。

### REQ-002: 変更駆動（Agile）ケース管理

大小の機能追加・修正を `Case` 単位で管理し、工程駆動の取組とも接続できること。

- **受入基準**:
  - `fast` / `define` の 2 モードを持ち、最低 1 件の受入条件を必須とする。
  - 任意の `initiativeId` で既存 `Initiative` に紐づけられる（存在しない ID は拒否する）。
  - `define` モードでは `open` から直接 `running` へ遷移できず、`ready` を経由する。
  - `blocked` への遷移では理由を必須とし、証跡ログへ記録する。
  - クローズは `running` 状態・1 件以上の証跡・`trace check` 合格をすべて満たす場合のみ許可する。

### REQ-003: 人間×AI 協業プロトコルと不変条件

LLM へ根拠コンテキストを決定論的に供給し、次アクションを一貫して判定できること。

- **受入基準**:
  - `adf context` で `--initiative <id>`（上流引継ぎ・テーマ・未決事項・採否記録・不変条件）および `--case <id>`（受入条件・証跡・紐づく取組・トレース状態・不変条件）を取得できる。両オプションは排他とする。
  - `adf next` が `wait-lock` > `fix-trace` > `case` 各状態 > `continue-phase` > `idle` の優先順位で次アクションを返す。
  - エンジンは工程完了の自動認定および参考候補の自動昇格を行わない。

### REQ-004: グラフ型トレーサビリティ

要件から実装・テストまでの根拠関係を有向グラフで管理し、検証・カバレッジ・影響分析ができること。

- **受入基準**:
  - 9 種のノード（`requirement`, `issue`, `decision`, `design-basic`, `design-detail`, `code`, `test-unit`, `test-integration`, `test-system`）と 4 種の関係（`resolves`, `refines`, `implements`, `verifies`）を許容マトリクスで検証する。
  - 自己ループ・重複リンク・循環導入を拒否し、リンク残存ノードの削除を拒否する。
  - `trace check` が壊れたリンク・不正な関係・循環・欠損パス・孤立成果物を error、未カバー要件および `v-model` 時のテスト不足を warning として報告する。
  - `trace coverage` が要件ごとの下流カバレッジを、`trace impact` が BFS 距離付きの下流影響一覧を返す。

### REQ-005: Local-first 永続状態と安全性

リポジトリ内の `.agentdev/` を SSoT とし、破損や競合更新に対して fail-closed で動作すること。

- **受入基準**:
  - 設定ファイル `.agentdev/adf.json`（`schemaVersion: 1`）と `.agentdev/engine/` 配下の JSON 群に全状態を永続化する。
  - JSON 破損・スキーマ違反・未知の列挙値・不正な ID 形式をすべて拒否する。
  - すべての書き込み系 CLI コマンド（`phase` / `case` / `trace` / `learning`）は `.agentdev/engine/lock.json` を自動取得・解放し、別オーナー保持中は `init --force` を含めて拒否する。

### REQ-006: 外部境界アダプタ

GitHub および `git worktree` を安全な境界越しに操作できること。

- **受入基準**:
  - `github.mode` に `none` / `read-only` / `sync` を持ち、`none` は読み書き拒否、`read-only` は読み取りのみ許可・書き込み拒否、`sync` は読み書き許可とする。
  - `gh` および `git` はシェルを介さず引数配列で実行する。
  - `gh issue create` は作成後に Issue を読み戻し、CRLF/LF 正規化後の SHA-256 ダイジェスト一致を検証する。`--body` と `--body-file` の排他指定に対応する。
  - `git worktree` は既存パスへの作成およびメイン作業ツリー自体の削除を拒否する。

### REQ-007: 機械検証ゲート

設定・トレース・関連 Markdown 文書構造・任意コマンドを一括検証できること。

- **受入基準**:
  - `adf verify` が `config`（失敗時は以降を短絡）・`trace`・`docs`・任意 `--cmd` ゲートを順次実行し、1 件でも失敗したら非ゼロ終了コードで返す。
  - `docs` ゲートはトレースノードに紐づく `.md` ファイルを対象に、存在・UTF-8 BOM なし・非空・YAML frontmatter 閉じと非空 `title`・H1 見出しを検証する。

### REQ-008: 自己学習の純化と配布非汚染

知見管理の責務を限定し、配布パッケージをクリーンに保つこと。

- **受入基準**:
  - `adf learning` は `domain` / `architecture` / `design` / `collaboration` の 4 カテゴリのみを受け付け、重複 ID と不正カテゴリを拒否する。
  - `packages/adf/` は外部依存ゼロで `bun test` が完結し、`bun build --compile` で単一バイナリ（`./dist/adf`）を生成できる。
  - `packages/adf/` 配下にリポジトリ内部の管理識別子や `docs/` 参照を含めない。
