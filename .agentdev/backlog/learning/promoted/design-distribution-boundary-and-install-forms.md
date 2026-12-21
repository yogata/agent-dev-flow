# 配布依存境界モデルの整合（link profile 全域走査・tests 除外・導入形態到達性）

## 背景

配布依存境界の検査において、`link` profile と `source` profile の母集団乖離、`src/common` 外 `tests/` の IR-059 扱い、通常版/ローカル版の物理到達経路漏れが観測された。

## 問題

設計モデルが `src/common` 中心の想定に留まり、junction 先全域走査による 1,025件乖離や `-LocalMode` の到達経路を適切に表現できていない。

## 望ましい変更

`distribution-boundary` Design および `IR-059` 設計を更新し、検査プロファイルの母集団・ホスト接続領域 `tests/` 除外・導入形態別到達性を明確化する。

## 対象範囲

### 対象

- `docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md`、`docs/designs/integrity/distribution-boundary.md`

### 対象外

- 今回確定した対象領域以外の後方互換維持や不要な抽象化レイヤーの追加

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| Design | `docs/designs/integrity/distribution-boundary.md` / `IR-059` | link/source 母集団、tests/ 除外、通常/ローカル到達性を規定 |

## 既存対策確認

- **確認結果**: 既存対策あり（または新規恒久契約候補）
- **該当ファイル**: `docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md`、`docs/designs/integrity/distribution-boundary.md`
- **ギャップ分類**: fix gap
- **ギャップ詳細**: 設計モデルが `src/common` 中心の想定に留まり、junction 先全域走査による 1,025件乖離や `-LocalMode` の到達経路を適切に表現できていない。

## 制約

- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。
- 既存恒久契約（REQ/Decision/Design）との整合性を保ち、HITL 確定方針に沿って反映する。

## 受け入れ条件

- [ ] 統合された 3件の知見・契約課題が該当成果物へ反映されていること
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: 配布依存境界モデルの整合（link profile 全域走査・tests 除外・導入形態到達性）（統合件数: 3件、HITL 対話確定）
- **根拠**:
- `2026-12-02-src-tests-boundary-exclusion-ir059.md`: src/common 以外のホスト接続領域の tests/ に対する IR-059 除外範囲とテスト規約を Design で整理する必要があるため Design候補とした。
- `2026-12-07-distribution-boundary-link-profile-whole-area-enumeration.md`: distribution-boundary-fs.ts の link profile と source profile の列挙母集団および main root 実行時の読み方を設計レベルで整合させる必要があるため。
- `2026-12-13-distribution-exclusion-verdict-must-enumerate-install-forms.md`: 配布対象外判定に通常版・ローカル版(-LocalMode)と junction 物理到達性を含めるよう distribution-boundary Design と case-close 様式を更新すべきため。
- **再発条件**: 対象ワークフロー・検証ゲート・配布境界検査の実行時
- **横展開可能性**: AgentDevFlow 開発全般

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: architecture, integrity
- **関連Issue**: なし
