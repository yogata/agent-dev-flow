# prepare_definition_pr の行数減少・行末連結編集拒否の契約見直し

## 背景

合意済みの Definition 変更で行削除や複数行の統合を伴う場合、`prepare_definition_pr.ts` の行構造事前確認が一律に編集を拒否する事象が複数 Case で発生した。

## 問題

`prepare_definition_pr.ts` の `validateEditLineStructure` が行数減少・行末連結形を無条件で拒否するため、正当な削除系・統合系編集がブロックされる。

## 望ましい変更

合意済みドラフトに一致する削除・行統合編集を安全に許容する判定契約へ見直す（または前置適用手順を正規化する）。

## 対象範囲

### 対象

- `src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts`、case-open Design

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| REQ / Design | `docs/designs/commands/case-open.md` / `prepare_definition_pr.ts` | 行数減少を伴う合意済み編集の許容条件を定義 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts`、case-open Design
- **ギャップ分類**: fix gap
- **ギャップ詳細**: `prepare_definition_pr.ts` の `validateEditLineStructure` が行数減少・行末連結形を無条件で拒否するため、正当な削除系・統合系編集がブロックされる。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 1件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: prepare_definition_pr の行数減少・行末連結編集拒否の契約見直し（統合件数: 1件、HITL 対話確定）
- **根拠**:
- `2026-12-04-definition-edit-line-removal-mismatch.md`: prepare_definition_pr.ts の行構造事前確認が行削除を含む合意済み編集を一律拒否する構造的不整合が 3 件の Case で再現しており、契約見直しまたは前置手順の確立が必要なため REQ候補とした。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: bug, workflow
- **関連Issue**: なし
