# STEP-9/10: 実行接続・全体完了判定（execution-and-completion）

> 本 reference は references/end-to-end-execution.md「STEP-9: stage 5: 実行接続」「STEP-10: stage 6: 全体完了判定」の詳細実装である。

## STEP-9: stage 5: 実行接続

### Purpose

確定した要件doc を明示指定した case-auto 実行へ接続する。case-auto は 1工程1セッション Handoff に従い工程境界ごとにセッションを終了するため、本接続は工程境界ごとの新規セッション再起動を管理する。実行内部の手続き（case-open〜case-close、並列実行制御、再開制御）は `agentdev-workflow-case-auto` が正規の処理主体である。

### Input Resolution

1. SSoT 再構成: set-state の対応表（要件doc パス、実行単位）、確定済み要件doc 実ファイル
2. identifier 保持: 一式識別子
3. 最小 scalar: stage 5 の開始時刻、終了時刻、結果状態
4. runtime artifact: なし（実行内部の過程は case-auto 側の durable state が所有）

### Preconditions

- STEP-8 で単一要件doc が確定している
- stage 5 が未完了と判定されている（実行完了済みの場合は STEP-10 へ）

### Procedure

確定した要件doc を明示指定して case-auto を起動する（初回起動）。各工程境界で case-auto の引き継ぎ報告（次工程名・再開入口を含む）を受領し、次工程を新しいセッションで再起動する（2回目以降は Root Case を再開入口として明示する）。最終境界（case-close）の完了報告または停止報告を受領するまで繰り返す。

- 一式から複数の独立した実行可能 Issue が生じた場合の並列実行は、case-auto 側の既存の共有 active Issue task 上限と横断補充に従う。一式を複数グループへ分断して先行グループの全完了を待つ逐次化を行わない
- 本接続は一式（ドラフト）単位の並ぶ複数 case-auto 起動を用いない。工程境界ごとの再起動は複数起動に計上しない
- case-auto が blocked / failed の場合は stage 6 以降を開始せず、set-state に進捗を記録して STEP-6 へ（停止報告）。停止報告には case-auto 単独の再開入口（Root Case 指定の再開）に加えて一式再開経路（backlog-auto 再実行）を併記する
- case-auto の最終境界（case-close）の完了報告（全 Issue の完了、中断なし）を受領した場合、set-state の進捗を実行済みへ更新する。実行単位（Case Issue / Issue / Epic）を対応表へ追記する
  更新前に、対応表の対象 Case・PR と Git / Local の実状態、case-auto の受入・終了記録を照合する。通知だけでは実行済みにせず、通知が失われても保存済みの成果を回収する。内部の再開点判定は case-auto に保持し、backlog-auto に複製しない。

### Result

- case-auto 実行（工程境界ごとの再起動を含む）の完了または停止、set-state 進捗・対応表の更新

### Evidence

- case-auto 実行の工程境界ごとの引き継ぎ報告（次工程名・再開入口を含む）と最終境界（case-close）の完了報告（実行単位一覧）、blocked / failed 時はその理由と再開入口

### Completion Verification

- 一式が単一の Root Case へ写像されていること（個別ドラフトごとの複数 case-auto 起動が存在しないこと。工程境界ごとの再起動は複数起動に計上しない）
- case-auto 完了後に set-state の進捗が更新されていること

### Resume-Idempotency

- 中断時の再開は case-auto 単独の再開入口契約（Root Case 指定の再開）を利用する。本 STEP は実行の起動と結果受領のみを管理し、実行内部の再開点を再構成しない。再開時は set-state から実行未完了を判定し、case-auto の再開を Root Case を再開入口とする新規セッションで再接続する。工程境界ごとの再起動は複数回の再起動として数えず、再接続は未完了の接続に対して1回とする

## STEP-10: stage 6: 全体完了判定

### Purpose

set-state の義務スナップショットと対応表を正として、要件定義・実行対象・検証結果の突合により一式全体の完遂を判定する。

### Input Resolution

1. SSoT 再構成: set-state（義務スナップショット、対応表、進捗）、確定済み要件doc、実行単位の完了状態と検証証跡
2. identifier 保持: 一式識別子
3. 最小 scalar: 完遂判定結果（完遂 / 未完遂）
4. runtime artifact: なし

### Preconditions

- stage 5 が完了している、または再開時に set-state から実行済みと確定している

### Procedure

全体完了突合手続に従い突合を実行する。

全体完了突合手続:

1. 義務の対応確認: 義務スナップショットの各必須要求・受け入れ義務が、確定済み要件doc の要求行と実行対象（実行単位）に過不足なく対応していることを対応表で確認する。統合・分割後も元の要求と後続対象の対応が維持されていることを含める
2. 検証結果の成立確認: 実行単位の検証証跡（品質ゲート、test strategy 項目の検証結果等）が、義務に対応する必要な範囲ですべて成立していることを確認する
3. 判定: 1 と 2 がともに成立する場合にのみ一式全体の完遂と判定する。個別の Issue 終了・PR merge のみで完遂としない
4. 未成立時: 不足する義務対応または検証結果を特定し、完遂とせず報告する（不足内容と再開経路を含める）

突合の正は set-state の義務スナップショットと対応表であり、RU・要件doc が削除済みでも突合は set-state から復元して実行する。完了判定と最終報告は一気通貫実行の REQ が所有し、backlog 整理サイクルの完了扱い・全体報告とは分離する。

完遂と判定した場合、set-state の進捗を完遂判定済みへ更新する。未成立の場合は STEP-6 へ（全体完遂不成立の報告。全体完了として扱わない）。

### Result

- 完遂 / 未完遂の判定と根拠、set-state 進捗の更新

### Evidence

- 突合結果（義務ごとの対応、検証結果の成立一覧）、未成立時は不足内容

### Completion Verification

- 義務・検証結果が過不足なく対応した場合のみ完遂と判定されていること
- Issue 数の一致、PR merge 状態のみで完遂と判定していないこと

### Resume-Idempotency

- 突合は set-state と実行単位の完了状態から再実行可能であり、副作用を持たない。完遂判定済みの set-state が存在する場合は突合を再実行せず STEP-11 へ進む
