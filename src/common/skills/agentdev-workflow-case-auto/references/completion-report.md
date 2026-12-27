# case-auto の完了報告（completion-report）

STEP-8 の報告契約。停止理由分類と集約の生成経路は SKILL.md「停止時集約報告と完了報告」節を参照する。

## 報告の契約

- 最終工程（case-close 委譲）の完了報告をそのまま出力する。完了報告は stage 4 の終了時に出し、工程境界の引き継ぎ報告を完了報告で代替しない。Epic Issue を伴う Wave 反復実行時は、完了・blocked・failed 子Issue 一覧を Epic Issue 本文実行構成表から読み取りのみで含める（case-auto は再試行の pending 戻しを除き書き込まない）。
- warn を pass へ変換して集約しない。定義適用完了と OU 完了は別々に報告する。成果の確定（PR マージ、Issue クローズ等）と記録・終了処理の完了（`completionState` 区分）を区別して報告する。

## 完了報告経路での必須未達・親横断義務の取り扱い

報告対象を整形する過程で、必須条件の未達・未証明を warn 等へ緩和せず、未達の隠蔽・言い換えを行わない。各子 Issue の完了は当該子の必須完了条件の成立のみで報告し、親横断義務の未完了を混在させない（判定は `scripts/src/wave-gate.ts` の `canCompleteChild`）。Epic/Root の終了報告は全子完了と親横断義務成立の両方が確定した場合のみ行い（`canCloseEpic`）、Epic 自身の受入評価（`epicAcceptance`）が未提供または拒否の場合は終了扱いで報告せず、未確定義務と再開条件を停止報告へ含める。受入評価が未提供の子（acceptance-missing）と拒否している子は完了報告へ含めず、修正・再検証へ戻す対象として報告する。

## 停止時集約報告

集約は `scripts/src/records-report.ts`（`aggregateUnits` / `buildStopReport` / `formatStopReport`）で行い、対象群を完了済み / 進行中 / 未実行に分類する。観測不能な対象は進行中に含めず明示し、後続不能確定（blocked / failed / delegation-unavailable）の対象は完了済みに含めず、確定結果を対象行に明示する。再開に必要な次コマンドと再開点を含め、出力は停止時の記録コメントとして残し、会話記憶に依存しない。再開時は durable state から再構成した最新観測を与え、停止時の集約を再利用して旧条件で継続しない。

## 取りまとめ経路（反映・読み戻し確認・引き渡し・未反映回復）

記録契機（着手、引き渡し、停止、再開、判断変更、完了）ごとに実行する。反映面（Case Issue 本文 / コメント / Epic 本文）は独立して管理し、部分成功を区別する。`planApply` が 4 区分（applied / retry / verifyFirst / pending）を返し、pending を Custom Tool 経由で反映する。Epic 本文面は書込み経路の正規所有に接合し、書込み経路を複製しない。反映後に対象面を読み戻し部分成功を確定し、verifyFirst は読み戻し完了まで再試行対象に含めず（重複投稿防止）、retry のみ再試行し、applied は再送しない。工程境界では未反映の有無を引き継ぎ報告へ渡し、未反映の重要条件に基づく新作業開始を行わない。未反映の回復は `buildRecoveryPlan` が回復計画を生成し、回復用のローカル記録は未反映内容と識別情報に限定し、第二の恒久状態源として扱わない。成果確定済みでも記録未完了の場合は終了処理を未完了として扱う。

tmp/ 残存確認: 当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存を確認し、回収の対象は削除を試みる。削除できなかったものと対象外のものを完了報告の未処理事項として一覧で含め、一時ファイルの残存と削除失敗を完了扱いの拒否の理由にしない。一覧のパスは Issue/PR の本文とコメントへ転記しない。

## 完了報告に含める要素

- 停止理由分類（10分類）。adversarial-review 由来の user-decision-required は停止伝播に付随する報告として併記する
- HITL question の一括提示（取り出しは `scripts/src/hitl_queue.ts` の `drainSkippableQueue`）
- 開始時刻・終了時刻・所要時間、工程別タイムスタンプ内訳（L1: case-open / case-ready / case-run / case-close。例外経路時は case-revise を含む。case-run の L2 内訳は case-run result から読み取る）
- 対象別・stage 別の開始/完了観測証跡（対象識別子付きタイムスタンプまたは等価の bg task ID と Issue status 遷移記録）
- インライン実行の記録と stage 別結果・破棄回復記録（並列起動不能時の起動試行履歴、bg task 破棄検知時の状態区分と回復結果）
- 結果状態の4次元報告: (1) 工程結果 pass/warn/fail、(2) artifact_action 適用結果 applied/skipped/failed/no-op、(3) 定義適用工程の完了状態、(4) OU ライフサイクル完了状態（Issue 作成・PR 作成・PR マージ・Issue クローズ）。完了経路が `verify` の OU では、PR 作成と PR マージを非適用として報告し、非適用を未完了に数えない。非適用は報告の区分としてのみ使い、品質ゲートや検証の必須項目を減らさない。

case-close（stage 4）完了後に未処理 OU が残存する場合は次 OU の処理を STEP-3 から開始し、全 OU 処理完了時のみ全体完了報告を出す（OU処理ループ）。
