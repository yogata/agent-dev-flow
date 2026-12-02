# STEP-3: orchestration 実行（その3）

> 本 reference は references/input-resolution-and-orchestration.md「STEP-3」の詳細実装の分割パート（その3・全4パート）である。
> 他のパートは references/input-resolution-and-orchestration.md の目次から参照する。

前パートは [step3-orchestration-2.md](step3-orchestration-2.md)、続きは [step3-orchestration-4.md](step3-orchestration-4.md) を参照する。以下、続きから。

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