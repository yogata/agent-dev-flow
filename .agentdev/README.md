# .agentdev/ — Local-first 永続状態ディレクトリ

`.agentdev/` は統一ワークフローエンジン（`packages/adf/`）が管理する永続状態の単一情報源（SSoT）である。

## ディレクトリ構成

```text
.agentdev/
  adf.json                  # 採用工程列・github.mode・trace.stage 設定（schemaVersion: 1）
  engine/
    initiatives/            # 取組・対象版・現在工程・遷移履歴（JSON）
    cases/                  # 変更駆動 Case の状態・受入条件・検証証跡（JSON）
    themes/                 # 工程ごとの検討テーマ原本（JSON）
    decisions/              # 採否記録・外部戻り受領の証跡ログ（SHA-256 ダイジェスト付き JSON）
    trace/
      graph.json            # 根拠リンク宣言（ノード・エッジ）
    learnings/              # 自己学習知見（domain / architecture / design / collaboration）
    lock.json               # 局所排他ロック（実行中のみ存在・Git 管理対象外）
```

## 運用原則

- 状態ファイルの直接編集を避け、`adf` CLI（`init` / `status` / `next` / `context` / `phase` / `case` / `trace` / `learning` / `gh` / `worktree` / `verify`）経由で操作する。
- 書き込み系コマンドは実行時に `engine/lock.json` で排他制御し、別オーナー保持中は fail-closed で拒否する。
- `adf verify` で設定・トレース・関連 Markdown 文書構造を一括検証する。
