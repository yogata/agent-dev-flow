---
title: `agentdev-workflow-lifecycle` Design
status: accepted
created: 2026-06-21
updated: "2026-11-18"
---
<!-- ADF-COVERS(implementation): REQ-001-052, REQ-001-053, REQ-001-054, REQ-005-005, REQ-005-006, REQ-005-007, REQ-005-008, REQ-005-010, REQ-005-011, REQ-005-012, REQ-005-013, REQ-005-014, REQ-005-015, REQ-005-016, REQ-005-017, REQ-005-018, REQ-005-019, REQ-005-020, REQ-005-021, REQ-005-022, REQ-005-023, REQ-011-016 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(implementation): REQ-128-002 -->

# `agentdev-workflow-lifecycle` Design

## 目的

AgentDevFlow のフェーズ定義、SSoT 遷移、work_type 判定基準、スケール判定、コマンド関連を提供する宣言的知識ベース。

## 適用対象

- ライフサイクル判定、ワークフローフェーズ判定
- work_type と scale の語彙・意味（正は [標準ライフサイクル Design](../workflows/standard-lifecycle.md)。判定手順は本 Skill が所有）
- 前工程からの引き継ぎ判定、停止条件
- SSoT 遷移に関する共通判断

## 提供する判断、操作

- 工程対応（マクロ: `req-define` による要求合意と `case-auto` による標準実行。マイクロ: `case-auto` が駆動する内部 lifecycle 段階。Definition 構成ごとの段階の対応は SKILL 本体の「経路一覧」を参照し、各段階内の STEP は各 Workflow Skill が所有する）
- work_type 分類（4値）
- スケール判定（全 work_type を対象に、SKILL 本体の「スケール判定基準」に従い要件の複雑さと実装スコープシグナルで判定する）
- 実装スコープシグナル確認（ドラフト内実装詳細セクション検出時の scale: large 昇格判定、REQ-004-018）
- 前工程からの引き継ぎ判定、停止条件（`agentdev_handoff: true` 検出時）
- SSoT 遷移
- ラベル体系
- コミットメッセージ規約（コミットを発行する workflow の反復規則。本 Design「コミットメッセージ規約」参照）

## 参照する references

- `references/upstream-handoff.md`（上位への引き継ぎ判定）
- `references/structured-stage-handoff.md`（工程間構造化文脈引き継ぎ）
- `references/reference-resolution.md`（source / projection の参照先解決）

## 現在の動作

- 宣言的定義のみを提供
- 手順、手続きは含まない
- エージェントが自律的に判断できることをユーザーに確認しない

## 対象外

- Issue 本文生成、Issue 作成、Epic/child Issue 生成（`agentdev-issue-management`、case-open 責務）
- Intake パイプライン（`agentdev-workflow-intake-promote` 担当）
- inspect-docs 診断（`agentdev-workflow-inspect-docs` 担当）
- backlog-review 統合手順（`agentdev-workflow-backlog-auto` 担当）
- command 固有 Step 番号、command 固有実行順序

## 検証観点

- work_type 分類が正しいか（4値のいずれか）
- スケール判定が正しいか（全 work_type、SKILL 本体の standard / large 判定基準）
- 前工程からの引き継ぎ判定が正しいか
- フェーズ定義に従っているか

## コミットメッセージ規約

コミットを発行する workflow が共通して従うコミットメッセージ規約の適用境界を本節が示す。規約は、コミットメッセージの記述言語、Issue の参照とクローズの使い分け、コマンド名と Issue 番号の近接による意図しない GitHub の auto-close の回避を扱う。
規約の本文は agentdev-workflow-lifecycle の SKILL 本体の「コミットメッセージ規約」節が単一原本であり、本 Design、各 Workflow Skill、command は本文を複製せず名レベルで参照する。Conventional Commits の書式など世の中の標準仕様は、この Design と配布物に再記述しない。

- コミットを発行する Workflow Skill と command は、コミットメッセージを組み立てる Step で SKILL 本体の「コミットメッセージ規約」節への名レベル参照を保持する

## See Also

- [workflow-routing.md](./agentdev-workflow-lifecycle/references/workflow-routing.md)
- [workflow-orchestration.md](../commands/case-run/references/workflow-orchestration.md)
- [../workflows/lifecycle-state-machine.md](../workflows/lifecycle-state-machine.md)
- REQ-001（Decision ライフサイクル、文書体系基盤）
- REQ-005（workflow-lifecycle 宣言的純化）

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: semantic classification（work_type・Scale 判定）
- **決定的処理委譲先**: なし
- **知識提供**: SSoT 遷移・コマンド対応・引き継ぎ停止判定
