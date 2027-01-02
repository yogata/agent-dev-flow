---
name: agentdev-epic-tracker
description: Updates the parent Epic execution table under a per-Epic write gate; use for case-close status writes.
---

# Epic 実行構成追跡（Epic Status Tracker）

親 Epic Issue の実行構成表（`| Wave | Issue | 前提 | 状態 |`）を、排他書き込みゲートのもとで安全に更新・照合する。

## 表契約

- 表は `| Wave | Issue | 前提 | 状態 |` の単一表のみを保持する（分解表・実行順序表・件数表を重複配置しない）。
- 子状態は 4 値トークンのみを使用し、PR 番号等の付記形式を混ぜない。
- 更新前後に親 Epic 本文を読み戻し、対象行以外を破壊していないことを確認する。

## 補助スクリプト

- `scripts/lib/tracking-table.ts`: 実行構成表の解析・更新・検証ロジック。
- 試験実行: `bun test scripts/tests/`
