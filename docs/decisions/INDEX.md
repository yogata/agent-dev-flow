---
title: 主要アーキテクチャ意思決定インデックス
status: accepted
created: 2027-01-02
updated: 2027-01-02
---

# 主要アーキテクチャ意思決定インデックス

現在の `packages/adf/` アーキテクチャを支える中核的な意思決定一覧。

| ID | status | タイトル | 要約 |
|---|---|---|---|
| [DEC-001](DEC-001.md) | accepted | ホスト非依存の統一 CLI と薄い協業ガイドへの責務分離 | 決定論的処理を `adf` CLI へ集約し、`PROMPT.md` を薄型化 |
| [DEC-002](DEC-002.md) | accepted | Bun + TypeScript・外部依存ゼロ・単一バイナリ配布の採用 | 標準機能完結・`bun build --compile` 配布 |
| [DEC-003](DEC-003.md) | accepted | `.agentdev/engine/` 個別 JSON と単一 `lock.json` による Local-first 永続化 | Git 親和・オフライン動作・fail-closed 排他 |
| [DEC-004](DEC-004.md) | accepted | 工程駆動（Phase）と変更駆動（Case: `fast` / `define`）の単一エンジン統合 | 単一ストアと根拠グラフ上で WF/アジャイルを統合 |
| [DEC-005](DEC-005.md) | accepted | 自己学習の 4 カテゴリ限定とワークフロー制御のコード強制 | `learning` を純化し、制御をコード・テストへ集約 |
| [DEC-006](DEC-006.md) | accepted | GitHub 3 モード境界と Issue 作成時の読み戻し SHA-256 検証 | モード別権限制御と作成後読み戻し一致検証 |
