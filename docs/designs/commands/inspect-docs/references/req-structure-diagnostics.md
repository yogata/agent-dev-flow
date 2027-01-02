---
title: `req-structure-diagnostics` Design
status: accepted
created: 2026-06-21
updated: 2026-11-18
---
<!-- ADF-COVERS(verification): REQ-001-050, REQ-001-051, REQ-001-052 -->
<!-- ADF-COVERS(implementation): REQ-036-007 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->

# `req-structure-diagnostics` Design

## 目的

inspect-docs コマンドの REQ 構造診断ロジックの知識ベースとして判定基準と検出シグナルを提供する。
検査対象を直接修正しない診断専用の診断単位。

## 適用対象

- inspect-docs コマンドにおける docs 全体の意味整合性レビュー
- REQ 参照 ID 整合性、第一参照導線、現行/廃止/世代境界、6観点診断、未処理成果物確認

## 提供する判断、操作

- REQ 参照 ID 整合性確認（frontmatter `id` の一意性、ファイル名整合、相互参照の存在）
- 第一参照導線確認（README、requirements/README 導線）
- 現行/廃止/世代境界確認（廃止専有 ID、二重存在、100s 番台境界）
- Design 分離基準違反検出
- 6観点診断: SPLIT / MERGE / MOVE / DUPLICATE / RETIRE / DRIFT
- 未処理成果物確認
- 問題候補出力スキーマ（7フィールド構成）

## 参照するスキル

- `agentdev-workflow-inspect-docs`（`SKILL.md` 単一ファイル自己完結）

## 現在の動作

- 判定ロジックの提供のみ行い、ファイル変更や成果物処理は行わない
- 問題候補出力スキーマ（7フィールド構成）で診断結果を出力

## 対象外

- backlog 統合手順（`agentdev-workflow-backlog-auto` 担当）
- intake pipeline（`agentdev-workflow-intake-promote` 担当）
- work_type 判定（`agentdev-workflow-lifecycle` 担当）

## 検証観点

- frontmatter `id` の一意性
- ファイル名整合
- 相互参照の存在
- README、requirements/README 導線
- 廃止専有 ID、二重存在、100s 番台境界

## See Also

- [doc-diagnostics.md](./doc-diagnostics.md)
- [commands/inspect-docs.md](../../inspect-docs.md)
- REQ-036（inspect-docs / REQ 再構成運用）
- REQ-001（Design 分離基準違反検出強化）

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: semantic classification（6 観点診断）
- **決定的処理委譲先**: REQ 参照整合は検査 script（artifact-validation・repo-local）へ委譲
- **知識提供**: 第一参照導線・世代境界・観点定義
