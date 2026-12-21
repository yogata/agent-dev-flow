# 検証設計原則（工程順序受入条件・新設検知前置化・QG-4 4分担並列化）の確定

## 背景

受入条件に工程順序を含める際の検証設計、新設検知モジュールの配置順序、QG-4 独立検証の 4 分担並列実行による時間短縮について設計パターンの知見が得られた。

## 問題

これらが個別の実績に留まり、標準の設計原則・工程設計として明文化されていない。

## 望ましい変更

req-define の検証設計原則および QG-4 工程設計へ反映する。

## 対象範囲

### 対象

- `docs/designs/commands/req-define/`、`docs/designs/commands/case-close/`、`agentdev-quality-gates`

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| Design | `docs/designs/commands/req-define/` / `agentdev-quality-gates` | 工程順序検証方針、検知前置化既定、QG-4 4分担並列設計を反映 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `docs/designs/commands/req-define/`、`docs/designs/commands/case-close/`、`agentdev-quality-gates`
- **ギャップ分類**: なし
- **ギャップ詳細**: これらが個別の実績に留まり、標準の設計原則・工程設計として明文化されていない。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 3件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: 検証設計原則（工程順序受入条件・新設検知前置化・QG-4 4分担並列化）の確定（統合件数: 3件、HITL 対話確定）
- **根拠**:
- `2026-11-23-process-order-acceptance-verification-policy.md`: 工程順序を受入条件に含める際の保証対象別検証条件の選び方と恒久管理機構を作らない方針は、req-define 系の設計原則として反映を判断すべき内容である。
- `2026-12-01-detection-preposition-design-order-del4269-1.md`: 対象操作と別モジュールに検知を置く場合の到達性乖離を防ぐため、新設検知の設計順序を前置化既定とする設計原則の候補である。
- `2026-12-01-qg4-4-split-parallel-verification-w6.md`: QG-4独立検証を4分担（評価統括・checker・トレーサビリティ・bun test）へ分割し並列実行することで壁時間を約8分へ短縮する工程設計候補である。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: architecture, enhancement
- **関連Issue**: なし
