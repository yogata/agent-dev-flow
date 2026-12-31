---
name: agentdev-workflow-case-auto
description: case-auto command の workflow 実装本体。case-open → case-ready → case-run → case-close の orchestration、停止伝播を制御する。case-auto 実行時に使用。
---

# case-auto workflow スキル

Issue 番号・URL、要件doc・明示パス、セッション指定を解決し、case-open → case-ready → case-run → case-close を stage 1〜4 として駆動する。再合意済み Definition の反映では case-open の代わりに case-revise を起動する。各工程の正規契約は下位スキルが所有する。

## 安全境界

- HITL 承認境界: 人間に留保された判断の新規確定と、既存の安全境界が要求する操作承認を要する停止はスキップ可能キューの対象外とし、ブロッキング停止する。
- worktree 分離: 編集は対象 worktree に限る。repo 内の変更のみ自走し、migration・deploy/apply・課金・権限・認証情報・外部データ・通知送信は対象外。
- QG-1〜QG-4 の合否契約: QG 判定と受入評価は各工程の正規所有が行い、case-auto は代替しない。受入評価が拒否した対象は完了伝播させない。
- 配布物ゼロ汚染: 配布物の本文・コメントに REQ-ID・docs/ 参照等のトレーサビリティ情報を直書きしない。

## 入力

- Issue番号・URL（Root Case 継続）、要件doc（引数なし時は `.agentdev/drafts/req-draft-*.md` 全件処理 / 明示パス / セッション指定キーワード）、auto_gate preflight（`auto_gate.auto_ready` が false または未解決項目が残る場合は停止）。詳細契約は [input-output-contract.md](references/input-output-contract.md)。

## 出力

- Root Case・実装済みブランチ・PR・マージ・クローズの報告、工程別出力と結果4次元集約、完了報告・停止報告。

## STEP 一覧

| STEP | 判定・実行 |
|---|---|
| STEP-1〜2 | 入力と `case_auto_started_at` を確定し再開または継続工程を選択 |
| STEP-3 | orchestration stage を順次実行 |
| STEP-4〜6 | 停止理由を分類（`user-decision-required` と `decision_context` は STEP-6 を先に適用） |
| STEP-7 | Level 1 失敗時は Script の投入可否判定に従いインライン case-run 再実行、Level 3 失敗は停止 |
| STEP-8 | 停止または全 OU 完了時に結果4次元・L1 を集約し `.agentdev/tmp/` 残存を確認 |

## 入力解決と工程分岐（STEP-1/2）

`case_auto_started_at` を JST で記録する。Issue番号/URL 入力を要件doc入力より優先する。要件doc入力は引数なし＝draft 全件無確認処理、明示パス＝当該のみ、セッション指定キーワード＝セッション内参照、特定不可＝停止。分岐: 通常経路は stage 1 → 2 → クリーンアップ検証ゲート → 3 → 4。再合意済み Definition 変更は case-revise → case-ready → 以降同一。Issue入力は Root Case の状態で継続工程を選び、closed は再実行せず報告する。`artifact_actions` は case-ready へそのまま渡し、確定結果を再評価せず、Epic Issue 化の判定には関与しない。

## orchestration stage モデル（STEP-3）

| stage | 工程 | 実行方式 |
|---|---|---|
| stage 1 | case-open（例外経路時は case-revise） | 委譲起動、stage 内最大並列 |
| stage 2 | case-ready | 委譲起動、stage 内最大並列 |
| stage 3 | case-run | インライン実行（投入制御は Script 単一所有）、並列 |
| stage 4 | case-close | 委譲起動、stage 内最大並列 |

- stage 間は全対象収束（fan-in）で進行する。全対象が正常完了または後続不能確定（blocked / failed / delegation-unavailable）に収束するまで次 stage を開始せず、未実行・実行中・状態不明・再試行要否未確定の対象は収束済みとしない。後続不能対象を除外し、その存在だけを理由に他対象を停止しない。共有書き込みは競合部分のみ局所直列化し、scheduling 制約による batch 分割を stage 分割として扱わない。
- クリーンアップ検証ゲート（ドラフト・RU・設計系 worktree とブランチ残存 0 件・未追跡残存検査）を stage 2 収束後・stage 3 開始前に実行し、残存検出時は fail-closed で停止する。ゲート実行が承認を自動追加しない。
- 依存充足（`isDependencySatisfied`）、投入計画（`planSlotAdmissions`）、Wave 収束（`isWaveConverged`）、子完了と親横断義務の分離（`canCompleteChild` / `canCloseEpic`）、dispatch 入口での旧実行契約抑止（`canDispatchNewExecution`）、HITL スキップ可能キュー（`enqueueSkippable`／`drainSkippableQueue`）は `scripts/src/wave-gate.ts`・`scripts/src/slot_queue.ts`・`scripts/src/hitl_queue.ts` の決定的関数で行い、判定ロジックを新規作成しない。再開点観測は `scripts/src/real-state.ts`（`classifyResumePoint`）、実変更交差検出は `scripts/src/sibling-changes.ts`（`detectSiblingIntersections`）で行う。
- 並列起動不能時は同期逐次実行へ切替えず、直列化で完了を装わず停止する。stage 1・2・4 の委譲は background で起動し、委譲の完了を次の起動の前提にしない。委譲には contract が許す identifier と durable state のみを渡し、OU 本文を切り出さない。case-run のインライン実行では `agentdev-workflow-case-run` スキルを正規情報源として読み込む。
- 委譲先子 task の最終応答の受領を完了の前提としない。子が終端報告を残さず停止した場合（実行基盤の利用上限や無活動停止を含む）は、durable state（worktree の git 状態、PR、Issue コメント）と case-run skill の harness 固有ノートに定める子セッションの状態確認手段で状態を判定し、case-auto Design「子 task 中断回復パス」節の状態分類に従う。状態別回復の正は同 Design 節であり、回復手順の実体は `agentdev-workflow-case-run` スキルの回復系例外手順が持つ。ホスト固有の状態確認手段が読めない場合はホストの設定を直接確認する。
- 共有 active Issue task 枠は横断単一所有し、空き枠補充は依存を満たす Issue を Wave 横断で必ず行う。再開時は既存 active task を計上し二重起動と上限超過を防ぎ、完了済み Issue を未完了に戻さず、修復確認済み対象のみ再投入する。再投入（再 dispatch）の前には、再試行の pending 戻しを `agentdev-epic-tracker` の取りまとめ反映と同じ per-Epic 排他制御・局所直列化の下で、最新取得から reset、更新、読み戻し VERIFY の順で行う（repairReady 確認後・再 dispatch 前）。再試行の対象と条件の正は case-auto Design の「再試行（pending 戻し）の条件」節であり、本スキルは複製しない。stage 3 の段階派遣は同一対象ごとに single-flight とし、子 Issue 新規作成前に重複検知を前置し、二重派遣検知時は先行結果を破棄せず残存側へ集約する。
- 先行作業の投入・取り込み: 後続 Issue の独立範囲を検出したら `scripts/src/preparation.ts` を `plan` で起動し、返った 1 件だけを背景委譲する。正式担当は依存充足後に `verify` へ実測 receipt を渡し、`reusable` の場合のみ正式ブランチへ適用する。引数観測は Script 側の型定義が正。
- HITL question のスキップ可能キューは、回答を要しない限りキューへ投入し、既定の安全側の挙動で進行して stage 境界または完了報告で一括提示する。義務投影不完全・検証不能の申告は停止伝播として扱う。stage 1 の収束条件には全対象確立後の横断依存検査（draft の artifact_actions と未クローズ Case 群の比較）を含め、警告は case-ready 進行前に提示する。

## 停止と再開（STEP-4/5/6）

### 停止条件（検出時に停止し、停止理由・現在地点・再開入口を報告）

1. req-define 合意要件からの逸脱
2. 要件未合意の scope 拡大
3. repo 外実体変更の必要性
4. DB migration 実行の必要性
5. deploy/apply の必要性
6. 認証・秘密・権限変更の必要性
7. CI/test/lint 失敗が self-healing 不能
8. Level 1〜3 全試行でも解消不能なコンフリクト（remote hash 不一致を含む）
9. 作成元不明 / user-owned / 他作業 branch の削除検出
10. 未コミット変更の帰属不明
11. command 契約・実装不整合

停止報告には `case_auto_started_at`、停止時刻（JST）、経過時間、工程別タイムスタンプ内訳を含める。

### 停止理由分類（10分類）

分類値の列挙: req-define 合意要件からの逸脱、command 契約・実装不整合、要件未合意のスコープ拡大、repo 外実体変更、CI/test/lint 失敗、branch 削除検出、未コミット変更の帰属不明、上位合意矛盾、新規ユーザー判断事項、並列起動不能（実行環境由来）。値域・定義・対応（対応停止条件、実行結果状態、利用者判断の要否、再開入口）の単一原本は case-auto Design「orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類」節であり、本節は分類値を列挙して名前で参照する。

infra-transient（ツール基盤故障）の判定条件と回復経路、execution_unit 分割可能なのに case-open が停止した場合の「command 契約・実装不整合」報告は、case-auto Design「orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類」節の単一原本に従う。

### 義務投影不完全・検証不能申告の停止伝播

子 Issue からの義務投影不完全・検証不能の申告は停止伝播として扱い、完了伝播を阻止する。申告子は `canCompleteChild` が完了を拒否し、`isDependencySatisfied` の blocker として後続の投入も阻止する（判定は `scripts/src/wave-gate.ts`）。受入評価が未提供（acceptance-missing）または拒否の子も同じ経路で阻止し、影響しない他対象の進行と証拠を一律停止・破棄しない。

### adversarial-review 由来の停止伝播（STEP-5）

受領した decision_context をまず STEP-6 へ入力し、上位合意矛盾・新規ユーザー判断事項に帰着した場合のみ当該 execution_unit を停止してユーザー判断を待機する（他対象は継続）。case-auto は review 直接起動、finding 解釈、採否、再評価を行わない。再 review 要否は `agentdev-adversarial-review` の再 review 条件に従う。

### bounded parent decision resolution（STEP-6）

| 分類 | 条件 | アクション |
|---|---|---|
| 自律解決 | 正規成果物（REQ、Decision、Design、Issue 等の合意済み情報）から導出できる | 回答して下位を resume |
| 作業仮定で継続 | 外部仕様・互換性・データ保持・セキュリティ・対象範囲・受け入れ条件を変更しない可逆的内部詳細 | 仮定と根拠を明示して自走継続 |
| 上位合意矛盾 | 既存正規契約から導出できない未解決規範矛盾 | 一方を採用せず停止 |
| 新規ユーザー判断事項 | 正規契約から導出できず裁量の範囲外 | 既存停止経路でユーザーへ返す |

判断変更時は記録（撤回対象を含む記録コメント。様式は `agentdev-workflow-templates`）・受領（影響対象ごとの処置判断と条件引き渡し）・適用（適用方針報告の確認）を区別する。raw finding を解釈・採否せず、構造化された decision_context のみを解決対象とする。停止・再開は会話記憶に頼らず Issue・PR・Epic 実行構成・成果物・実行状態から未収束の最初の stage を復元し、stage cursor は保存しない。委譲起動不能は `delegation-unavailable` とし、委譲工程をインラインへ切り替えない。

## コンフリクト解消（STEP-7）

| Level | 担当 | 手順 | 失敗時 |
|---|---|---|---|
| Level 1 | case-close | `git rebase` による機械的解消 | case-auto へエスカレーション |
| Level 2 | case-auto | コンフリクト文脈付きインライン case-run 再実行。投入可否は `scripts/src/preparation.ts` の `level2` 起動入口へ実施回数を渡して Script が判定する（上限の値は Design が所有。実施回数は実行内のローカル再試行カウンタで数え、durable に置かず再開をまたいで引き継がない）。上限到達時は Level 3 へ進む | Level 3 へ |
| Level 3 | case-auto | マージ順序変更、blocked 単位の隔離 | 停止（停止条件 (8)） |

各レベルを試行しても解消できない場合のみ次レベルへ進む。詳細は `agentdev-workflow-case-run` の公開知識節「case-run オーケストレーション知識」を参照する。

## 停止時集約報告と完了報告（STEP-8）

集約と次コマンド報告の生成は `scripts/src/records-report.ts` で行い、観測不能対象は進行中と断定せず明示する。様式と要素の一覧は [completion-report.md](references/completion-report.md) を参照する。

## ハンドオフと通知

1工程1セッション Handoff を標準とし、各工程の終了時に正規の永続状態（Issue・Epic・PR・`.agentdev/`）へ確定してセッションを終了する。Epic execution_unit の Wave 間および最終 Wave の case-close(#epic) は stage 3 の内部処理でありセッション境界としない。次工程は新しいセッションで正規の永続状態から最早の未収束 stage を再構成し、完了済み対象を再実行せず、稼働中タスクを二重起動しない。case-ready 後の再開は削除された draft / RU に依存しない。実行を所有する監督から子 task の通知欠落・中断の照合を求められた場合も、同じ Root でこの再開入口を使い、工程別の照合は `agentdev-workflow-case-run` references `delegation-and-result.md`「case-auto 子 task 中断回復プロトコル」節に従う。引き継ぎ報告を完了報告で代替せず、実行中や未確認を収束と扱わない。子工程からの通知を失わずに利用者へ提示し、変更単位へ集約し、重複通知を繰り返さない。通知と承認を区別し、通知だけで一律停止を設けない。

## v5 有限実行モード（開発中経路・移行期）

明示指定時のみ [finite-execution.md](references/finite-execution.md) を適用する。実現確定までは Root Case 必須の v4 標準モードが既定の正規経路であり、開発中モードによって標準遷移や停止条件を置き換えない。

## 共通制約

- 委譲工程の結果の返却本文は、`agentdev-workflow-case-run` スキルの公開知識節「実行担当委譲契約（外部実行アダプター）」の構造化サマリ契約に従う。長大な詳細は詳細参照先（Case に紐づく一時ファイル、PR 本文・Issue コメント等）のパス/URL 参照で到達する。必要なゲート判定は詳細参照先の原文・証拠を参照して行う。
- case-open 前だけ req_draft を読み込み、case-ready 成功後は req_draft を読まない。停止・再開・完了処理は Issue と Epic だけで成立させる。
- 各工程の起動時に git log で当該工程成果物の既存 commit を確認し、commit 済みなら配置検証のみで pass 判定する。未コミット変更の帰属が確認できない場合に強制 commit は行わない。
- パス参照は記述された通りに解釈し、source path を実行時パスに読み替えない。親の直接実行は単一ファイルの限定的確認か軽量状態確認に限定し、横断読込・広域検索・複数ファイル修正・マージ後検証は委譲する（必須委譲を省略しない）。
- 生ログ読戻し抑止: 子セッションの生ログや探索サブエージェントの生の本文を読み戻さず、自ら収集もしない。検証結果は `[run-gate]` 一行サマリと退避先参照（meta・stdout・stderr パス）で判定し、生ログを読み戻さない。
- 環境制約時の直接書込みフォールバックは発動条件を環境制約に限定して許容し、委譲記録に発動理由と親実施の事実を記録する。Custom Tool 境界と git 操作ガードレールを置き換えない。
- case-auto は独自の操作単位ステータス追跡を持たず、Epic Issue 本文実行構成表は再試行の pending 戻しを除き読み取りのみ（書込みは case-close 単一書き手）。取りまとめ反映のみ `agentdev-epic-tracker` を使う。取りまとめ反映は closing 書込みと同一の per-Epic 排他制御・局所直列化の下で行う。再試行の pending 戻し（CLI は `reflect.ts reset`）は例外であり、実行主体は case-auto、時点は再投入判断（repairReady の確認）の後・再 dispatch の前で、`agentdev-epic-tracker` の取りまとめ反映と同じ per-Epic 排他制御・局所直列化の下で、最新取得から reset、更新、読み戻し VERIFY の順で行う。再試行の対象と条件の正は case-auto Design の「再試行（pending 戻し）の条件」節であり、本スキルは複製しない。必須依存で結合した execution_unit 群は順次、必須依存のない群は並列で処理する。subagent 委譲 prompt には MUST NOT DO セクションを必須とする。

## reference 条件分岐表

通常経路は本ファイルだけで完結し、reference を無条件に読まない。次の条件に応じて読む。

| 条件 | 読む reference |
|---|---|
| 入力と出力の契約（入力モード、出力契約、完了報告の種別）の詳細が必要な場合 | [input-output-contract.md](references/input-output-contract.md) |
| 完了報告の手順と本文要素・様式（進行中・停止時を含む）が必要な場合 | [completion-report.md](references/completion-report.md) |
| v5 有限実行モードの適用時 | [finite-execution.md](references/finite-execution.md) |
