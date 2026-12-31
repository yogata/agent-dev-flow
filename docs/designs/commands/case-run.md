---
title: case-run Design
status: accepted
created: 2026-06-21
updated: "2027-01-01"
---

<!-- ADF-COVERS(implementation): REQ-021-015, REQ-021-016, REQ-021-017, REQ-021-019, REQ-021-020, REQ-021-022, REQ-035-002 -->
<!-- ADF-COVERS(design): REQ-021-015, REQ-021-016, REQ-031-006, REQ-031-015, REQ-031-016, REQ-031-027, REQ-031-033, REQ-031-034, REQ-031-035, REQ-035-012, REQ-035-021, REQ-021-034 -->
<!-- ADF-COVERS(design): REQ-031-036（委譲指示規律の docs 配下パス抽象化参照設計） -->
<!-- ADF-COVERS(design): REQ-031-037（Definition 変更を伴わない範囲外修正の承認経路） -->
<!-- ADF-COVERS(design): REQ-108-017, REQ-108-018, REQ-108-019, REQ-108-020 -->
<!-- ADF-COVERS(design): REQ-031-001, REQ-031-002, REQ-031-003, REQ-031-004, REQ-031-005, REQ-031-007, REQ-031-008, REQ-031-009, REQ-031-010, REQ-031-011, REQ-031-013, REQ-031-014, REQ-031-017, REQ-031-018, REQ-031-019, REQ-031-020, REQ-031-021, REQ-031-022, REQ-031-023, REQ-031-024, REQ-031-025, REQ-031-026, REQ-031-028, REQ-031-029, REQ-031-030 -->
<!-- ADF-COVERS(implementation): REQ-015-010, REQ-015-011 -->
<!-- ADF-COVERS(implementation): REQ-017-007, REQ-017-008, REQ-017-010, REQ-017-011, REQ-017-013, REQ-017-016 -->
<!-- ADF-COVERS(implementation): REQ-031-001, REQ-031-002, REQ-031-003, REQ-031-004, REQ-031-005, REQ-031-006, REQ-031-007, REQ-031-008, REQ-031-009, REQ-031-010, REQ-031-011, REQ-031-012, REQ-031-013, REQ-031-014, REQ-031-015, REQ-031-016, REQ-031-017, REQ-031-018, REQ-031-019, REQ-031-020, REQ-031-021, REQ-031-022, REQ-031-023, REQ-031-024 -->
<!-- ADF-COVERS(implementation): REQ-007-001, REQ-007-002, REQ-007-003, REQ-007-004, REQ-007-005, REQ-031-001, REQ-031-002, REQ-031-003, REQ-031-004, REQ-031-005, REQ-031-006, REQ-031-009, REQ-031-010, REQ-031-011, REQ-031-012, REQ-031-015, REQ-031-016, REQ-031-017, REQ-031-018, REQ-031-019, REQ-031-020, REQ-031-021, REQ-031-022, REQ-031-023, REQ-031-024, REQ-035-011 -->
<!-- ADF-COVERS(design): REQ-017-022 -->
<!-- ADF-COVERS(implementation): REQ-104-009, REQ-104-010, REQ-104-011, REQ-104-012（採用規約の解決の実行経路接続節） -->
<!-- ADF-COVERS(implementation): REQ-124-005（workflow・command 系 Design の現行構成への現行化。controlled_case_execution の単一 Issue 実行委譲への再定義を含む） -->
<!-- ADF-COVERS(implementation): REQ-128-001, REQ-128-002, REQ-128-003 -->
<!-- ADF-COVERS(implementation): REQ-127-001 -->
<!-- ADF-COVERS(design): REQ-125-001 -->

# case-run Design

本 Design は骨格（公開契約と制御フロー）と references/ 詳細仕様の2層構成である。gate 意味論・検査手順・検証記録・委譲モデルの詳細は references/case-run/ 配下へ分離している。通常経路で全 reference を無条件読込せず、必要な条件に応じて遅延読み込みする。

本 Design が定義する case-run は公開 command ではなく内部 lifecycle 段階である。公開 UX は要求入口（req-define、backlog-auto）と標準実行コマンド case-auto へ収斂しており、本段階は case-auto の orchestration から駆動される。case-auto によるインライン実行の内部段階である点を含む。本 Design は内部 lifecycle 段階の契約を定める正規文書である。
## 目的

与えられた単一 Issue を実行担当サブエージェントへ委譲し、result を処理する。case-run は常に単一 Issue を処理し、Epic や Wave を処理対象とする実行契約は case-auto の orchestration が単一所有する（REQ-031-006、REQ-031-015、DEC-075）。
worktree前提、委譲、結果処理を責務とする。
3フェーズ構成でべき等性、再開ポイントを提供する。
case-run 本体は orchestration に専念し、実装実行そのものは行わない（REQ-011、v2:ADR-0128）。
execution contract に投影された実現面の変更方針（realization_actions 由来。REQ-017）は既確定契約として消費し、実現責務・変更意図・検証方針を再決定せず、その範囲内の内部実装方針（関数配置、命名、データ構造、実装順序、具体的 diff）だけを決定する。実現責務の変更が必要と判断した場合は既存の blocked 境界に従う。
## 委譲契約

case-run から実行担当サブエージェントへの委譲契約を以下に正規化する。

- **委譲先**: case-run は実行担当サブエージェントへ実装作業を委譲する。起動方法のノートは AGENTS.md および references/<harness>.md に配置する（REQ-011-018）。agent 起動の timeout・再試行等の harness 固有の実行制御パラメータの数値は配布スキルの本文に置かない。
- **adapter skill**: AgentDevFlow 側の case-run 実行 adapter skill（`agentdev-workflow-case-run`）を指定する。adapter skill は委譲契約、result 契約、worktree 隔離等の case-run 固有知識を提供する。adapter skill 経由で委譲を起動する。
- **委譲 prompt**: 実行 command を prompt 内に含めて委譲する。実行担当サブエージェントは prompt 内で指定された command を起動する。command の具体名は AGENTS.md および references/<harness>.md 参照。
- **実行主体分類**: 委譲 prompt 内で実行される command は skill ではなく command である。`load_skills` には command 名を指定せず、adapter skill 名を指定する。
- **完了条件の検証項目の test-fix ループ（REQ-031-008）**: 完了条件に検証項目（3要素構造: 条件 / 検証方法 / 合格条件）が含まれる場合、委譲契約は各項目の検証、不合格時の処置（on_failure の記載がない項目は実装修正して再検証を既定とし、記載がある項目は記載に従う。実装修正して再検証、または Findings 記録）、全項目処理までの反復を実行担当サブエージェントに要求する。詳細な責務は adapter skill（`agentdev-workflow-case-run`）が定義する。

## 承認・HITL 境界

- case-run 本体は、Issue に確定済みの execution contract を再判断する承認点を持たない（確定済みの契約を消費する）。範囲外修正承認経路は確定済みの契約を再判断する承認点ではなく、停止（hold 記録）→ 利用者の Case Issue コメントによる承認 → 再開の形でとる操作承認であり、自走中に承認点を追加しない。承認者・承認日時は承認コメントから観測する。
- result が blocked / failed の場合はユーザー判断待ちとして扱い、blocker 詳細は Issue コメントへ SSoT として記録する（Issue 本文更新は case-ready / case-revise の責務、REQ-031-010 準拠。case-run 単独では Issue 本文を書き換えない）。
- 提出フェーズで未コミット変更を検出した場合は報告してユーザーの指示に従う（自動的な破棄、コミットを行わない）。

### 範囲外修正承認経路
blocked のうち、完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外（親 Epic の対象範囲の外を含む）に及ぶが、Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わない場合は、範囲外修正承認経路をとる。停止の記録（hold）を投稿して自走を停止し、利用者が Case の Issue に承認のコメントを投稿することで承認を得る。再開後、修正の着手前に承認の根拠（承認コメントの参照、対象とする修正、上記の変更を伴わない根拠）を判断変更の記録として Case の Issue コメントへ残す（撤回対象は当該修正を含まない「主な変更対象」の旧宣言）。停止時点で PR がある場合は同じ PR で、ない場合は修正を含めて PR を作成する。修正後は PR の base を再確認し、当該 Issue の検証を再実行する。承認が得られない場合と上記の変更を伴う場合は blocked を維持し、Root Case 指定による正規再開経路に従う

## 入力

- Issue番号またはURL（要件doc埋め込み済み）（単一 Issue 実行モード。case-run が受理するのは常に単一 Issue 入力であり、Epic Issue 入力経由の Wave 実行制御は case-auto の orchestration stage 3 へ移転済み（REQ-031-015、DEC-075）。Epic Issue 入力の扱いは現行実装に沿って case-auto 経由の正規呼出へ限定し、case-run 自身の Wave 構成読み取り・fan-out を行わない）
- ブランチ名（自動生成または指定）

## 委譲結果サマリの受領

実行担当の最終本文は [委譲結果サマリ](../workflows/references/result-summary-and-fallback.md#親セッション向け委譲結果サマリ) として受領する。実行状態の判定・前置/最終ゲートは従来どおり正規結果と必須証拠に基づき、詳細確認では該当する参照先だけを読む。

## 出力

- 成功: 実装済みブランチ + GitHub PR（実行担当サブエージェントが作成）。**case-run の成功成果は PR 作成である**
- blocked / failed / delegation-unavailable: blocker 詳細は Issue コメントに SSoT として記録される（実行担当サブエージェント責務）

## 副作用

- worktree 作成: `.worktrees/{N}-{type}/`（`agentdev-git-worktree`）
- git fetch: Epic Wave 実行時、PR merge 後再開時に worktree 作成前に `git fetch origin` を実行し origin/main 鮮度確認（REQ-031-002）
- GitHub API: PR 作成は実行担当サブエージェントが実施。case-run 本体は Issue コメント読取のみ
- intake / learning capture: PR 本文記録のみ（直接 inbox 変更禁止）

## 現在の動作

処理段階（外部から意味のある順序）。
各段階の詳細手順は Workflow Skill（`agentdev-workflow-case-run`）が正規情報源である。
Workflow Skill は常に単一 Issue 実行（single workflow）として動作する。Wave 実行制御は case-auto の orchestration stage 3 が単一所有する（REQ-031-015、DEC-075）。

### フェーズ判定（再開ポイント検出、実行モード分岐）

`agentdev-workflow-case-run` に従い再開フェーズを判定。実行モード分岐:
- 単一 Issue 実行モード: case-run は常に単一 Issue を処理し、当該1 Issue を実行担当サブエージェントに委譲する。Epic Issue 入力経由での Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動は行わない（REQ-031-015）。Epic 再指定時の次 Wave 処理も引き受けない（Epic 全体の進行管理は case-auto が所有。REQ-031-016）

前工程からの引き継ぎ停止判定: `agentdev_handoff: true` 含まれる場合は実装開始せず停止

### 準備フェーズ

べき等性: worktreeとブランチが既に存在する場合、worktree作成をスキップして実装フェーズへ移行

- Issue本文から要件docと受け入れ基準を抽出 → `agentdev-workflow-req-define` チェックボックス品質基準で検証
- 関連Decision特定、実装がDecision決定事項に矛盾しないことを確認
- work_type 判定（`agentdev-workflow-lifecycle`）
- Worktree作成、ブランチ準備（`agentdev-git-worktree`）（`origin/main` ベース明示指定、べき等チェック）
  - worktree precondition gate（worktree+ブランチ作成済みを検証（`git worktree list` + `git rev-parse --show-toplevel`））。未作成時、メインリポジトリにいる場合は実行担当サブエージェント起動禁止

### 実装フェーズ

- 実行担当サブエージェント起動（adapter protocol: `agentdev-workflow-case-run`）（v2:ADR-0128, REQ-034-015/017）。委譲契約の詳細は前述「委譲契約」セクション参照。起動手段は AGENTS.md および references/<harness>.md 参照（REQ-011-018）
 - 委譲プロンプト: 実行 command を prompt 内で指定（command の具体名は AGENTS.md 参照）
 - 実行担当サブエージェント責務: 委譲 prompt 内で指定された command による目標分解、observable evidence 要求、品質ゲート（code review + QA review + gate review）、test strategy 項目の test-fix ループ（各項目ごとの検証、不合格時処置（fix-and-reverify / record-in-findings）、全項目処理までの反復、REQ-031-008）
 - 委譲起動失敗・異常終了・応答途絶時の扱い: 即 `failed` と確定せず、durable state（worktree の git 状態、PR の存在、Issue コメント）による状態分類に従う（REQ-031-030）。PR、worktree、Issue コメント、Issue 状態のいずれかを観測できない対象と稼働中または稼働状態不明の対象は観測不能・帰属不明として再起動せず、正規完了条件と最終 HEAD に対応する独立照合済みの子完了は維持する。Issue が closed の対象は成功とせず、成果・受入・記録・後片付けを個別に照合する。commit や未コミット変更の帰属が確認できない対象は観測不能・帰属不明として再委譲も回復代行もしない。成果物が実在し確定記録（blocked、failed、delegation-unavailable）もある対象は矛盾として観測不能・帰属不明とし、照合の結果を確認するまで実行枠を保持する。成果物が実在する対象は再実行せずに成果物の照合と回収を行い（REQ-034-053）、確定記録（blocked、failed、delegation-unavailable）のある対象は後続不能確定として修復と再開条件の確認まで再委譲も回復代行もしない。実変更残存は case-auto 親ループの状態別回復（REQ-034-029、REQ-034-051、REQ-034-052）へ渡し、実行未試行は background で再委譲する。当該実行で再委譲の起動が成立しなかった対象は、委譲起動不能時の扱いの再試行計上契約に基づき `delegation-unavailable` として再開可能な停止報告へ確定する（REQ-031-030、REQ-034-028）
 - 委譲起動手段が制限された harness での起動不能時経路（REQ-031-033）: 実行担当の接合を起動できない場合、直ちに delegation-unavailable と判断せず、能力検出→接合形態の決定（委譲実行者によるプロセス内直接実装と、result 4状態・3点ゲート・PR 本文 SSoT の契約 self-apply）→記録の経路に従う。本経路は起動前の事前判定であり、上記の起動後の事後処理規定と排他的でなく接続する。接合形態決定の実行詳細は adapter skill reference（harness-delegation.md）が所有し、配布 SKILL（`agentdev-workflow-case-run` SKILL.md）の委譲契約自体は変更しない（REQ-031-007、起動手段は harness 責務）
 - case-run が直接行わない（実行担当サブエージェント責務）: work plan生成、実装実行、TDD、乖離検出（QG-3）、specs更新、関連ドキュメント整合性確認、ローカル検証、PR本文作成、PR作成、デプロイ検証
 - PR URL 受領: 実行担当サブエージェントが直接 PR 作成し PR URL を委譲 result として返却
 - Findings / Capture 候補: 実行担当サブエージェントが PR 本文の `## Findings / Capture候補` に記録
 - Design確定候補: 実行担当サブエージェントが PR 本文の `## Design確定候補` セクションに記録（v2:ADR-0123 Decision #4, REQ-001-015）
- 実行担当サブエージェント result 処理（`agentdev-workflow-case-run` result 契約の4状態のいずれかを処理）
 - completed-pr: 実装完了、PR作成済み。完了経路 `pr` を伴う。commit hash・PR URL を受け取り、PR が durable state に実在することを読み取り専用の確認で確かめてから提出フェーズへ進む。PR の実在を確認できない場合は completed-pr として受理しない（REQ-031-029、REQ-031-030）
  - completed-pr（完了経路 `verify`）: verify-only closure。PR を作成せず、SSoT コメントを必須項目として受理し、検証証跡を case-close へ引き渡す（REQ-031-028、REQ-031-029）
 - blocked: 回答可能な blocker。詳細本文は Issue コメントに SSoT として記録済み
 - failed: repository context で回答不能な blocker。詳細本文は Issue コメントに構造化して記録済み
 - delegation-unavailable: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す（REQ-035-004）

### case-run gate 意味論（前置 gate と最終 gate）

詳細は references/gate-semantics.md を参照（遅延読み込み）。
### 単一 Issue 実行と Wave orchestration の境界

詳細は references/gate-semantics.md を参照（遅延読み込み）。
### 提出フェーズ

詳細は references/gate-semantics.md を参照（遅延読み込み）。
## 所有関係と委譲

public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、case-auto orchestration による Workflow Skill load 時に本 Design が読み込まれる。入出力契約と確認境界の実行時契約は Workflow Skill が所有する（DEC-076。第4段以降は直接読込）。
- workflow 実装本体は Workflow Skill（`agentdev-workflow-case-run`）が所有し、本 Design は内部手順、STEP 構成、reference 構成を複製しない。
- case-run の Workflow Skill は単一 Issue 実行（single workflow）のみを所有する（REQ-031-015、DEC-075）。Wave 実行制御（Wave 構成の読み取り、fan-out・fan-in、子 Issue 並列起動）は [case-auto orchestration stage 3](case-auto/references/parallel-orchestration.md) が単一所有する。Wave 状態は永続化せず、[lifecycle-state-machine の階層合成](../workflows/lifecycle-state-machine.md) に従い子 Issue の状態から導出する（REQ-035-005）。Epic と scale の区別は [standard-lifecycle](../workflows/standard-lifecycle.md) を参照する。
- Workflow Skill の単独起動防止（soft guard）は case-auto orchestration の委譲制御と Workflow Skill description の DO NOT USE FOR トリガーにより実効する。case-auto が case-run をインライン実行する場合も同一の Workflow Skill を正規情報源として読み込む。
- Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
## QG-3 前置 staleness check 手順

詳細は references/qg3-and-docs-guard.md を参照（遅延読み込み）。
## docs/** 変更時の targeted docs guard（REQ-031-011）

詳細は references/qg3-and-docs-guard.md を参照（遅延読み込み）。
## verification-only PR（実装差分なし、検証のみ）

case-run は実行担当サブエージェントの委譲結果として、実装差分がなく検証のみで受け入れ条件を満たす PR（verification-only PR。PR を作成しない verify-only closure とは別の完了経路である）を作成する場合がある。要件の SSoT は REQ-031-029（completed-pr の PR 実在契約）と REQ-010-076（files_checked 空の検査見逃し扱い）である。

verification-only PR は、PR の変更ファイル一覧が空であり、既存実装または既存文書で受け入れ条件が満たされ、検証結果が PR 本文の verify-only 根拠欄に記録されている場合を指す。該当時も `completed-pr` と PR URL を返す。

PR テンプレートと Issue 本文の構造は workflow-templates の責務である。case-run は verify-only PR 作成時に pr_desc.md の verify-only 根拠欄へ、実装差分を含まない理由、根拠成果物または commit、検証対象、検証結果を記入する。「実装内容」欄は空欄にせず、「実装差分なし」と理由を記録する。根拠には姉妹実装 PR、実装 PR、先行 commit、main 反映済み commit、既存成果物、検証のみで完結する理由を用いる。

変更ファイルが空の PR は通常の squash merge 経路に従い、GitHub は空 commit を生成する。検証完了のためだけに別の carrier commit を作成しない。

case-close の targeted docs guard で `files_checked` が空になる場合、verify-only 根拠欄に上記の4項目が記録されていることを case-close が確認する（[case-close.md](case-close.md)「targeted docs guard」節。REQ-032-023）。case-close は空の検査対象を検出した後、REQ-010-076 に基づく verification-only 判定を行う。case-run は PR 作成までを担い、判定は case-close が単一で所有する。
## トレーサビリティ能力の利用

詳細は references/traceability-usage.md を参照（遅延読み込み）。
## 配布物本体 ADF-COVERS 宣言の除去可否判定（cleanup 判定）

詳細は references/traceability-usage.md を参照（遅延読み込み）。
## 参照する横断 Design

詳細は references/traceability-usage.md を参照（遅延読み込み）。
## execution contract 消費境界

詳細は references/execution-contract-consumption.md を参照（遅延読み込み）。
## 採用規約の解決の実行経路接続（REQ-104）

本節は case-run（単一 Issue 実行）と ADF v5 採用規約機構（REQ-104）の接続を所有する。採用規約の解決の構造（解決手順、移行期デフォルトとの接続、判定規則）の正は v5 採用規約機構 Design「解決手順」「移行期デフォルトとの接続」「未採用参照例を欠落と誤判定しない判定規則」各節であり、本 Design は重複定義しない。

- 解決の参照（REQ-104-009）: case-run と実行担当サブエージェントの実行経路（Issue 受け入れ基準の判定、test strategy 項目の検証、品質ゲート適用）は、プロジェクトの採用済み工程・工程間関係・必須成果物を、採用規約の解決の公開操作契約（`agentdev-adopted-conventions` の resolve/evaluate script CLI）を経て参照し、解決結果を当該作業の判定基準として使う。
- 読取不能と移行期デフォルトの区別（REQ-104-009）: 解決が実行不能な場合（採用宣言の読取不能・schema 不適合、unresolvable）、実装・判定を進めず判断留保として扱い、全要件の不存在や全工程の省略として解釈しない。blocked の判定は本 Design「blocked 遷移と Issue 更新の取扱い」節に従う。採用宣言が存在しない場合の移行期デフォルト接続（transition-default）は、現行の正規成果物から呼出側の実行契約が意味判断を行う状態であり、読取不能の判断留保とは別の状態として扱い、留保をデフォルト接続へ自動降格しない。
- 成立判定の根拠（REQ-104-010）: 完了条件の検証は、解決結果に加えて対象作業の実際の実行とその証拠（正規成果物、操作結果、Git 履歴、検証証拠）とともに行い、解決の成立だけを合格の根拠にしない。
- 詳細工程採用状況に応じた判定（REQ-104-011）: 採用済み各工程は解決の scope（単独工程の実施の部分集合指定）で単独の作業単位として解決する。詳細工程を採用しないプロジェクトでは標準案（参照モデルの詳細工程）を未採用候補として扱い、未採用の参照工程を判定基準へ含めない。
- 欠落の根拠確認（REQ-104-012）: 採用済みで必須の成果物の欠落は検出結果（根拠確認要求）として提示し、作成・採用外明示・省略明示のいずれかに分類する根拠確認の実行経路を利用者が辿れる状態にする。根拠確認を経ない欠落を工程省略として合格させない。

## 作業用 worktree 作成元と PR base（REQ-031-024 の実行詳細）

作業用 worktree の作成元と PR の base は main を参照する（REQ-031-024）。

### 停止からの再開後の PR 作成
停止からの再開後に PR を作成する場合（範囲外修正承認経路での修正後を含む）は、PR 作成の直前に base が main であることと worktree の分岐点を再確認する。main が前進している場合は既存の同期・競合解消の手順に従ってから PR を作成する。
## 対象外

- 壁打ち（構造的実行フェーズ、実装は 実行担当サブエージェント経由）
- 実装で判明した制約の REQ 黙示変更（実行担当サブエージェントが乖離として報告しユーザー承認後に反映）
- worktree 外でのファイル操作（`POL-worktree-isolation`）
- Issue番号省略時の `gh issue list` 等の open issue 一覧取得
- Epic 全体（複数 Wave）の一括実行、Wave 境界（PR マージ）（case-close 責務）
- case-run 本体による work plan生成、実装、乖離検出、specs更新、PR作成（実行担当サブエージェント責務）
- 実行担当サブエージェント result 以外の状態扱い（`agentdev-workflow-case-run` result 契約に従う）
- 完了条件チェックボックスの評価、更新（case-close QG-4 責務、`POL-completion-checkbox-single-writer`）
- blocked / failed SSoT の一時会話コンテキスト、中間ファイル使用（Issue コメント、PR 本文が SSoT）
- 外部実行ハーネス中間成果物の内部構造依存処理、検証（REQ-011-018）
- 外部実行手段中間成果物の永続成果物扱い（REQ-003-004）
- worktree 未作成時、メインリポジトリでの 実行担当サブエージェント起動（worktree precondition gate）
- 実行担当サブエージェントへメインリポジトリパスを渡すこと（worktree root 相対パス指定）
- Epic Wave 実行モードの Wave 処理の引き受け（1 Wave を超える処理、Wave 境界（PR マージ）、Wave 構成の読み取りと fan-out。Wave 実行制御は case-auto stage 3 が単一所有し、Wave 境界（PR マージ）は case-close へ委譲）
- スコープ拡大（「承認・HITL 境界」節の範囲外修正承認経路で利用者が承認した修正は除く）、intake 候補の `.agentdev/backlog/intake/inbox/` 直接変更、learning 候補と intake 候補の混在、`.agentdev/backlog/learning/inbox/` 直接変更、Design確定候補と Findings の混在

## 検証観点

- worktree precondition gate: worktree+ブランチ作成済みを検証（`git worktree list` + `git rev-parse --show-toplevel`）。検証失敗時は 実行担当サブエージェント起動禁止
- 実行担当サブエージェント result 4状態（completed-pr / blocked / failed / delegation-unavailable）の取り扱い正確性
- PR URL 受領の確実性（REQ-031-029 の PR URL 必須と durable state 実在確認に伴い PR URL フォールバック検索不使用）
- Epic Wave 実行モードの Wave 単位処理の不実施（Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動を行わない。REQ-031-015）、再開時の単一 Issue 冪等処理（REQ-031-016）
- 出力制約: PR 本文、commit message は verbatim で返す（成果物本文）

## case-auto 並列委譲モデル（REQ-034-027、REQ-031-015）

詳細は references/parallel-and-observability.md を参照（遅延読み込み）。
## L2 タイムスタンプ計測

詳細は references/parallel-and-observability.md を参照（遅延読み込み）。
## Phase 0 commit スコープ設計運用

詳細は references/parallel-and-observability.md を参照（遅延読み込み）。
## 停止状態

- result が blocked の場合（回答可能な blocker。詳細は Issue コメント SSoT。ユーザー判断待ちとして停止、Root Case 指定による正規再開経路）。
- result が failed の場合（repository context で回答不能な blocker。詳細は Issue コメント SSoT）。
- result が delegation-unavailable の場合（実行未試行のため Issue を `pending` に戻す、REQ-035-004）。
- 前工程からの引き継ぎ停止判定（`agentdev_handoff: true`）検出時（実装開始せず停止する）。
- worktree precondition gate 失敗時（worktree、ブランチ未作成なら実行担当サブエージェントを起動しない）。
- 完了条件の不足、曖昧さ、矛盾、実現不能の検出時（自律補完せず blocked とする。execution contract 消費境界参照）。

## 検証義務と検証手段の分離と検証基準の実装由来生成禁止（REQ-017-022、RU-20261004-08）

実行担当サブエージェント委譲と証拠生成では、受け入れ義務の実行時投影を保持する。

- 委譲 prompt は、完了条件ごとの検証義務（何を証明する必要があるか、どの範囲で成立する必要があるか、いかなる反例が存在すれば不合格か）を、具体的な検証手段（テスト、検索、実行等）と分離して実行担当へ渡す。テストまたは checker の成功だけでは、当該検査が検証義務を十分に観測していることを立証しない限り達成証拠としない。
- 実行担当が検査対象、期待結果、除外条件を実装結果だけから生成することを委譲契約上禁止する。一意に導出可能な対象集合等は決定的処理で導出し、意味判断が必要な部分は既存 ADF 判断アーキテクチャ（決定的処理、閉じた意味評価、開いた推論）に従う。「実装と同時に作成したテストが実装と同じ範囲を検査対象から漏らし green となる」シナリオを回帰試験で拒否する。
- 実装担当、委譲 prompt の生成側、Verifier は合意済み条件が要求する観測能力を自律的に弱めない。検証手段を変える場合は同等以上の観測能力と未証明範囲の不増を確認し、runtime・実ホスト・実経路での成立を要求する条件を、同等性未確認の静的検査や単体試験だけで達成扱いしない。
- 実行担当は、現在の完了条件を否定する反例を検出した場合に申告する。反例を intake、learning、後続 Issue、Findings 等へ分類しただけでは元条件の達成扱いとならないことを委譲契約へ明示する。

### 検証義務に基づく試験範囲選択

試験範囲は case-ready で確定された検証範囲に基づいて選択する。変更ファイルに直接対応する試験に加え、変更対象を参照・消費する試験（配布物のパス・構造・期待値を参照する契約試験。期待値は構造不変条件で表し、`./scripts` 配下の試験を含む）も評価対象に含める。配布 Skill の references や command 本文を変更する Case では、それらを参照する試験を選択根拠として列挙し、除外する場合は根拠を記録する。既存のテスト影響範囲検出 gate と変更誘発境界リスク分析を適用し、新しい品質ゲートや恒久台帳は追加しない。詳細な選択方法は [test-scope-selection](../../../src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md) に従う（REQ-017-022、agentdev-authoring Design「テスト対象」）。

単一 Issue の重複解消方針（変更対象分割、重複許容時の担当とマージ順序）を参照し、検出不能は報告する（REQ-031-027）。構成時の変更対象重複の前置検出と競合リスク情報の引き継ぎは [case-ready](case-ready.md)、実行時の重複検出と並列可否判定は [case-auto の並列 orchestration](case-auto/references/parallel-orchestration.md) を参照する（REQ-035-012）。

## reference 選択表

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| case-run gate 意味論（前置 gate と最終 gate） の詳細が必要な場合 | references/gate-semantics.md |
| QG-3 前置 staleness check と targeted docs guard の詳細が必要な場合 | references/qg3-and-docs-guard.md |
| トレーサビリティ能力の利用・cleanup 判定・参照する横断 Design と検査ツール の詳細が必要な場合 | references/traceability-usage.md |
| execution contract 消費境界 の詳細が必要な場合 | references/execution-contract-consumption.md |
| case-auto 並列委譲モデル・L2 タイムスタンプ計測・Phase 0 commit スコープ設計運用 の詳細が必要な場合 | references/parallel-and-observability.md |
| adversarial-review 挿入境界（case-run: adapter 委譲内） の詳細が必要な場合 | references/adversarial-review-insertion.md |

## See Also

- [case-open.md](case-open.md)（前段階（Issue 作成））
- [case-close.md](case-close.md)（後続段階（PR マージ、Issue クローズ））
- [case-auto.md](case-auto.md)（自走モード）
- `agentdev-workflow-case-run` skill（workflow 実装本体（single workflow））
- `agentdev-workflow-case-run` skill（フェーズ判定、エラー処理、委譲統合、result 契約）
- `agentdev-git-worktree` skill（worktree 作成、precondition gate）
- `agentdev-workflow-lifecycle` skill（work_type 判定）
- `agentdev-workflow-req-define` skill（チェックボックス品質基準）
- [case-auto の並列 orchestration](./case-auto/references/parallel-orchestration.md)（Wave 実行制御）
- REQ-006（case-run / 実装パイプライン）
- REQ-003（委譲時の判断・承認・副作用境界）
- REQ-011（I/O境界と外部連携手段）
- v2:ADR-0128（case-run 外部実行委譲）

## adversarial-review 挿入境界（case-run: adapter 委譲内）

詳細は references/adversarial-review-insertion.md を参照（遅延読み込み）。
## 重要変更の通知と結果説明

実行担当サブエージェントへの委譲契約に、重要変更の識別と報告を含める。委譲先が実行中に重要変更を判明した場合は、その内容と影響を親側へ報告させ、その時点で未反映の重要変更は正規反映前に、判明時点ですでに反映済みの内容は反映済みである事実を区別して、利用者へ追加通知する。

完了報告には、実際に変更した重要事項、事前の見込みと実績の違い、残る影響、未完了事項を含める。事前通知したが実施しなかった変更を実施済みと報告せず、一部成功・一部失敗・未確認・中断を区別して報告する。通知と承認は区別し、委譲された裁量の範囲内の実行は通知後に追加承認なしで継続する。既存の合意内容との照合、差分・影響評価、必要な更新・再検証を通知で代替しない。
