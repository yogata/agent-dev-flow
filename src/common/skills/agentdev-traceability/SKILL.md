---
name: agentdev-traceability
description: Resolves requirement-artifact traceability (coverage, impact, check) from sidecars; use for coverage lookups.
---

# agentdev-traceability

`traceability/*.yaml`（sidecar）とインライン宣言から、要件・設計・実装・検証のトレーサビリティを決定論的に解決・検査するスキルである。

## 主な CLI（`scripts/src/`）

| スクリプト | 用途 |
|---|---|
| `check.ts --root <repo>` | 12 項目（構文・未知ロール/REQ・欠落・重複矛盾・リンク切れ等）の全量整合検査 |
| `coverage.ts --root <repo>` | 要件 ID ごとの設計・実装・検証カバレッジ照会 |
| `impact.ts --root <repo>` | 変更ファイルから影響を受ける要件・成果物の逆引き |
| `links.ts --root <repo>` | sidecar 間・成果物間リンクの検証 |
| `inventory.ts --root <repo>` | 全宣言の一覧出力 |
| `derivations.ts --root <repo>` | 導出宣言の解決・検証 |

## 運用原則

- **単一宣言**: 同一の `artifact × role` は 1 つの正規 sidecar にのみ宣言する（重複矛盾を許さない）。
- **fail-closed**: sidecar 解析不能・必須ロール欠落時は成功扱いしない。
- **配布物ゼロ汚染**: 配布領域へ要件 ID や開発側文書パスを直書きせず、`traceability/` sidecar で対応付ける。
