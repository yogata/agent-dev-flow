# STEP-1/2/3: 入力解決・工程分岐・orchestration 実行（input-resolution-and-orchestration）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md の制御平面（STEP 一覧）STEP-1, STEP-2, STEP-3 詳細である。
> 入力解決、工程分岐、orchestration 実行（stage モデル、クリーンアップ検証ゲート、Wave 反復、bg task 管理）を提供する。

## 目次

- STEP-1: 入力解決・開始時刻記録
- STEP-2: work_type 読取・工程分岐
- STEP-3: orchestration 実行

## STEP-1: 入力解決・開始時刻記録

### Purpose

実行開始時刻を記録し、入力モード（Issue番号/URL 入力 または 要件doc入力）を確定する。

### Input Resolution

1. SSoT 再構成: `.agentdev/drafts/req-draft-*.md`（要件doc入力モード時）
2. identifier 保持: Issue番号/URL、draft パス
3. 最小 scalar: `case_auto_started_at`（JST）
4. runtime artifact: なし

### Preconditions

- case-auto command から入力が渡されている

### Procedure

実行開始時刻を JST（Etc/GMT-{N}）で記録し `case_auto_started_at` に保持。
STEP-8（停止時報告）・STEP-8（完了報告）での所要時間算出の基準として使用。

- **Issue番号/URL入力モード**: 引数が数値のみまたは GitHub Issue URL の場合、Root Case として解決し、Issue の durable state に基づく継続工程（case-ready / case-run / case-close）へ分岐。要件doc入力より優先。要件doc の入力解決はスキップ
- **要件doc入力モード**:
  - (1) 引数なし: `.agentdev/drafts/req-draft-*.md` 全件処理（デフォルト）。1件以上なら全件（1件含む）処理、0件なら停止し req-define 実行またはパス指定を求める。複数draftは無確認で全件処理
  - (2) 明示パス指定: 当該draftのみ。不在時は停止しエラー報告
  - (3) セッション指定キーワード（例: `req-define セッション`、`req-define 上記の内容`）: セッション内要件doc を参照。**暗黙判断は行わない**
  - (4) 特定不可: 停止
  - 複数draft読み込み時の順序制御は各draftの `operation_units` から `recommended_order` / `depends_on` に基づき決定

### Result

- 入力モード確定（Issue番号/URL入力 または 要件doc入力）
- `case_auto_started_at` 記録

### Evidence

- 入力引数の解釈結果、`case_auto_started_at` の値、対象 draft パス一覧（要件doc入力モード時）

### Completion Verification

- 入力モードが決定的処理として確定していること（特定不可時は停止）

### Resume-Idempotency

- 読取と記録のみで副作用を持たない。`case_auto_started_at` は durable state として停止時報告・完了報告で再利用する

## STEP-2: 工程分岐（継続工程確定）

### Purpose

入力種別、`artifact_actions`、Root Case の durable state に基づく動的判定で工程順序を確定し、auto_gate preflight を実施する。`work_type` は参考情報であり固定分岐に使用しない。

### Input Resolution

1. SSoT 再構成: draft-data（`work_type`、`artifact_actions`、`auto_gate`）
2. identifier 保持: なし
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- STEP-1 で入力解決完了

### Procedure

入力要件doc の `draft-data` から `work_type`、`artifact_actions`、`auto_gate` を取得する（`work_type` は参考情報、パイプライン分岐の固定条件には使用しない）。Issue 入力時は Root Case の durable state を再構成する。

#### 工程分岐（`work_type` 固定分岐ではなく入力状態による動的判定）

- **要件doc入力（通常経路）**: stage 1（case-open）→ stage 2（case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）。`artifact_actions` の有無は case-ready が適用する Definition action と auto_gate の判定に渡し、work_type 固定分岐は行わない
- **再合意済み Definition 変更**: 既存 Root Case に対する req-define 再合意済み変更がある場合は stage 1 の例外経路（case-revise → stage 2 case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）
- **Issue番号/URL入力**: Root Case の状態が open なら case-ready から、ready/running/review なら case-run から継続し、再合意済み Definition 変更がある場合は case-revise から開始する。closed は再実行せず完了状態を報告
- **artifact_actions の引き渡し**: `artifact: req`、`artifact: decision`、`artifact: design` entry は case-ready の Definition action 入力として渡す。entry の有無による下位保存 command の固定分岐は行わない
- **通常経路**: stage 1（case-open）→ stage 2（case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）

#### auto_gate preflight

`draft-data` の `auto_gate.auto_ready` が false または未解決 item（unresolved_questions/ unresolved_conflicts/ out_of_repo_operations/ stop_reasons）が残る場合は停止。

### Result

- 工程順序確定（通常経路、例外経路、Issue 再開経路のいずれか）

### Evidence

- `artifact_actions` の entry 種別、auto_gate preflight 判定結果

### Completion Verification

- 工程順序が決定的処理として確定していること（auto_gate 不合格時は停止）

### Resume-Idempotency

- draft-data からの読取のみで副作用を持たない

## STEP-3: orchestration 実行

### Purpose

確定した工程順序に従い各工程を委譲起動またはインライン実行し、orchestration stage モデル・Wave 反復・bg task 管理を制御する。

### Input Resolution

1. SSoT 再構成: 各工程の durable state（REQ/Decision/Design ファイル、Issue/PR、Epic Issue 本文）
2. identifier 保持: Issue番号、PR番号、OU ID、draft パス、RU パス
3. 最小 scalar: L1 工程別タイムスタンプ、stage 3 共有 active Issue task 枠（上限 5、起動間隔10秒。runtime-execution-model Design「runtime 制御ループ」節〔起動間隔・並列数制御〕）
4. runtime artifact: なし（委譲工程内部の過程は親コンテキストに累積しない、command 不変条件）

### Preconditions

- STEP-2 で工程順序確定

### Procedure

実行モデル原則、工程別契約（case-open / case-ready / case-revise の委譲、case-run インライン実行、case-close の委譲）、QG-1〜QG-4 の継承、タイムスタンプ計測（L1）、インライン実行時のコンテキスト管理、結果状態の4次元集約、case-ready 完了後のクリーンアップ検証ゲート、Wave 反復制御、OU 処理順序、委譲起動判定（delegation-unavailable 停止条件）、Subagent 委譲プロトコル（category 選定ガイドライン、MUST NOT DO 必須化）、orchestration stage モデル、子 task bg task 破棄検知時の回復（3状態分類、ライフサイクル分離）の各詳細は `agentdev-workflow-orchestration`、`agentdev-case-run-execution-adapter`、`agentdev-git-worktree`、各対応 skill を参照。
case-run インライン実行時も case-run.md を authoritative source として読み込む。

case-auto は各工程の結果に基づいて次工程へ進むか停止条件（STEP-4）を判定する。
case-open / case-ready / case-revise の委譲には contract が許す identifier と durable state のみを渡す（OU 本文の切り出しは行わない）。
OU の統合・分割・REQ 操作分類・Issue 階層判定を再評価しない（各工程の判定結果に従う）。

#### orchestration stage モデル

| stage | 工程 | 実行方式 | 並列性 |
|---|---|---|---|
| stage 1 | case-open（再合意済み Definition 変更の例外経路時は case-revise） | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |
| stage 2 | case-ready | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |
| stage 3 | case-run | インライン実行（実装実行委譲は共有 active Issue task 枠、上限 5） | 並列（stage 3 全体で共有 active Issue task 枠を単一所有） |
| stage 4 | case-close | 委譲起動 | stage 内最大並列（直列化要因のみ局所直列化） |

各 orchestration stage は stage 内最大並列・stage 間全対象収束（fan-in）で進行し、対象ごとの縦切り pipeline としない。
当該 stage に属する全対象が正常完了し、または当該実行において後続 stage へ進めないことが既存契約上確定した結果（blocked / failed / delegation-unavailable 等の後続不能確定）に収束するまで次 stage を開始せず（未実行・実行中・状態不明・再試行要否未確定対象の残存は収束済みとしない）、後続不能対象を後続 stage の対象から除外しその存在だけを理由として独立した他対象の進行を停止しない（case-auto 実行契約）。
main への push、capture、commit、同一 Epic Issue 本文への更新等の競合する共有書き込みは、当該競合部分のみを必要な最小単位で局所的に直列化し、当該競合と無関係な対象の並列実行を妨げず、stage 全体を一括して扱う直列集約ポイントを設けない（case-auto 実行契約。共有資源カテゴリと直列化単位の運用表は case-auto Design「複数 execution_unit 並列 orchestration」節参照）。
クリーンアップ検証ゲート（ドラフト残存、RU 残存の検証）を stage 2 の対象群収束後・stage 3 開始前に実行し、評価対象を stage 2 を正常完了した対象に限定する。stage 2 を正常完了した対象の設計側 worktree（`.worktrees/{N}-definition`）とローカル設計系ブランチ（`definition/issue-{N}`）の残存は 0 件であることを検証対象に含める。残存検出時は fail-closed で停止して残存対象と削除再実行の対応を報告する。stage 2 が正常完了していない対象について、既存 lifecycle 契約に従って保持された draft / RU は cleanup 違反としない（case-auto 実行契約）。
あわせてゲートは未追跡残存検査を行う。対象リポジトリ全体の状態を検証対象として、未追跡かつ gitignore 管理対象外のファイル・ディレクトリが承認一覧対象外に残存しないことを検証し、残存検出時は fail-closed で停止して残存対象と対応を報告する。未追跡残存の検証範囲は stage 2 正常完了対象への評価対象限定と混同せずリポジトリ全体とする。許容は gitignore（正規の非追跡領域宣言）と承認一覧で管理し、ゲート実行が承認を自動追加しない。作業 worktree ローカルの一時ファイル（当該実行で生成した `.agentdev/tmp/` 配下の一時ファイル等）は case-close の既存一時ファイル検査（STEP-6-6 相当）の管轄であり、本検査の検出対象と混同しない（case-auto 実行契約）。
scheduling 制約（最大同時起動数・起動間隔）による batch 分割を orchestration stage の分割として扱わない（case-auto Design「ドラフト間並列実行モデル」）。
Epic execution_unit の Wave 間および最終 Wave の case-close(#epic) は Wave 反復を進行・完結させる stage 3 内部の状態遷移処理であり stage 4 の開始とみなさず、stage の分類は orchestration 上の位置づけにより行い command 名単独では分類しない（case-auto Design「ドラフト間並列実行モデル」）。
並行して委譲起動する stage 1（case-open / case-revise）・stage 2（case-ready）の委譲先は、並行実行時の作業隔離規律（正規所有は case-open Design の並行 case-open 作業隔離規律節）と設計PR受入の overlap 突合（正規所有は case-ready Design「内部構成」節 overlap 突合）を各委譲先工程の実行手順として適用する。case-auto は委譲先工程の手順を再定義せず、委譲境界の整合のみを保持する（stage モデルの並列性と作業隔離・overlap 突合の機構分散は矛盾しない）。

#### stage 1 収束条件と横断依存検査（全対象確立後・case-auto 側で横断評価）

stage 1（case-open）の収束条件には、全対象確立後の横断依存検査の実施を含める（case-auto Design「現在の動作」節、case-open / case-ready Design「横断依存検査」節）。
並列 case-open によって兄弟対象をタイミング依存で欠落させないため、case-auto は stage 1 を収束させる前に次を実行する:

1. stage 1 の委譲先（case-open / case-revise）が全対象の Root Case Issue を確立したことを確認する（起動時対象集合と確立済み Issue 集合の一致）
2. 全対象確立後・stage 1 収束前に、case-auto 側で横断依存検査を実行し、確立済み全対象を population として横断評価する（draft の artifact_actions と未クローズ Case 群の機械的比較）
3. 横断依存検査が警告を返した場合（同一パス重複等）は、case-ready（stage 2）進行前に警告を提示し、case-ready 側の受入ゲートへ引き継ぐ

横断依存検査の単独起動（case-open STEP-5）と case-auto 側の横断評価は二重実行とせず、case-auto 側評価は全対象確立を前提とした population 補完の位置づけである。

並列実行は必須であり、実行環境由来の障害（background task の消失、親 run の中断、provider failure 等）を理由とする同期逐次実行（順次フォールバック）への切替を行わない。並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は、直列化で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する（case-auto Design「runtime 制御契約」節、command 不変条件）。
並列起動時は委譲起動ごとに10秒の起動間隔を置き、同一Tool一括ブロックでの複数起動発行は行わない（runtime-execution-model Design「runtime 制御ループ」節〔起動間隔・並列数制御〕）。起動間隔は stage 3（case-run インライン実行の実装実行委譲）に限らず stage 1（case-open / case-revise 委譲）・stage 2（case-ready 委譲）・stage 4（case-close 委譲）の並列委譲起動にも同一に適用する。
bg task 破棄検知時の3状態回復は `agentdev-workflow-orchestration` 参照。

#### stage 2・stage 4 の並列委譲起動と委譲指示の構築（case-ready・case-close）

stage 2（case-ready）・stage 4（case-close）の委譲起動は、起動時対象集合のうち当該 stage で実行可能な各対象を独立した委譲として並行に構築・起動する（stage 内最大並列・直列化要因のみ局所直列化。前述 orchestration stage モデル）。委譲指示は case-auto Design「委譲指示の構築規律（case-ready・case-close の並列委譲起動）」節に従い構築する。

1. 対象ごとに独立した委譲指示を構築し、委譲指示は対象全体の逐次実行を命じる文言を含めない。独立対象は並列起動し、必須依存で結合された対象群のみ局所的に順序づける
2. stage 間の順序（前 stage 対象群の収束〔fan-in〕を待って次 stage を開始）と stage 内の対象間順序を混同しない（前述 orchestration stage モデル、OU処理順序）
3. 競合する共有書込み（main への merge、push、採番、AUTOGEN 索引更新、同一 Epic Issue 本文更新等）は競合対象を特定した上で当該部分のみ局所直列化し、競合と無関係な対象の並列実行を妨げない（前述 orchestration stage モデルの局所直列化）
4. 並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は、逐次実行で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する（前述の並列実行必須条項）

#### stage 3 runtime 制御契約（共有 active Issue task 枠）

stage 3 の実行制御は case-auto が単一所有し、次の runtime 制御契約に従う（詳細は case-auto Design「runtime 制御契約」節と runtime-execution-model Design「runtime 制御ループ」節）:

1. **共有 active 枠**: 1 active task は 1 Issue への実装実行委譲であり、Epic・Wave・Standard Issue を横断して active Issue task 数が上限（5）を超えない。Epic・Wave・Standard Issue・case-run 呼出しごとの独立実行枠を設けない
2. **空き枠補充**: active Issue task 数が上限未満の場合、各 Epic の依存充足済みの子 Issue（Wave の前後を前提としない）と Standard Issue から開始条件を満たす Issue を横断して候補として認識し、実行上の安全条件を満たす候補がある限り補充する（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らず、起動は実行進行中に継続する
3. **状態管理**: Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する
4. **再開**: 再開時は既存の active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない。再開点は委譲応答（通知）や clean 状態のみで判定せず、実 Git / Issue / PR / Local 状態の観測から決定する。観測の分類は `scripts/src/real-state.ts` の `classifyResumePoint` で行う。
   - 対象 Case・委譲識別子・生存状況、対象 worktree と基点、Issue 本文・コメント、Case/base/head に対応する PR を独立に読み戻す。GitHub と Local は同じ `agentdev_gh` 読取契約を使う。観測不能・帰属不明・証跡矛盾は変更なしとせず、稼働中または生存不明の枠を保持する。
   - `collect-result` は PR と最終 HEAD、およびその HEAD の検証証跡を照合し、case-run の3点ゲートを満たす保存済み result を回収する。応答欠落でも保存済み成果を再作成しない。PR の存在だけでは成功・受入を設定せず、受入は case-close が行う。
   - `recover-uncommitted` は残留差分の作業意図と帰属を確認した部分から継続し、`recover-committed` は保存済みコミットの検証・push・PR 未反映処理だけを継続する。親回復は既存の状態別回復に従い、未確認の変更を強制 commit しない。
   - `reconcile-close` はマージ・終了・記録・後片付けを個別に照合する。closed のみから pass を生成せず、`skip` は最終 HEAD と正規完了条件に対応する独立照合済みの子レコードを維持する。reopen は以前の受入を現行結果として渡さず、現行の正規状態と条件へ照合し直す。
   - `resume-after-repair` は blocked / failed / delegation-unavailable の既存修復確認へ接続する。`admit` は停止または未試行が確認され、成果・残留差分・確定結果がない対象だけを既存投入判断へ返す。
   - `ChildExecutionRecord` の active / state-unknown を共有枠へ一度だけ計上する。`rerunForbidden` は新規委譲の禁止であり、終了確認済みの blocked / failed や回収済み成果まで稼働枠に加算しない。既存の single-flight、起動前予約、起動後再観測、`planNextDispatch` の共有5本・10秒以上の起動間隔と正式実行優先を回復時にも適用する。依存・収束・完了の判定ロジックの新規作成を行わない。
5. **統合処理**: 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う
6. **依存充足ゲートとスロット型キュー**: 子 Issue の開始は当該子 Issue に必要な全ての意味的依存条件の充足（必要な統合・マージの完了を含む）のみを条件とし、Wave 収束（全子 Issue の実行結果確定）を後続の子 Issue 開始の前提としない（完了即次投入のスロット型キュー）。blocked、failed、delegation-unavailable は依存充足とはみなさない。依存充足の決定的判定は `agentdev-workflow-case-auto` スキル配下の実行コード `scripts/src/wave-gate.ts` の決定的関数 `isDependencySatisfied`（依存先の完了判定は `canCompleteChild` の再利用。判定ロジックの新規作成を行わない）で行い、投入計画（空き枠補充・二重起動防止・依存関係のある Definition merge の排他維持・修復と再開条件の充足が未確認の結果確定対象の再投入拒否を含む）は `scripts/src/slot_queue.ts` の決定的関数 `planSlotAdmissions` で行う。Wave 収束の判定 `isWaveConverged` は Wave 構成の記録単位としての進行評価と Epic/Root 終了側の判定に用い、投入開始の前提とはしない
7. **子完了と親横断義務の分離**: 子 Issue の完了は当該子が負う必須完了条件の成立のみで判定し、親に残る横断義務の未完了を理由に条件を満たした子 Issue の終了を禁止しない。親の横断義務は Wave 収束・Epic/Root の最終終了時に評価する。子完了判定は `canCompleteChild`（親横断義務を入力に含まない）で行い、Epic/Root の最終終了判定は `canCloseEpic`（全子完了と親横断義務成立の両方を要求）で行う。同一モジュール `scripts/src/wave-gate.ts` の決定的関数であり、子の終了と親の終了が同じ経路の関数で分離判定される
8. **dispatch 入口での旧実行契約抑止**: orchestration の dispatch 入口で、影響する合意変更が下流消費成果物へ反映され読み戻しが確認されるまで、旧実行契約に基づく新規 dispatch を行わない。各対象の dispatch 起動の前に合意変更の反映・読み戻し確認状態を照合し、未確認の場合は `canDispatchNewExecution`（`scripts/src/wave-gate.ts`）が拒否した対象を dispatch 対象から外し、停止報告に反映する
9. **義務投影不完全・検証不能申告の停止伝播**: 子 Issue からの義務投影不完全・検証不能の申告は停止伝播として扱い、当該子の完了伝播を阻止する。申告子は `canCompleteChild` が完了を拒否し、依存先である子の `isDependencySatisfied` の blocker として後続子 Issue の投入も阻止する。必須条件の未達・未証明を Gate 全体の warn 等で通過させない。あわせて申告と受入の分離として、実行担当の合格申告（`ownRequiredConditionsMet`）は申告として扱い、受入側（case-close が正規完了条件から独立実行した受入評価）の結果（子は `acceptance`、Epic 自身は `epicAcceptance`）を完了伝播・最終終了判定の必須入力として取得し、`canCompleteChild`・`canCloseEpic` が申告と独立に消費する。受入評価の結果は case-close 受入評価（`close_mechanical_steps.ts` の final-acceptance-evaluation 報告 JSON）から取得して対象の実行観測レコードへ設定し、受入評価の結果が提供されていない子は `canCompleteChild` が acceptance-missing で完了を拒否し、`epicAcceptance` が未提供の場合は `canCloseEpic` が epic-acceptance-missing で最終終了を拒否する（未確認の拒否。合格申告だけで許可へ既定しない）。受入評価が拒否している子は申告が合格でも完了伝播させず（Wave クローズの進行停止、修正・再検証へ戻す。例外を投げず、黙って許可もしない）、受入評価が拒否している Epic は横断義務が成立していても最終終了しない。子は子の必須条件と子の受入評価で判定し、親の受入評価を子の完了判定に含めない（評価範囲の維持）
10. **HITL question のスキップ可能キュー**: orchestration 中の警告・確認・選択肢提示に由来する HITL question は、回答を要しない限りスキップ可能キューへ投入し、既定の安全側の挙動（警告の記録と継続、または当該対象のみの停止）で進行する。キューの内容は stage 境界または完了報告で一括提示する。投入・取り出しの決定的制御は `scripts/src/hitl_queue.ts` の `enqueueSkippable` / `drainSkippableQueue` で行う。人間に留保された判断の新規確定と、既存の安全境界が要求する操作承認を要する停止はキューの対象外とし、従来どおりブロッキングする（既存の停止契約は変更しない。キュー対象外の判定は case-auto Design「承認・HITL 境界」「HITL question のスキップ可能キュー」節）
11. **重複の実行時検出**: stage 3 の委譲前に同一 Wave 内の子 Issue 間で主な変更対象（子 Issue が実行単位として所有する宣言）の重複を検出し、一時直列化・変更対象の調整・merge 順序・衝突解消担当の判断に用いる。case-ready の重複前置検出の判断記録（競合リスク情報）を参照し、二重検査としない。主な変更対象が取得不能な子 Issue を含む場合は比較を省略せず検出不能として報告する。
    実 worktree と対象の正規比較基点を `scripts/src/git-state.ts` の `observeGitState` に渡し、committed / staged / unstaged / untracked / deleted / renamed の和集合を取得する。観測は `git diff --name-status -z --find-renames`（基点から HEAD、cached、unstaged）と `git ls-files --others --exclude-standard -z` を使い、rename の旧新両パスと空白・Unicode を保持する。結果を `scripts/src/sibling-changes.ts` の `detectSiblingIntersections` へ渡す。変更集合が取得不能な対象は変更なしと同視せず検出不能として報告し、検出不能が残存する間は交差の不存在を確定しない。宣言と実変更の両方を競合リスク情報として保持し、交差を意味的依存や Wave 分割へ自動変換しない。
12. **Wave 表現**: Wave 表現は子 Issue 数の上限を持たない（Epic サイズ上限のみ適用）。runtime 上の batch や一時直列化を Wave 分割として永続化しない
13. **段階派遣の single-flight 保護**: stage 3 の段階的派遣（case-ready 起動、子 Issue 起票を含む）は、同一 orchestration 対象（Epic / Wave 単位）ごとに single-flight とし、進行中の派遣が存在する場合、後行の派遣要求は新規派遣をブロックして既存派遣を再利用する。判断の正は case-auto Design「段階派遣の single-flight 保護」節で、本手順はその stage 3 実行手順である
    - **進行中派遣の検出**: 進行中派遣の有無は、当該 orchestration 対象（Epic / Wave 単位）に紐付く Issue 状態・実行記録から判定する。具体的には、Epic Issue 本文の実行構成表の状態、オープン子 Issue の存在、および対応する active task・委譲記録（bg task 状態、結果状態4次元の対象別記録）の突合で判定する。lock / queue / scheduler 方式や新規の同期機構を導入せず、既存の永続状態（Issue、実行記録）からの読取のみで判定する。この検出は派遣単位（Epic / Wave 単位の段階的派遣）の判断であり、共有 active Issue task 枠（前述 1〜5）の Issue 単位の実行枠管理を置き換えず、独立した実行枠も新設しない
    - **新規派遣のブロックと既存派遣の再利用**: 進行中派遣の存在を検出した場合、後行の派遣要求（同一 orchestration 対象への case-ready 起動、子 Issue 起票を含む再派遣）は新規派遣を発行せずブロックする。後行側は既存派遣の完了または状態確定を待機し、その結果（Issue/PR 番号、結果状態）を合流して次工程の入力とする。既存派遣の存在だけを理由に他対象の進行を停止せず、stage 全体の直列化を行わない（競合する共有書き込み部分のみの局所直列化の範囲で処理する）
    - **子 Issue 起票の冪等前置**: 子 Issue の新規作成は、作成前に既存オープン Issue の検索（重複検知）を前置する。検索は Epic Issue 本文の実行構成表と当該 Epic 配下のオープン Issue 一覧の突合で行い、同一内容・同一対象を識別する既存オープン Issue が存在する場合は新規起票を行わず、既存 Issue の再利用を優先する。既存 Issue が識別できない場合のみ新規起票する
    - **二重派遣検知時の是正フロー**: 二重派遣（同一対象への重複起動・重複子 Issue 起票）を検知した場合、後行インスタンスは先行インスタンスの最終状態（PR の有無、Issue 完了状態、commit・実行記録）を確認してから是正に着手する。重複して起票された子 Issue は対応を残存側へ集約して無力化した上でクローズし、先行インスタンスの実行結果（PR、commit、完了記録）を自動破棄しない。先行結果の破棄を伴う是正（rebase・削除等の実行結果喪失を伴う処理）は行わず、残存側に結果を引き継いで収束させる。是正の内容と対象は当該 orchestration 対象の実行記録（完了報告・停止報告）に記録する

14. **修復完了から再委託への接続**: blocked、failed、delegation-unavailable で結果確定した対象は、正規の修復と再開条件の充足を確認した上で、修復確認済みの観測状態（`repairReady`。`scripts/src/slot_queue.ts` の `planSlotAdmissions` が消費する対象観測状態の1フラグであり、新しい結果状態ではない）を付けて既存の投入判断へ接続する。修復確認のない対象の再投入は投入判断が `repair-not-confirmed` で拒否する（fail-closed）。修復確認済み対象は無関係な兄弟の実行・結果回収の状態を理由に再委譲の開始を後ろ倒しにしない（兄弟の結果回収は競合する共有書き込みの局所直列化の最小単位としてのみ扱い、投入判断の条件としない。横断補充は必須）。再委託でも二重起動防止（`already-active`、`already-completed` の既存拒否）と共有 active Issue task 枠の上限は維持する。修復完了の確認から再委譲の起動までの境界記録（対象識別子付きタイムスタンプまたは等価の bg task ID・Issue status 遷移記録）を対象別・stage 別観測証跡の記録形式へ含める

#### Wave 反復制御（case-auto 直接制御、stage 3 内部処理）

Epic execution_unit の Wave 反復は orchestration stage 3 の内部状態遷移処理であり、stage 4 の開始とみなさない（前述 orchestration stage モデル）。

- Epic Issue 本文読み取りのみ（書き込みは case-close 単一書き手、`POL-epic-tracking-single-writer`）
- 子Issue ごとのインライン case-run 実行は共有 active Issue task 枠（上限 5）で制御し、空き枠補充（横断必須・固定 batch 禁止）により起動を進行中に継続する（前述 stage 3 runtime 制御契約）
- 委譲 → case-close(#epic)
- 投入判定: 依存充足ゲート単独条件のスロット型キュー（前述 stage 3 runtime 制御契約 6〜12。依存充足判定 `isDependencySatisfied`、投入計画 `planSlotAdmissions`、収束判定 `isWaveConverged`〔Wave 構成の記録単位としての進行評価〕、子完了判定 `canCompleteChild`、義務投影不完全・検証不能申告の停止伝播、HITL question のスキップ可能キューを `scripts/src/wave-gate.ts`、`scripts/src/slot_queue.ts`、`scripts/src/hitl_queue.ts` の決定的関数で行う）
- blocked/ failed の扱い: Wave 収束には該当し得るが依存充足とはみなさない（当該対象を依存先に持つ子 Issue は投入しない）

#### 工程間の状態引き継ぎ

各工程の起動結果（Issue番号、PR番号）を次工程の入力として渡す。加えて以下を最終工程まで保持すること:

1. RU ファイルパス（case-ready の cleanup gate で検証する対象）
2. capture 対象情報（case-close 委譲の learning/intake capture で使用）

工程間の引き継ぎでは、構造化文脈（10意味）を次工程へ構造化して渡す。
形式と制約は `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎに従う（全文履歴や巨大な計画本文の複製を含めない、正規情報源の非代替、後工程の初期文脈利用と再確認の維持）。
構造化文脈の構成は保存結果のフィルタリング・再評価ではなく、完了結果（Issue/PR番号、pass/warn/fail）に意味の構造化を付与するものであるため、従来の引き継ぎ契約（完了結果のみを渡す、再評価しない）を変更しない。

#### 複数REQ対応

case-ready の確定結果から複数 REQ doc または scale:large を検出した場合、case-auto は確定済みの Issue 構造に従う（command 不変条件）。
case-open / case-ready から後工程への状態引き継ぎ時、複数 REQ doc の保存結果をフィルタリング・再評価なしでそのまま渡す（command 不変条件）。
Epic Issue 化の判定には関与しない（command 不変条件）。
case-open の判定結果に従う。

#### OU処理順序

- 必須依存で結合した execution_unit 群は順次（stage 内の局所直列化。OU の必須依存は case-auto 実行契約の直列化要因であり、OU 逐次処理は orchestration stage モデルを置き換えない）
- 必須依存のない execution_unit 群は並列（stage 開始時点で実行可能な全対象が起動時対象集合）
- stage 3 の共有 active Issue task 枠（上限 5）は Epic・Wave・Standard Issue を横断して単一所有する（前述 stage 3 runtime 制御契約。execution_unit 全体並列との混同に注意）

### Result

- 各工程の実行結果（Issue/PR番号、pass/warn/fail）
- orchestration stage 別結果・破棄回復記録（並列起動不能で停止した場合は起動試行履歴〔試行回数、起動成立数、最終成功起動時刻〕を含める。case-auto Design「工程別タイムスタンプ計測と対象別・stage 別観測証跡」節）
- 結果状態の4次元（工程結果 / artifact_action 適用結果 / 定義適用工程の完了状態 / OU ライフサイクル完了状態、warn 変換禁止）
- L1 タイムスタンプ内訳

### Evidence

- 各工程の起動結果（Issue/PR番号）、stage 別結果、L1 工程別タイムスタンプ、結果状態4次元の集約値

### Completion Verification

- 全工程の結果が4状態/結果状態4次元で受領済みであること。停止条件該当時は STEP-4（stop-and-decision-resolution）へ遷移していること

### Resume-Idempotency

- 各工程の durable state（Issue/PR、REQ/Decision/Design ファイル、Epic Issue 本文）から進捗を再構成する。現在 stage は stage cursor を新たな正規状態として保存せず、起動時対象集合と各対象の正規状態から最も早い未収束 stage として再構成し、完了済み対象を再実行せず単一対象を後続 stage へ先行させない（case-auto Design「ドラフト間並列実行モデル」。case-open 成功後は draft を読まない、command 不変条件）

## resume point

- `case_auto_started_at`、入力モード、工程順序
- 各工程の起動結果（Issue/PR番号）、RU パス、capture 対象情報
- L1 工程別タイムスタンプ、orchestration stage 別結果、対象別・stage 別の開始/完了観測証跡（対象識別子付きタイムスタンプまたは等価の bg task ID・Issue status 遷移記録）、修復完了の確認から再委託の起動までの境界記録（修復確認済み対象の再委託）
- 起動時対象集合の安定識別子（ローカル一時実行状態。draft / RU 削除後も対象集合を同一集合として識別し、削除だけを理由に対象を消失させない）
- bg task 状態、結果状態4次元

## 関連 STEP

- 前: なし（workflow 開始）
- 次: STEP-4（stop-and-decision-resolution、停止条件検出時）、STEP-8（conflict-resolution-and-reporting、完了時）

## 関連 Capability Skill

- `agentdev-workflow-orchestration`: orchestration 詳細プロトコル、bg task 破棄検知・状態別回復、Subagent 委譲プロトコル、capture 境界
- `agentdev-case-run-execution-adapter`: case-run 委譲契約（インライン実行時）
- `agentdev-git-worktree`: 並列実行安全ステージングプロシージャ
- `agentdev-epic-tracker`: Epic Issue 本文実行構成表の読取、および Case Issue 工程記録の取りまとめによる記録契機別の実行構成表状態反映の書き込み（per-Epic 排他制御・局所直列化の下で closing 書き込み〔case-close〕と直列化。詳細は同スキル references/epic-reflect-coordination.md）
- Custom Tool `agentdev_gh`: GitHub Issue/PR/comment/merge/close I/O
- `agentdev-project-extensions`: project extension 読込

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（GitHub Issue/PR/comment/merge/close は自走対象）
- 不変条件（委譲工程は各コマンド委譲契約に従い起動、case-run はインライン実行、委譲起動不能時は `delegation-unavailable` として報告）
- 不変条件（工程固有の詳細手順と case-auto 定義が矛盾する場合、工程固有処理は既存コマンド定義を優先）
- 不変条件（case-auto は Issue 階層決定ロジックを持たない、複数 REQ doc または scale:large の場合は case-open のルールに委譲）
- 不変条件（case-open / case-ready から後工程への状態引き継ぎ時、複数 REQ doc の保存結果をフィルタリングまたは再評価しない）
- 不変条件（Epic Wave 実行時、Wave 反復制御、依存充足済みの子Issue 選択、stage 3 共有 active Issue task 枠（上限 5）による空き枠補充・状態管理・再開時二重起動防止・依存充足ゲート単独条件のスロット型キュー投入（Wave 収束前提の撤廃）・委譲前重複実行時検出 を直接担当、case-run(#epic) への委譲は行わない（legacy 経路は廃止済み）、各子Issue ごとにインライン case-run、Wave 境界のクローズは case-close(#epic) に委譲）
- ガードレール（case-auto は独自の操作単位ステータス追跡を持たない、Epic Issue の実行構成表を使用、Epic Issue 本文の書き込みは case-close 単一書き手、case-auto は読み取るのみ）
- 不変条件（case-auto は操作単位キューの管理・制御のみを担い、OU 本文の抽出・変換・REQ 操作解釈を行わない）
- 不変条件（case-auto は orchestration pre-reader として case-open 前のみ req_draft を読み込み、case-ready 成功後は invalid post-case reader として req_draft を読まない、case-ready 成功後の停止・再開・完了処理は Issue と Epic だけで成立、クリーンアップ検証ゲートは stage 2（case-ready）の対象群収束後・stage 3 開始前に実行し評価対象を stage 2 を正常完了した対象に限定、独自の OU 状態管理を持たない）
- 不変条件（OU 間依存は queue dependency として扱い、依存関係があるだけでは Epic Issue 化しない）
- 不変条件（case-auto は Epic Issue 化の判定に関与しない、case-open の判定結果に従う）
- 不変条件（各工程の起動は工程別契約に従い、inputs に指定された情報のみを渡し、output_contract に指定された結果のみを受領）
- 不変条件（委譲工程の完了結果のみを親コンテキストに保持し、委譲工程内部の調査過程・中間ログ・読解メモを親コンテキストに累積しない。case-run インライン実行時のコンテキスト管理は harness 実行機構に属する、責務分界は harness 分離モデル Design 参照）
- 不変条件（case-auto の所有対象の限定。harness 実行機構との責務分界は harness 分離モデル Design 参照）
- 不変条件（subagent 委譲時の category 選定、事務的手続きには `unspecified-high` を推奨、`writing` category は執筆作業のみに限定）
- 不変条件（全ての subagent 委譲 prompt に MUST NOT DO セクションを必須、スコープ外作業を明示列挙）
- 不変条件（委譲 prompt に cleanup 権限〔draft・RU の削除権限等〕や工程の責務範囲に関する記述を含める場合、生成時に当該権限記述を対象工程の現行契約（draft・RU の削除は case-ready が所有する等、case-open / case-ready 実行契約）と突合し、旧契約に基づく文言を含んだまま委譲しない。突合は委譲 prompt 生成側（case-auto orchestration）の責務である）
- 不変条件（case-auto は orchestration stage 3 だけで case-run を並列起動し、stage 1・2・4 では case-run を並列起動しない。並列実行は必須であり、並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は停止理由「並列起動不能」と再開可能性を報告して停止する）
