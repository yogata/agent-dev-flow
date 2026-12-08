---
name: agentdev-workflow-case-auto
description: case-auto command の workflow 実装本体。case-open → case-ready → case-run → case-close の orchestration、停止伝播を制御する。case-auto 実行時に使用。
---

# case-auto workflow スキル

Issue 番号・URL、要件doc・明示パス、セッション指定を解決し、case-open → case-ready → case-run → case-close を駆動する。再合意済み Definition の反映では case-open の代わりに case-revise を起動する。Root Case・成果物・PR・統合結果を報告する。各工程の正規契約は下位スキルが所有する。

## 入力

- Issue番号・URL（Root Case を指定する。再開時は Root Case の正規状態から継続工程を選択する）
- 要件doc（引数なし時は `.agentdev/drafts/req-draft-*.md` 全件処理 / 明示パス指定 / セッション指定キーワード）
- auto_gate preflight（`auto_gate.auto_ready` が false または未解決項目が残る場合は停止）

## 出力

- Root Case・実装済みブランチ・PR・マージ・クローズの報告（Definition 保存は case-ready / case-revise の内部責務）
- 工程に応じた各工程の出力と結果状態の4次元集約
- 完了報告・停止報告（種別・様式は条件分岐表の completion-report 関連を参照）

## STEP 一覧

| STEP | 判定・実行 | 条件分岐表の参照 |
|---|---|---|
| STEP-1〜2 | 入力と `case_auto_started_at` を確定し、再開または継続工程を選択。auto_gate preflight 後に stage を順次実行 | 入力解決と工程分岐 |
| STEP-3 | orchestration stage を順次実行 | 上記「orchestration stage モデル」 |
| STEP-4〜6 | 停止理由を分類。adversarial-review の `user-decision-required` と `decision_context` は bounded parent decision resolution を先に適用 | 停止と判断解決 |
| STEP-7 | case-close の Level 1 失敗時はインライン case-run を最大2回試し、Level 3 失敗は停止 | 競合解消と報告 |
| STEP-8 | 停止または全 OU 完了時に結果4次元・L1 と case-run の L2 を集約。当該実行の `.agentdev/tmp/` 残存を確認 | 競合解消と報告 |

## orchestration stage モデル（case-auto 実行契約）

| stage | 工程 | 実行方式 | 並列性 |
|---|---|---|---|
| stage 1 | case-open（再合意済み Definition 変更の例外経路時は case-revise） | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |
| stage 2 | case-ready | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |
| stage 3 | case-run | インライン実行（実装実行委譲の投入制御は投入制御の Script が単一所有） | 並列（共有 active Issue task 枠を stage 3 全体で単一所有） |
| stage 4 | case-close | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |

各 orchestration stage は stage 内最大並列・stage 間全対象収束（fan-in）で進行し、対象ごとの縦切り pipeline としない。当該 stage に属する全対象が正常完了、または当該実行において後続 stage へ進めないことが既存契約上確定した結果（blocked / failed / delegation-unavailable 等の後続不能確定）に収束するまで次 stage を開始せず、未実行・実行中・状態不明・再試行要否未確定の対象は収束済みとしない。後続不能対象を後続 stage の対象から除外し、その存在だけを理由として独立した他対象の進行を停止しない。main への push・merge、capture、commit、同一 Epic Issue 本文への更新等の競合する共有書き込みは、当該競合部分のみを必要な最小単位で局所的に直列化し、stage 全体を一括して扱う直列集約ポイントを設けない。scheduling 制約（最大同時起動数・起動間隔）による batch 分割を orchestration stage の分割として扱わない。

クリーンアップ検証ゲート（ドラフト残存・RU 残存・設計側 worktree とローカル設計系ブランチの残存 0 件・リポジトリ全体の未追跡残存検査）を stage 2 の対象群収束後・stage 3 開始前に実行し、評価対象を stage 2 を正常完了した対象に限定する。残存検出時は fail-closed で停止して残存対象と対応を報告する。ゲート実行が承認を自動追加しない。stage 2 を正常完了していない対象が既存 lifecycle 契約に従って保持する draft / RU は違反としない。作業 worktree ローカルの `.agentdev/tmp/` 配下一時ファイルは case-close の既存一時ファイル検査の管轄である。

Epic execution_unit の Wave 反復は stage 3 の内部状態遷移処理であり stage 4 の開始とみなさない。Epic Issue 本文は読み取りのみとし、書き込みは case-close が単一書き手である。blocked / failed / delegation-unavailable は Wave 収束には該当し得るが依存充足とはみなさない。

### orchestration 実行（STEP-3）

stage 3 の実行は、投入制御の Script が返す 1 件を起動する指示と停止条件のみで進行する。依存充足判定（`isDependencySatisfied`。依存先の完了判定は `canCompleteChild` の再利用）、投入計画（`planSlotAdmissions`。空き枠補充・二重起動防止・修復確認済み対象の再投入を含む）、Wave 収束判定（`isWaveConverged`）、子完了と親横断義務の分離（子完了判定は `canCompleteChild`、Epic/Root の最終終了判定は `canCloseEpic`）、dispatch 入口での旧実行契約抑止（`canDispatchNewExecution`）、HITL question のスキップ可能キュー（`enqueueSkippable`／`drainSkippableQueue`）は `scripts/src/wave-gate.ts`・`scripts/src/slot_queue.ts`・`scripts/src/hitl_queue.ts` の決定的関数で行い、判定ロジックを新規作成しない。再開点の観測分類は `scripts/src/real-state.ts` の `classifyResumePoint`、同一 Wave 内子 Issue 間の実変更交差検出は `scripts/src/sibling-changes.ts` の `detectSiblingIntersections` で行い、宣言と実変更の両方を競合リスク情報として保持して交差を意味的依存や Wave 分割へ自動変換しない。委譲前重複実行時検出は case-ready の重複前置検出の判断記録（競合リスク情報）を参照し、二重検査としない。

- 並列起動不能時は同期逐次実行へ切替えず停止する（直列化で完了を装わず停止し、停止理由「並列起動不能」と再開可能性を報告する）。
- 1 回のツール呼び出しでの複数委譲の一括起動を行わない。
- stage 1・2・4 の委譲は background で起動し、起動成立を受けて次を起動する（1 つの委譲の完了を次の委譲の起動の前提にしない。stage 間の fan-in は変えない）。
- stage 2・4 の委譲起動は、起動時対象集合のうち当該 stage で実行可能な各対象を独立した委譲として並行に構築・起動する。委譲指示は対象全体の逐次実行を命じる文言を含めず、必須依存で結合された対象群のみ局所的に順序づける。stage 間の順序（fan-in）と stage 内の対象間順序を混同しない。
- case-open / case-ready / case-revise の委譲には contract が許す identifier と durable state のみを渡し、OU 本文の切り出しを行わない。case-run のインライン実行では `agentdev-workflow-case-run` スキルを正規情報源として読み込む。

stage 1 の収束条件には、全対象確立後の横断依存検査（確立済み全対象を population とした draft の artifact_actions と未クローズ Case 群の機械的比較）の実施を含める。警告は case-ready 進行前に提示して case-ready 側の受入ゲートへ引き継ぐ。case-open の横断依存検査との二重実行としない。

並行して委譲起動する stage 1・2 の委譲先は、並行実行時の作業隔離規律と設計PR受入の overlap 突合を各委譲先工程の実行手順として適用する。case-auto は委譲先工程の手順を再定義せず、委譲境界の整合のみを保持する。

HITL question のスキップ可能キューは、回答を要しない限りキューへ投入し、既定の安全側の挙動（警告の記録と継続、または当該対象のみの停止）で進行して stage 境界または完了報告で一括提示する。人間に留保された判断の新規確定と、既存の安全境界が要求する操作承認を要する停止はキューの対象外とし、従来どおりブロッキングする。義務投影不完全・検証不能の申告は停止伝播として扱い、受入評価（case-close が正規完了条件から独立実行）が拒否している対象は完了伝播させない。bg task 破棄検知時の 3 状態回復は `agentdev-workflow-case-run` スキルの公開知識節「case-run オーケストレーション知識」を参照する。

投入・重複検出・HITL キュー・cleanup の条件付き詳細は [orchestration-stage-model.md](references/orchestration-stage-model.md) を参照する。

### 工程間の状態引き継ぎ

各工程の起動結果（Issue番号、PR番号）を正規の永続状態へ確定して引き継ぎ報告に含め、次工程は新しいセッションで正規の永続状態と引き継ぎ報告から入力を受け取る。RU ファイルパスと capture 対象情報を最終工程まで保持する。構造化文脈の形式は `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎに従う。

## 停止と再開

既存合意で解決できる判断は自律処理し、上位合意との矛盾や人間に留保された新規判断は `blocked` として Root Case 指定の req-define 再開入口を報告する。委譲起動不能は `delegation-unavailable` とし、委譲工程をインラインへ切り替えない。停止・再開は会話記憶に頼らず Issue・PR・Epic 実行構成・成果物・実行状態から未収束の最初の stage を復元する。独立した stage cursor は保存しない。起動時対象 ID は再開に必要な間だけ保持し、draft / RU の削除で対象を失わない。case-ready 成功後は Issue と Epic で再開する。

複数 REQ doc または scale:large の確定結果には確定済みの Issue 構造に従い、保存結果をフィルタリング・再評価せず渡す。OU の統合・分割・REQ 操作分類・Issue 階層判定を再評価せず各工程の判定結果に従い、Epic Issue 化の判定には関与せず case-open の判定結果に従う。必須依存で結合した execution_unit 群は順次、必須依存のない群は並列で処理する。

## 1工程1セッション Handoff

case-auto は 1工程1セッション Handoff を標準の実行単位とする。case-open・case-ready・case-run・case-close（例外経路の case-revise を含む）の各工程では、工程の終了時に正規の永続状態（Issue・Epic・PR・`.agentdev/`）へ進行を確定して自走セッションを終了する。同一セッションで次工程へ連続して進行しない。Epic execution_unit の Wave 間および最終 Wave の case-close(#epic) は stage 3 の内部処理でありセッション境界としない。

## v5 有限実行モード（開発中経路・移行期）

明示指定時のみ [有限実行の詳細](references/finite-execution.md) を適用する。実現確定までは Root Case 必須の v4 標準モードが既定の正規経路であり、開発中モードによって標準遷移や停止条件を置き換えない。

## 重要変更の通知と結果説明

子工程からの通知を失わずに利用者へ提示する。利用者が理解する変更単位へ通知を集約し、重複通知を繰り返さない。case-auto は全変更の意味判断を行わず、判断の局所所有を維持する。通知と承認を区別し、通知だけで一律停止を設けない。

## 共通制約

編集は対象 worktree に限る。repo 内の変更のみ自走し、migration 実行・deploy/apply・クラウドや外部SaaS の変更・課金・権限・認証情報・外部データ・通知送信は対象外。remote branch 削除は当該実行で作成したものに限る。Wave 反復で Epic 本文は直接変更しない。取りまとめ反映のみ case-close と同じ per-Epic 排他制御・局所直列化の下で `agentdev-epic-tracker` を使う。Issue 構造は case-ready の確定結果を使い、親は委譲結果のみを保持する。委譲工程の結果の返却本文は、`agentdev-workflow-case-run` スキルの公開知識節「実行担当委譲契約（外部実行アダプター）」の構造化サマリ契約に従う。長大な詳細は詳細参照先（Case に紐づく一時ファイル、Case 外の既存作業専用一時領域、PR 本文・Issue コメント等）のパス/URL 参照で到達する。必要なゲート判定は詳細参照先の原文・証拠を参照して行う。

**case-open 前の req_draft 読込境界**: case-open 前だけ req_draft を orchestration pre-reader として読み込み、case-ready 成功後は invalid post-case reader として req_draft を読まない。case-ready 成功後の停止、再開、完了処理は Issue と Epic（実行構成表含む）だけで成立させる。

**既存成果物の前置ガード**: 各工程の起動時に前置ガードとして git log で当該工程成果物の既存 commit を確認する。成果物が既に commit 済みの場合は配置検証のみで pass 判定する配置検証モードへ切替え、同一成果物の二重 commit と内容衝突を予防する。未 commit の場合は通常経路で当該工程を実行する。

**未コミット変更の帰属確認**: 子 task bg task 破棄検知時の回復で、未コミット変更の帰属が確認できない場合に強制 commit は行わない。整合確認できない場合は当該子 task を `blocked` とし、「未コミット変更の帰属不明」（停止条件の1つ）として報告する。

**パス参照の解釈**: 既存コマンド定義内のパス参照は記述された通りに解釈し、source path を実行時パスに読み替えて使用しない。委譲先コマンドの実行時 Read/ Glob へ source path 固定参照を含めない。

**直接実行の基準**: 親オーケストレータの直接実行は、対象パスが確定している単一ファイルの限定的確認または一〜二回の軽量な状態確認コマンドに限定し、複数ファイルの横断読込・広域検索・原因調査・複数ファイルの修正・マージ後検証一式はサブエージェントへ委譲する（既存契約で必須の委譲・独立検証には適用せず、必須委譲を省略しない）。

**生ログ読戻し抑止**: 子セッションの生ログや探索サブエージェントの生の本文・大量の検索結果を読み戻さず、自ら収集もしない。検証・整合性検査の実行結果は `[run-gate]` 一行サマリとその退避先参照（meta・stdout・stderr パス）で判定し、生ログを読み戻さない。

**環境制約時の直接書込みフォールバック**: 実行担当が恒常的に書込み不能な場合、親オーケストレータ（本 workflow）が当該書込みを直接実行するフォールバックを標準動作として許容する。発動条件は環境制約に限定し、一時障害は既存の再試行・回復経路で扱う。発動時は委譲記録に発動理由（環境制約の内容）と親実施の事実を記録する。Custom Tool 境界と git 操作ガードレールを置き換えるものではなく、書込み経路の追加選択肢として機能する。

## reference 条件分岐表

通常経路は本ファイルだけで完結し、reference を無条件に読まない。次の条件に応じて読む。

| 条件 | 読む reference |
|---|---|
| 入力と出力の契約（入力モード、出力契約、完了報告の種別）が必要な場合 | [input-output-contract.md](references/input-output-contract.md) |
| 入力解決・工程分岐・resume point・orchestration 関連の不変条件一覧が必要な場合 | [input-resolution-and-orchestration.md](references/input-resolution-and-orchestration.md) |
| 入力モード別の分岐手順と開始時刻記録の詳細が必要な場合 | [input-resolution-and-branch.md](references/input-resolution-and-branch.md) |
| 依存充足ゲートとスロット型キュー・single-flight 保護・先行作業の投入取り込みの条件付き詳細が必要な場合 | [orchestration-stage-model.md](references/orchestration-stage-model.md) |
| 停止条件検出・停止理由分類の適用手順が必要な場合 | [stop-and-decision-resolution.md](references/stop-and-decision-resolution.md) |
| adversarial-review 由来の停止伝播の受領処理が必要な場合 | [adversarial-stop-propagation.md](references/adversarial-stop-propagation.md) |
| bounded parent decision resolution の適用手順が必要な場合 | [parent-decision-resolution.md](references/parent-decision-resolution.md) |
| コンフリクト解消 Level 2/3 と完了集約報告の手順が必要な場合 | [conflict-resolution-and-reporting.md](references/conflict-resolution-and-reporting.md) |
| 完了報告の手順（進行中・停止時を含む）が必要な場合 | [completion-report-procedure.md](references/completion-report-procedure.md) |
| 完了報告の本文要素・様式が必要な場合 | [completion-report-details.md](references/completion-report-details.md) |
| 工程・投入境界のハンドオフと重要変更の通知集約の詳細が必要な場合 | [reporting-and-handoff.md](references/reporting-and-handoff.md) |
| v5 有限実行モードの適用時 | [finite-execution.md](references/finite-execution.md) |
