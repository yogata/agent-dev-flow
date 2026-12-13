---
title: 具象参照抽象化 詳細（harness 分離モデル references）
status: accepted
created: 2026-07-12
updated: 2026-09-29
---

# 具象参照抽象化 詳細

配布物の具体参照を抽象化する除去対象パターンと処置を定める。方針は親 Design を正とし、本資料はパターンを所有する。

## 除去対象パターン

| 対象 | パターン例 | 除去方針 |
|---|---|---|
| トレーサビリティ注記（HTMLコメント） | `<!-- REQ-002-002 -->` | 削除。本文意に影響しない |
| トレーサビリティ注記（インライン） | 「REQ-002-002 に基づき」 | 文脈を保持したまま識別子を除去。「本要件に基づき」等へ |
| docs 内部パス | `docs/designs/foundations/document-model.md` | 削除。または抽象表現「文書粒度 Design」等へ |
| 実行制御パラメータ | 「最大5件」「120秒タイムアウト」「再試行5回」 | 配布スキルの本文（SKILL.md・`references/`）から除去する。決定的な待機・再試行は当該操作を所有する Script・Custom Tool のコードへ集約し、harness 固有の起動方法のノートは `references/<topic>.md` に置く（数値は置かない）。ADF が契約として所有する論理的な上限の値は当該 command Design が所有する |

これらのパターンの機械検出は配布依存境界ルール（IR-053、IR-058、IR-059）が担う。

## 関連

- 親 Design: [../harness-separation-model.md](../harness-separation-model.md)
