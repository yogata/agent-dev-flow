---
title: `skill-structure-diagnostics` Design
status: accepted
created: 2026-06-21
updated: 2026-11-18
---
<!-- ADF-COVERS(verification): REQ-005-014 -->
<!-- ADF-COVERS(implementation): REQ-036-013, REQ-036-014, REQ-036-015, REQ-036-023 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->

# `skill-structure-diagnostics` Design

## 目的

Command→Skill 参照妥当性と Skill 構造を、ファイル修正なしで診断する知識ベース。

## 適用対象

- inspect-skills コマンドにおける Command 参照の妥当性診断
- Skill 粒度の評価、Skill 構造のレビュー

## 提供する判断、操作

- USE FOR / DO NOT USE FOR 照合
- Skill 分割候補検出
- Command 固有手順の Skill 流入検出
- gh 直接記述の委譲漏れ検出（REQ-011）。スキャン対象、除外対象は [IR-053: gh 直接記述検出](../../../integrity/rules/IR-053-gh-direct-invocation-detection.md) 参照
- 出力形式生成（Finding / Classification / Route）

## 参照する references

- `references/skill-structure-criteria.md`「実行主体分類誤認の判定基準」節（実行主体分類誤認の判定基準）
- `references/skill-structure-criteria.md`「Custom Tool 操作契約整合の判定基準」節（Design 操作契約テーブル ↔ 操作契約実体 フィールド一致性の判定基準、対象範囲、フィールド対応規則）

## 現在の動作

- 検出事項を `.agentdev/backlog/inspect/inbox/` にエクスポート可能
- ファイル修正は行わない
- 推奨 route 提示に留める（自動修正禁止）

## 対象外

- ファイル修正
- Issue 作成
- 修正実行

## 検証観点

- 参照の整合性（Command → Skill 参照妥当性）
- 粒度の適切性（Skill 分割候補検出）
- 診断分類の正確性
- gh 直接記述の委譲漏れ（REQ-011）。command/skill 配下で Custom Tool `agentdev_gh` 操作契約へ委譲すべき gh 直接記述が残留していないか。Tool 実装・検出の除外対象が正しく機能しているか

## See Also

- [commands/inspect-skills.md](../commands/inspect-skills.md)
- [agentdev-authoring.md](../../../skills/agentdev-authoring.md)
- [IR-053: gh 直接記述検出](../../../integrity/rules/IR-053-gh-direct-invocation-detection.md)（gh 直接記述の検出スコープ）
- REQ-036（inspect-skills / Command/Skill 参照妥当性検出）
- REQ-011（GitHub I/O の Custom Tool `agentdev_gh` 操作契約委譲）


## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: semantic classification（構造診断の観点評価）
- **決定的処理委譲先**: 構文検査は repo-local checker へ委譲
- **知識提供**: 参照妥当性・粒度・責務境界の観点
