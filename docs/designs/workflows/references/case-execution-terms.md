---
title: case 実行責務の 4 用語と result 4 状態
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# case 実行責務の 4 用語と委譲（REQ-006、REQ-011-017、REQ-011-018）

case 実行に関わる責務は 4 用語へ分解され、各委譲種別は対応する用語の所有権に従う。
本節が用語の正規定義と所有者の SSoT である。

| 用語 | 定義 | 正規所有者 | 関連する委譲種別 |
|---|---|---|---|
| orchestration stage | case-auto が管理する command 間進行 | REQ-006 / case-auto | `step_execution`、case-auto からの工程委譲 |
| case-run internal lifecycle | 単一 Issue の準備、実行、提出。Epic・Wave の実行制御は含まない | REQ-006 / case-run | `controlled_case_execution` |
| harness execution mechanism | [harness separation model](../../foundations/harness-separation-model.md)（REQ-011-018） | harness | なし（委譲対象外） |
| external execution boundary | REQ-011 が所有する外部バックエンド接続 | REQ-011（REQ-011-017） | `controlled_case_execution`、`step_execution` 経由で REQ-011 へ委譲 |

### external execution boundary 委譲（REQ-011-017）

`controlled_case_execution`（case-run）と `step_execution`（case-auto）は外部バックエンド接続を自身で所有せず REQ-011 へ委譲し、自身は所有しない。
case-run は adapter skill（`agentdev-workflow-case-run`）経由で external execution boundary への委譲契約を使用し、実行担当サブエージェントの起動と result 受領を外部実行境界として取り扱う。
adapter skill が規定する result 4状態（completed-pr / blocked / failed / delegation-unavailable）、worktree 隔離、PR URL 受領、Findings / Design確定候補の PR 本文引き継ぎは external execution boundary 委譲契約の構成要素である。

## result 4 状態と authority

- result 4 状態（completed-pr / blocked / failed / delegation-unavailable）と result enum の折り畳み契約の正は [lifecycle-state-machine.md](../lifecycle-state-machine.md)「完了経路と result 状態の一般化」節が所有する。本 Design は再掲しない。
- 副作用 4 分類と authority 格子、直列化単位 5 種、冪等経路、直列化違反・競合検出時の意味論、fail-closed 適用範囲の正は [../foundations/runtime-execution-model.md](../../foundations/runtime-execution-model.md) が所有する。委譲に伴う副作用の権威と並行性は同 Design の authority 格子に従う。
