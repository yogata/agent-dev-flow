---
title: ADF ライフサイクル状態機械（二層状態モデル・階層合成・内部 lifecycle 対応）
status: accepted
created: 2026-09-19
updated: 2026-12-28
---
<!-- ADF-COVERS(implementation): REQ-008-003, REQ-008-008, REQ-008-036, REQ-008-037 -->
<!-- ADF-COVERS(implementation): REQ-005-001, REQ-005-025, REQ-005-026, REQ-005-027, REQ-005-028, REQ-035-004, REQ-035-005 -->
<!-- ADF-COVERS(design): REQ-006-112 -->

# ADF ライフサイクル状態機械（二層状態モデル・階層合成・内部 lifecycle 対応）

位置づけ: 本 Design は現行ライフサイクル状態機械の定義である。

## 二層状態モデル

v4 ライフサイクル状態は、durable state enum（永続状態）と runtime 実行状態（case 実行内の一時状態、Runtime lifetime）の 2 層で構成する。

- durable state enum: Case/子Issue 状態、Definition lifecycle、Design status、Decision status、RU/採用済み成果物/draft lifecycle 等の永続状態。遷移は成立条件 (predicate) と遷移後状態の権威記録先を持つ
- runtime 実行状態: case 実行内の一時状態（ready/running 等）。永続状態に書き込まず、実行終了時に消滅する。子Issue の ready/running は永続状態に書き込まない
- 2 層の写像: runtime 実行状態は durable state enum の遷移中の位置として解釈され、独立した状態空間を持たない

Case 実行は、処理単位ごとの状態機械と射影の組合せとして記述する（DEC-038、REQ-005-026）。

## 階層合成（子 = 実状態、上位 = 導出投影）

- 子 Issue 状態（pending / completed / blocked / failed の4値）を実状態とし、Epic 本文の実行構成が所有する（delegation-unavailable は result 契約の分類であり永続状態に含めない。実行未試行として pending へ戻す）
- Wave 状態は保存せず、Wave 内子Issue 状態から導出する
- Root Case の正規状態は open、ready、running、blocked、review、closed、cancelled の7値とし（REQ-006-112。closed=完了、cancelled=中止は終端状態）、進行状況には正規状態と開始・終了日時のみを記録する。子状態群の組による合成状態を Root 状態として保存せず、子状態は Epic 実行構成のみが保持する（物理表現の写像は backend 別の物理写像表で確定する）
- 実行継続中の判定、完了と中止の確定は各 lifecycle 段階の契約（case-open / case-ready / case-run / case-close Design）に従い、本節は値域と所有を定義する

## 状態と遷移の定義体系

各 durable 状態遷移は次の要素で定義する。

- 遷移 predicate は deterministic gate（機械検証可能。本 Design が所有）と semantic gate（Skill の意味判断。Quality/Verification/Evidence/Gate モデル（quality-gate-model Design）が所有）に分離する。deterministic gate は決定的処理として、semantic gate は閉じた意味評価または開いた推論として実行される（判断方法3分類の正典: DEC-048、foundations/responsibility-boundaries Design「判断方法3分類の判別基準」節）。gate の実行方式分類（deterministic/semantic）を判断方法の分類として使用しない
- deterministic gate predicate を Gate モデルの唯一の接続点として宣言する（Quality 段階での Gate 再導出はこの接続点に接続する）
- 遷移後状態の権威記録先を 1 つ定め、他の記録は投影とする（DEC-038 の 1 権威原則）
- 遷移の合法性（禁止遷移を含む）は backend 抽象の論理規則として定義し、物理表現（GitHub の Issue 本文・ラベル・close reason、ローカル版の Issue ファイル）への写像は backend 別の物理写像表で与える

## 完了経路と result 状態の一般化

完了状態は完了経路 (route) attribute（pr: PR 作成による完了、verify: verify-only closure による完了）を持ち、case-run result 4 状態（completed-pr/blocked/failed/delegation-unavailable）を一般化形で被覆する。

## 異常・例外状態と回復経路

- 設計PRの isDraft 異常: 正規 lifecycle 外の例外状態として扱い、検出時に blocked へ遷移する
- delegation-unavailable の後方遷移: 実行未試行として子Issue を pending へ戻す後方遷移とする。試行の有無は runtime 制御ループ側の属性で区別する
- blocked の resume: resume は Root Case 指定の入口関数とし、工程別の resume_command 属性を持たない。経路解決は Root Case の正規状態、Epic 実行構成、既存成果物（設計PR、設計修正PR、実装PR）、実行の生存状況の照合で行う。blocked から closed への直接遷移は禁止する
- user-decision-required: case-run result enum の状態ではなく、既存結果に付随する停止理由分類として維持する（REQ-014-012 準拠）
- 再試行カウンタ（コンフリクト解消 Level 2/3 の試行回数）と外部状態ポーリング（mergeable UNKNOWN 等）は状態機械の遷移 predicate ではなく runtime 制御ループとして区別し、ADF v4 Runtime 実行モデル Design 側に位置づける

## 公開 command と内部状態遷移の対応

| command | 内部状態遷移 |
|---|---|
| case-open | Case established/defining（Root Case 確立、Definition Package 生成、設計PR作成） |
| case-ready | defining -> ready（初回入口。Definition 受入・merge、execution contract 確定、ready 遷移、draft 削除）。case-revise からの再入では ready 遷移を行わず、Root Case の正規状態を維持する |
| case-run | ready -> running（実行委譲、result 受領） |
| case-close | running -> closing -> closed（QG-4、PR マージ、チェックボックス確定、クローズ） |
| case-revise | 定義変更ループの再入口（設計修正PR -> case-ready 相当への復帰）。再入時に Root Case の正規状態を ready へ戻さない（running を維持する。blocked から再入した場合は running へ遷移する）。再入口の判別は Root 状態ではなく canonical Definition の差分で行う |

公開 UX の中心経路は `req-define → case-auto` と `backlog-auto → req-define → case-auto` である（DEC-055）。

## 部分ライフサイクルの位置づけ

次の状態を全体像の部分ビューとして位置づける。

- 設計PR lifecycle（通常 PR、isDraft 確認、merge、設計修正PR）
- Design status（draft/accepted、frontmatter 欠落時の暗黙 accepted 扱い）
- Decision status（proposed/accepted/superseded/deprecated）
- RU/採用済み成果物/draft lifecycle（draft -> Definition Package -> 削除/保持）
- 子Issue 実行状態（永続系 4 状態）と case-run result 4 状態、verify-only closure

統合対象外の関連状態空間として、追跡Issue 6 状態（created/in-discussion/on-hold/ready/resolved/closed）を挙げる。追跡Issue lifecycle は Case 実行ライフサイクルの外の独立状態空間であり、本機械の部分ビューに含めない。
RU/draft の配置と権威の詳細は durable-state-and-recovery Design を参照する。

## 関連状態契約

本 Design はライフサイクル状態機械の一般化契約を所有する。
## enum 整合の機械検査可能性

状態 enum とその記録表現（Epic 本文ステータス表、Issue 本文状態記載、テンプレート）の間に不整合が生じないよう、enum 値の定義表を正とし、記録側表現は enum 値の写像とする。

## 状態契約の関連規則

共通実行契約、runtime 実行状態の非永続化と正規状態からの再構成、報告における実行状態・停止理由・再開可否・処理固有結果の区別を定める（REQ-005-025/026/027/028）。対応関係の記録は Git 履歴で担保する（REQ-103-020）。
