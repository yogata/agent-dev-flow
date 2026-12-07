---
name: agentdev-adversarial-review
description: 要件案・設計案・計画案・実装案の合意形成のための対論型レビューの入口。Orchestrator、Reviewer、Reviewee の3役割で本質的争点を抽出し、未解決争点をユーザー質問化する。
---

# 対論型レビュー（agentdev-adversarial-review）

本スキルは、Orchestrator、Reviewer、Reviewee の3論理的役割で構成される審議を通じて、本質的争点を抽出し合意を形成する助言プロトコルの実行入口である。
審議結果は判断材料であり、ユーザー承認、実装実行、強制的統制判定のいずれにもならない。

- **参照元**: 呼出元コマンド（default-on + skip policy、caller 統合共通契約の default-on 条項・skip policy 条項）、ユーザー明示的選択
- **特性**: 審議プロトコルの振る舞い契約を実行入口として提供する。実装実行、ファイル編集、外部状態変更は本スキルの対象外

## 発動契約

原則適用・skip 可能な助言手段（対論型レビュー）である（caller 統合共通契約の原則適用・非ゲート条項）。
default-on、skip policy、副作用禁止、QG/HITL 非代替、恒久統制ゲート化禁止の各要件は本節末尾の契約表を正とする。
発動契約の詳細は本節を正とする。

## 審議上の3論理的役割

一方に恒常的な正解権限を与えない。
詳細は [review-strategy-detail.md](references/review-strategy-detail.md) を参照。

## 対象領域

要件、設計、規格・仕様、計画、実装を標準対象とする。
完成済み文書に限定せず、ドラフト、構造化提案、検討中の選択肢を含む。

## 動的レビュー戦略

固定された観点集合の全項目実行をレビュー成立条件、完了条件としない。
詳細は [review-strategy-detail.md](references/review-strategy-detail.md) を参照。

## 候補探索（独立探索手段）

レビュー対象候補と evidence の探索は、README 索引、正規成果物の直接読取、`rg` 等の対話文脈に依存しない独立探索手段で行う。agentdev-traceability の coverage、impact、check を一般文書探索、構造診断、依存関係探索の用途に利用しない。探索で得た情報は未検証 evidence として扱い、探索は finding の確定根拠とせず、探索手段の障害だけを理由に審議を停止しない。

詳細は [references/review-strategy.md](references/review-strategy.md)「候補探索（独立探索手段）」を正とする。

## 振る舞いプロトコルと合意候補再検証

審議は strategy → challenge → counter-challenge → convergence → convergence audit の状態遷移で進行する。
合意候補を形成しただけでは完了とせず、Reviewer と Reviewee が合意候補とその成立根拠を再度対論的に検証する（convergence audit）。

初期 challenge は最低2系統の独立した論理 review stream で実施する。
独立 stream、finding lifecycle、semantic stagnation 制御の詳細は [references/adversarial-review-protocol.md](references/adversarial-review-protocol.md) の該当節を正とする。
stream 運用と審議状態の実装詳細は [review-strategy-detail.md](references/review-strategy-detail.md) を参照。

詳細手続きの参照先（本節を分岐の入口とする）:

| 詳細手続き | 参照先 |
|---|---|
| 独立 stream、争点状態遷移、finding lifecycle、呼出元との契約 | [references/adversarial-review-protocol.md](references/adversarial-review-protocol.md) |
| 動的戦略の構成要素、戦略メタ反証、候補探索（独立探索手段）、本質的争点と非本質的批判の判定 | [references/review-strategy.md](references/review-strategy.md) |
| 動的レビュー戦略の構成詳細、3論理的役割の責務詳細が必要な場合 | [references/review-strategy-detail.md](references/review-strategy-detail.md) |
| 対称的相互反証、finding と正規結果の形式 | [references/adversarial-review-protocol.md](references/adversarial-review-protocol.md) |
| 合意候補管理と convergence audit、完了条件、出力契約 | [references/consensus-and-output.md](references/consensus-and-output.md) |
| 自律審議とユーザー質問、サブエージェント利用と重複統合、semantic stagnation 制御 | [references/deliberation-operations.md](references/deliberation-operations.md) |
| caller integration 共通実行手続（発動条件判定と review 呼出、結果反映、unresolved 争点の残存、従来フロー、副作用境界と委譲契約、参照契約） | [references/caller-integration-procedure.md](references/caller-integration-procedure.md) |

## 副作用境界と責務分界

本スキルはファイル保存、commit、push、merge、Issue・PR の作成・更新・コメント、レビュー結果の自動適用、ユーザー承認代行を行わない。
レビュー結果保存用の新しい正規成果物種別を導入しない。
QG-1〜QG-4 を代替せず、通常のコードレビュー、テスト、機械的検査を代替せず、inspect-docs/inspect-skills の診断を代替しない。
すべての要件作成工程、計画作成工程への強制適用を行わない。
詳細は本節を正とする。

## caller integration 共通契約

本スキルは caller 統合要件が定める7コマンド（req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run）および case-auto（停止伝播のみ、caller 統合要件の case-auto 停止伝播条項）からの caller integration に対し、本 Skill が正規所有する caller integration 共通契約（本節）に従う。
caller integration 共通契約の正規所有者は本 Skill であり、本節が契約本文を所有する（caller 統合共通契約の正規所有条項。呼出元は本節を参照し、重複定義しない）。

呼出元と本スキルの主な契約（本節を正とする）:

| 契約 | 要件 | 概要 |
|---|---|---|
| 原則適用・skip 可能 | caller 統合共通契約・原則適用条項（必須工程・QG・承認ゲート・統制ゲート非導入、QG/HITL 非代替） | 必須工程、QG、承認ゲート、統制ゲートとして導入せず、QG-1〜QG-4、既存 HITL を代替しない |
| default-on | caller 統合共通契約・default-on 条項 | caller 統合要件の対象 command では原則実行し、ユーザー明示指定を通常発動の必須条件としない。QG/HITL 代替、新規恒久統制ゲート化禁止は維持 |
| skip policy | caller 統合共通契約・skip policy 条項 | skip 条件は当該経路の正規所有者が明示的かつ判定可能に定義。skip 判断のみの新規 HITL/承認点追加禁止。skip 対象でもユーザー明示要求時は実行 |
| 副作用禁止 | caller 統合共通契約・副作用禁止条項（git/Issue/PR 操作禁止・結果 artifact 非生成） | ファイル、Issue、PR、git 操作を行わず、レビュー結果用の新規正規 artifact を生成しない |
| accepted finding 反映 | caller 統合共通契約・accepted finding 呼出元反映条項 | accepted finding の対象候補への反映は呼出元の責務 |
| 再 review 条件 | caller 統合共通契約・再 review 条件条項 | 対象の意味内容変更時のみ再発動可能、同一 finding の再起票禁止 |
| 再 review 停止条件 | caller 統合共通契約・再 review 停止条件条項 | 新 finding なし、全 finding 処理済み、HITL/blocker 移行、意味内容変化なしの4点 |
| unresolved 時の扱い | caller 統合共通契約・unresolved 時不可逆処理禁止条項 | unresolved 残時は不可逆処理へ進まず、adversarial-review 自体を恒久統制ゲート化しない |
| 呼出失敗時の扱い | caller 統合共通契約・呼出失敗時報告条項 | silent skip 禁止、利用不能報告後に従来フローと既存 QG/HITL を維持 |

user-decision-required の位置づけ（case-run result enum の第5状態ではなく case-auto の停止理由分類）は lifecycle-state-machine Design「adversarial-review 由来の停止信号」節、review 経路での parent_decision_required / decision_context 適用は delegation-contracts Designadversarial-review-delegation.md「adversarial-review との委譲契約接続」節をそれぞれ正とする（caller 統合共通契約・user-decision-required 位置づけ条項）。

## 非対象

本スキルは以下を扱わない:

| 非対象 | 責務主体 |
|--------|----------|
| QG-1〜QG-4 品質ゲート | 各工程のコマンド、`agentdev-quality-gates` |
| 通常のコードレビュー、テスト、機械的検査 | 実装担当、CI |
| inspect-docs/inspect-skills 診断 | `agentdev-workflow-inspect-docs` |
| 実装実行、ファイル編集、commit、push、merge、Issue・PR更新 | case-run、各コマンド |
| ユーザー承認の代行 | ユーザー |

## See Also

- **agentdev-workflow-req-define**: アーキテクチャ助言の整理（req-define 事前確認）
- **agentdev-quality-gates**: QG-1〜QG-4 品質ゲート基準
- **agentdev-workflow-inspect-docs**: 証拠付き finding の診断
- **agentdev-authoring**: 配布成果物のオーサリング基準
- **Design `docs/designs/<skills/agentdev-adversarial-review>.md`**: 振る舞い契約の正典
- **references/adversarial-review-protocol.md**: 審議プロトコルの詳細手続き（分岐表の入口）
- **references/review-strategy.md**: レビュー戦略と争点判定の詳細
- **references/consensus-and-output.md**: 合意候補管理と出力契約の詳細
- **references/deliberation-operations.md**: 審議運用と停滞制御の詳細
