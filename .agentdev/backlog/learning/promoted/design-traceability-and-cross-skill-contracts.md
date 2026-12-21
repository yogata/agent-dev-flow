# トレーサビリティ導出衝突・横断依存定義・クロススキル参照と Epic 外修正境界の設計

## 背景

導出被覆と手動宣言の衝突、横断依存検査の共有領域未永続化、スキル簡素化時のクロス `references` リンク切れ、base 由来不備の Epic 外修正境界で設計空白が観測された。

## 問題

境界条件が Design に明文化されていないため、ケースごとに判断が揺れて手戻りや停止が発生する。

## 望ましい変更

各境界ルールを対応する Design 文書へ追記・明確化する。

## 対象範囲

### 対象

- `docs/designs/`（`traceability-model`, `case-ready`, `workflow-skill-model`, `case-auto`）

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| Design | `docs/designs/`（traceability / case-ready / skill-model / case-auto） | 導出衝突境界、共有領域永続化、外部参照 grep、Epic 外修正承認境界を明記 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `docs/designs/`（`traceability-model`, `case-ready`, `workflow-skill-model`, `case-auto`）
- **ギャップ分類**: fix gap / guardrail insufficiency
- **ギャップ詳細**: 境界条件が Design に明文化されていないため、ケースごとに判断が揺れて手戻りや停止が発生する。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 4件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: トレーサビリティ導出衝突・横断依存定義・クロススキル参照と Epic 外修正境界の設計（統合件数: 4件、HITL 対話確定）
- **根拠**:
- `2026-12-03-traceability-implementation-declaration-placement-vs-derived-conflicts.md`: テストが直接 import する実装への手動 implementation 宣言が導出被覆と衝突する仕様境界を traceability-model Design へ明記する必要があるため Design候補とした。
- `2026-12-05-case-ready-overlap-input-shared-areas-unpersisted.md`: inspect_cross_dependencies.ts の報告 JSON に kind が欠落し共有領域定義も永続化されていない構造的不備があるため Design候補とした。
- `2026-12-08-cross-skill-references-pointer-dangles-when-owner-skill-slims-down.md`: 他スキルの内部 references への直接ポインタが後続 Wave で dangling 化する問題に対し REQ-125-023 適用指針と Wave 前外部参照 grep 規定を Design へ反映すべきため。
- `2026-12-18-epic-4467-out-of-epic-fix-approval-route.md`: Case 開始時の base 事前確認と、base 由来既存不備が完了条件を妨げた場合の Epic 外修正の承認経路・再検証範囲を設計として定めるか判断が必要なため。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: architecture, documentation
- **関連Issue**: なし
