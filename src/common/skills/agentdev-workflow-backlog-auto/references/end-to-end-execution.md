# STEP-7〜11: set-state 初期化、要件定義接続、実行接続、全体完了判定、リリース（end-to-end-execution）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md の制御平面（STEP 一覧）STEP-7, STEP-8, STEP-9, STEP-10, STEP-11 詳細である。
> 一気通貫実行（stage 4: 要件定義接続、stage 5: 実行接続、stage 6: 全体完了判定、stage 7: リリース）の接続制御、set-state 永続化契約、基準点確認手続、全体完了突合手続、リリース手順シーケンスと再開経路、公開操作の実行経路を提供する。
> 実行契約の正は一気通貫実行の REQ、版番号規則・リリース条件・公開操作の正はパッチリリース規則の Decision（accepted）である。本 reference はこれらを複製せず、接続手続のみを所有する。

## 目次

- STEP-8: stage 4: 要件定義接続
- 一式再開経路
- 分離先 reference
  - [set-state-initiation.md](set-state-initiation.md): set-state 永続化契約、STEP-7: set-state 初期化・基準点確定
  - [execution-and-completion.md](execution-and-completion.md): STEP-9: stage 5: 実行接続、STEP-10: stage 6: 全体完了判定
  - [release-stage.md](release-stage.md): STEP-11: stage 7: リリース（Purpose〜Procedure）
  - [release-verification.md](release-verification.md): STEP-11 の受理確認・公開・異常系、公開操作の実行経路

## set-state 永続化契約

詳細は [set-state-initiation.md](set-state-initiation.md) を参照。

## STEP-8: stage 4: 要件定義接続

### Purpose

一式 RU を単一の req-define 実行へ接続し、単一の要件doc に確定する。工程内部の手続き（壁打ち対話、Decision 判断、ドラフト生成）は `agentdev-workflow-req-define` が正規の処理主体である。

### Input Resolution

1. SSoT 再構成: set-state の義務スナップショットと対応表、`.agentdev/backlog/req-units/` の一式 RU 実ファイル
2. identifier 保持: 一式識別子
3. 最小 scalar: stage 4 の開始時刻、終了時刻、結果状態
4. runtime artifact: 要件doc（draft）

### Preconditions

- STEP-7 で set-state が作成され基準点が確定している（再開時は set-state から復元）
- stage 4 が未完了と判定されている（要件doc 確定済みの場合は STEP-9 へ）

### Procedure

`agentdev-workflow-req-define` を権威情報源として req-define を1回だけ実行する。入力は一式 RU の明示列挙である（引数なし全件処理を用いない）。

- req-define 自体の壁打ち・承認境界は req-define 側の所有として維持する。本接続は req-define の壁打ちを保存する接続であり、自動化しない
- 複数 RU の統合・分割は operation_units 構造で表現する（複数の要件doc を生成しない）
- req-define の壁打ちで利用者が一式の複数要件docへの分割を判断した場合、当該判断を一式の構成変更（再スコープ）として set-state の対応表に記録する。分割後の各一式はそれぞれ独立した一気通貫ライフサイクル（基準点確定から）で扱う。現在の実行は、判断に含まれる対応する一式の処理のみを継続する
- req-define が blocked / failed の場合は stage 5 以降を開始せず、set-state に進捗を記録して STEP-6 へ（停止報告）

要件doc が確定した場合、set-state の対応表に RU・要件doc・operation_units の対応を追記し、進捗を要件定義済みへ更新する。

### Result

- 単一要件doc の確定、set-state 対応表の更新
- stage 4 実行結果（正常完了 / blocked / failed / 再スコープ記録）

### Evidence

- 確定した要件doc のパス、set-state 対応表の更新内容、blocked / failed 時はその理由、分割判断時は再スコープの記録

### Completion Verification

- 一式全体が単一の req-define 実行で処理されていること（個別ドラフトごとの複数起動が存在しないこと）
- 要件doc 確定後に set-state の対応表が更新されていること

### Resume-Idempotency

- 再開時は set-state の進捗と要件doc の実在から stage 4 の完了を判定し、完了済みの場合は req-define を再実行しない

## STEP-9: stage 5: 実行接続

詳細は [execution-and-completion.md](execution-and-completion.md) を参照（STEP-9、STEP-10）。

## STEP-11: stage 7: リリース

詳細は [release-stage.md](release-stage.md)・[release-verification.md](release-verification.md) を参照。

## 公開操作の実行経路

詳細は [release-verification.md](release-verification.md) を参照。

## 異常系の取扱い（対象なし・初期状態・公開不能）

詳細は [release-verification.md](release-verification.md) を参照。

## 一式再開経路

- stage 4〜7 のいずれで中断しても、backlog-auto 再実行により set-state から同じ一式の対象と進捗を復元し、未完了部分から再開する
- 完遂済み Case を検出した場合、全体完了判定（stage 6）以降の段階から再開する。実装を再実行しない
- stage 5 の実行中断は case-auto 単独の再開入口契約（Root Case 指定の再開）でも再開できる。case-auto 単独の再開入口契約は変更しない。case-auto は 1工程1セッション Handoff に従い工程境界ごとにセッションを終了し、次工程は新しいセッションで再起動する（初回は確定した要件doc、2回目以降は同一の Root Case を再開入口として明示する）。工程境界ごとの再起動は複数起動に計上しない
- 停止報告には case-auto 単独の再開入口に加えて一式再開経路（backlog-auto 再実行）を併記する
