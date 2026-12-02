---
title: サブエージェント委譲契約
status: accepted
created: 2026-09-20
updated: "2026-12-02"
---
<!-- ADF-COVERS(implementation): REQ-002-033, REQ-002-034 -->
<!-- ADF-COVERS(implementation): REQ-003-001, REQ-003-002, REQ-003-003, REQ-003-004, REQ-003-006, REQ-003-011, REQ-003-012, REQ-003-014, REQ-003-020 -->
<!-- ADF-COVERS(implementation): REQ-011-011, REQ-011-012, REQ-011-017 -->
<!-- ADF-COVERS(implementation): REQ-017-020 -->
<!-- ADF-COVERS(implementation): REQ-048-007, REQ-048-014 -->
<!-- ADF-COVERS(design): REQ-003-030, REQ-003-031 -->
<!-- ADF-COVERS(design): REQ-125-001, REQ-125-003, REQ-125-008, REQ-125-009, REQ-125-010 -->

# サブエージェント委譲契約

## 位置づけ

本 Design は ADF v4 の委譲契約の原本である。v4 ライフサイクル状態機械（[lifecycle-state-machine.md](lifecycle-state-machine.md)）と v4 Runtime 実行モデル（[../foundations/runtime-execution-model.md](../foundations/runtime-execution-model.md)）の下位契約として、委譲時の最小契約と制約を所有する。result 4 状態の正は lifecycle-state-machine へ、authority・副作用・冪等・並行性の正は runtime-execution-model へ、それぞれ参照により接続し二重管理しない。

初期適用対象、manager-orchestrator と軽量委譲の分離表、case-auto 並列委譲モデル拡張、責務分界表に相当する契約は各工程 Design と REQ-034 が所有し、本 Design は搬送しない。

本 Design は v2:ADR-0112 で定義されたサブエージェント委譲の一般概念に基づく共通契約を定義する。個別 command / skill の委譲利用は各 Design を参照のこと。

## 目的

manager-orchestrator 以外のコマンドパターンから保存、更新を親に残す検査、分類委譲を行う際の最小契約と制約を定める。
`lightweight-delegation`（軽量委譲）は主要パターンではなく、主要な実装分類に重ねる委譲の扱いである。

## 参照分離（references/）

委譲契約の詳細節は単一トピック単位で次の references/ サブファイルへ構造分割した（REQ-125-011）。移動は verbatim であり、節タイトルと契約文言は変更していない。

- [委譲時最小契約](references/minimal-delegation-contract.md)（output_contract・structured_context の SSoT 抽出制約・検証用一時資材の作成・報告義務を含む）
- [親セッション向け委譲結果サマリ](references/result-summary-and-fallback.md)（環境制約時の親オーケストレータ直接書込みフォールバックを含む）
- [委譲種別と委譲制約](references/delegation-types-and-constraints.md)（delegation_type 8 種・委譲制約（9）を含む）
- [case 実行責務の 4 用語と result 4 状態](references/case-execution-terms.md)
- [adversarial-review との委譲契約接続](references/adversarial-review-delegation.md)
- [構造化文脈引き継ぎと実現状態突合](references/structured-context-handoff.md)
- [実行主体分類と MUST NOT DO 判定](references/execution-subject-classification.md)（実行主体分類表・有限実行と委譲契約の接続・case-open push タイミングを含む）

## See Also

- [lifecycle-state-machine.md](lifecycle-state-machine.md)（result 4 状態・resume point の正）
- [../foundations/runtime-execution-model.md](../foundations/runtime-execution-model.md)（authority 格子・直列化単位・冪等経路の正）
- [../foundations/harness-separation-model.md](../foundations/harness-separation-model.md)（harness execution mechanism の ADF 規範所有対象外）
- [../commands/case-run.md](../commands/case-run.md)（単一 Issue の実行委譲と result の処理）
- v2:ADR-0112（サブエージェント委譲の一般概念）
- v2:ADR-0127（case-auto の工程委譲）
- v2:ADR-0128（case-run 外部実行委譲）
- `agentdev-case-run-execution-adapter` skill（case-run 外部実行 adapter）
- `agentdev-command-authoring` skill（委譲定義記述標準）
