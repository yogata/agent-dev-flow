# STEP-8: 完了報告（後半）

> 本 reference は references/conflict-resolution-and-reporting.md「STEP-8」の詳細実装の後半である。
> 前半は [completion-report-procedure.md](completion-report-procedure.md) を参照する。

前半は [completion-report-procedure.md](completion-report-procedure.md) を参照する。以下、Procedure の続きから。

- **Epic/Root の終了報告**: Epic/Root の終了報告は全子完了と親横断義務成立の両方が確定した場合のみ行う（`canCloseEpic` の判定結果を報告の前提とする）。Epic 自身の受入評価（`epicAcceptance`）が未提供（epic-acceptance-missing）または拒否の場合は横断義務が成立していても終了扱いで報告せず、未確定・未成立義務と再開条件を停止報告へ含める
- **成果確定と記録完了の区別**: 成果の確定（PR マージ、Issue クローズ等）と記録・終了処理の完了の区別（`completionState` 区分、`buildRecoveryPlan`）に加え、必須未達・親横断義務未成立の存在は成果確定の扱いを行わない（`outcome-finalized-records-incomplete` に含めず、終了処理未完了として扱う）

完了報告には以下を含める（停止時フォーマットを含む）。

- **停止理由分類**: STEP-4 経由（10分類。正は case-auto command Design「停止理由分類」節）。infra-transient（ツール基盤故障）が停止種別の判定条件を満たした場合は Case 失敗（blocked / failed）と区別して分類と回復経路を併記する（分類一覧の値ではなく、判定条件と回復経路の正は case-auto command Design「infra-transient（ツール基盤故障）停止分類」節）。adversarial-review 由来の user-decision-required は停止伝播に付随する報告として併記する（分類一覧の値ではない）
- **HITL question の一括提示**: orchestration 中にスキップ可能キューへ投入された警告・確認・選択肢提示を、完了報告（または最後の stage 境界）で一括提示する。投入順を保持し、既定の安全側の挙動とともに提示する（取り出しは `scripts/src/hitl_queue.ts` の `drainSkippableQueue`）。人間に留保された判断の新規確定と、既存の安全境界が要求する操作承認を要する停止はキューに含めず、従来どおりブロッキング停止として報告する
- **開始時刻・終了時刻・所要時間**: 人間が読みやすい形式
- **工程別タイムスタンプ内訳（L1）**: case-open / case-ready / case-run / case-close（例外経路時は case-revise を含む）、スキップした工程は除外可、case-run の L2 内訳は case-run result から読み取って含める
- **対象別・stage 別の開始/完了観測証跡**: 各 orchestration stage における対象別の開始/完了を観測可能にするため、L1 タイムスタンプを対象別拡張（対象識別子付きの開始/完了時刻）で記録するか、等価の bg task ID と Issue status 遷移記録（pending → running → completed / blocked / failed / pending 戻しの遷移）を保持する。並列実行が逐次処理へ退化していないこと、stage 間の全対象収束（fan-in）前に次 stage が先行開始していないことの判定、および完了報告の stage 別集約は、この観測証跡に基づいて行う
- **インライン実行の記録**: case-run をインライン実行した旨
- **orchestration stage 別結果・破棄回復記録**:
  - stage 1 case-open（例外経路時は case-revise を含む）/ stage 2 case-ready / stage 3 case-run / stage 4 case-close の各対象別結果
  - 並列起動不能で停止した場合は起動試行履歴（試行回数、起動成立数、最終成功起動時刻）を含める（case-auto Design「停止理由分類」節）
  - bg task 破棄を検知して回復した場合は状態区分と回復結果
- **結果状態の4次元報告**:
  - (1) 工程結果 pass/warn/fail
  - (2) artifact_action 適用結果 applied/skipped/failed/no-op
  - (3) 定義適用工程の完了状態: 定義適用完了・警告付き工程完了・定義適用未完了
  - (4) OU ライフサイクル完了状態: Issue 作成・PR 作成・PR マージ・Issue クローズ の各完了/未完了
  - **warn を pass へ変換して集約しない**
  - **Phase 0 成功と OU 完了は別々に報告**

#### OU処理ループ

Standard flow の case-close（stage 4）完了後に未処理 OU が残存する場合は次 OU の処理を STEP-3 から開始（全 OU 処理完了時のみ全体完了報告）。
起動時対象集合は case-ready が確定した全 execution_unit であり、OU の必須依存は stage 内の直列化要因である（case-auto 実行契約。STEP-3 orchestration stage モデル参照）。OU 逐次処理は orchestration stage モデルを置き換えない。

### Result

- 完了報告出力（停止時フォーマットを含む）
- L1 タイムスタンプ、4次元集約、OU処理ループ状態、tmp/ 残存確認結果

### Evidence

- 完了報告出力（停止理由分類、タイムスタンプ内訳、stage 別結果、結果状態4次元、OU処理ループ状態、tmp/ 残存確認結果）。停止時は集約報告（完了済み/進行中/未実行/観測不能、次コマンド）と取りまとめ経路の反映状態（applied / retry / verifyFirst / pending 別の対象一覧、completionState 区分）を含める

### Completion Verification

- warn を pass へ変換せず集約していること。Phase 0 成功と OU 完了を別々に報告していること。Epic Issue 本文の実行構成表から読み取りのみで書き込んでいないこと（Epic テーブル単一書き手制約）。当該実行で `.agentdev/tmp/` に作成した一時ファイルが残存していないこと（残存時は対応結果を報告済みであること）。停止時は完了済み/進行中/未実行が集約され、次コマンドが報告されていること。観測不能対象が観測不能として明示されていること。反映面ごとに部分成功が区別され、読み戻し未確認対象が再試行対象に含まれていないこと（重複投稿防止）。成果の確定と記録・終了処理の完了が区別して報告されていること

### Resume-Idempotency

- 報告のみで副作用を持たない。停止時は完了済み OU・進行中 OU・未実行 OU・再開可能な次コマンドを durable state（Issue/Epic）から再構成して報告する。取りまとめ経路の集約・計画関数は現行観測のみに依存する純関数であり、再開時は durable state から再構成した最新観測を与えて再計画する（停止時の集約・計画の再利用による旧条件継続をしない）。読み戻し未確認対象を再送せず、不足確認済み対象のみを再試行するため、回復の再実行は冪等である
