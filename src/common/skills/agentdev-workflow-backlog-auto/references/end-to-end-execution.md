# STEP-7〜10: set-state 初期化、要件定義接続、実行接続、全体完了判定（end-to-end-execution）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md の制御平面（STEP 一覧）STEP-7, STEP-8, STEP-9, STEP-10 詳細である。
> 一気通貫実行（stage 4: 要件定義接続、stage 5: 実行接続、stage 6: 全体完了判定）の接続制御、set-state 永続化契約、基準点確認手続、全体完了突合手続、一式再開経路、STEP 間の依存と分岐、再開プロトコル、ハンドオフを提供する。
> 一式の実行契約と、版番号規則・リリース条件・公開操作の正（パッチリリース規則、accepted）は、要件領域と Decision 領域（`agentdev-req-file-manager` と `agentdev-decision-file-manager` が公開契約で宣言する保存先）に保存され、本 reference はこれらを複製せず接続手続のみを所有する。
> STEP-11（stage 7: リリース）の詳細は [release-stage.md](release-stage.md) を参照する。

## 目次

- set-state 永続化契約
- STEP-7: set-state 初期化・基準点確定
- STEP-8: stage 4: 要件定義接続
- STEP-9: stage 5: 実行接続
- STEP-10: stage 6: 全体完了判定
- 一式再開経路
- STEP 間の依存と分岐
- 再開プロトコル
- 工程・投入境界のチェックポイントとハンドオフ

## set-state 永続化契約

### 配置

- set-state は `.agentdev/backlog/runs/<一式識別子>/set-state.json` に配置する
- `.agentdev/` 配下でありながら req-units と draft の配置外とする。ドラフト残存・RU 残存を検証するクリーンアップ検証ゲートの対象外である
- 全体完了とリリース完了まで保持する。リリース完了後の削除可否は結果報告に記録する

### 形式

set-state は次の要素を記録する。

| 要素 | 内容 |
|---|---|
| 一式識別子 | 実行開始時刻（JST）由来の一意 ID。分割時は後継一式に新しい一式識別子を発行し、対応表に旧新対応を記録する |
| 義務スナップショット | 元 RU 一式の必須の要求と受け入れ義務のスナップショット（RU 本文から抽出）。完了突合の正の一つである |
| 対応表 | RU・要件doc・operation_unit・実行単位（Case Issue / Issue / Epic）の対応（統合・分割を含む）。統合・分割後も元の要求と後続対象の対応を維持する |
| 基準点情報 | 実行開始時に確定した最後の正式リリース（版番号、タグ名、タグ対象コミット）と開始コミット ID |
| 進捗 | stage 別の完了状態（stage 4: 要件定義済み、stage 5: 実行済み、stage 6: 完遂判定済み、stage 7: リリース状態） |
| リリース状態 | 未着手／基準点確定済み／保留理由（リリース条件・権限・公開途中失敗の区別と内容）／完了（版番号、タグ名、対象コミット、公開成果物の確認情報、公開実行形態。公開実行形態は workflow 実行／代行／利用者手動の3区分で区別して記録し、workflow 実行の場合は承認根拠（承認した HITL 質問 ID・回答の記録参照）を含める） |

### evidence ファイルの保存

捕捉した標準出力を保存する evidence ファイルの拡張子は .txt 等、出力形式に対応するものとする。

### 単一書き手規則

- set-state への書込みは同一 backlog-auto 実行に限定する
- backlog-auto の二重起動に対しては既存の single-flight 保護に準じて排除する。進行中の実行を示す set-state（完了か保留か中断を確定できない状態）を検出した後行起動は、新規実行を開始せず既存実行の状態確認と再開（`/agentdev/backlog-auto` 再実行の案内）へ切り替える
- 完遂判定と最終報告の所有は一気通貫実行の実行契約である。整理サイクルの完了扱いと分離する

## STEP-7: set-state 初期化・基準点確定

### Purpose

承認確定した RU 一式を一式として set-state に登録し、実行前の基準点（最後の正式リリースと開始コミット ID）を確定する。

### Input Resolution

1. SSoT 再構成: `.agentdev/backlog/req-units/` の承認確定 RU 一式（当該 backlog-auto 実行の backlog-review が生成した RU。実行前から存在した無関係 RU を含まない）、set-state 実ファイル（再開時）
2. identifier 保持: 一式識別子
3. 最小 scalar: 基準点情報（最後の正式リリース、開始コミット ID）
4. runtime artifact: set-state

### Preconditions

- stage 3（backlog-review）が正常完了し、承認確定 RU 一式が存在する（0 件の場合は STEP-6 へ。対象なし報告）
- 基準点が未確定である（再開時は既存 set-state の基準点情報を再利用する）

### Procedure

基準点確認手続に従い基準点を確定し、set-state を作成する。

基準点確認手続:

1. 正式 SemVer タグの列挙: リポジトリのタグから正式 SemVer タグのみを列挙する（rc タグ、非 SemVer のベースラインタグは基準から除外する）
2. 祖先到達判定: リリース対象となりうるコミット（開始時点では現行 main HEAD）から到達可能な正式タグに限定する
3. 最大版算出: 到達可能な正式タグのうち最大版を SemVer 順序比較（major.minor.patch の数値比較。辞書式比較を用いない）で算出する
4. 到達可能 0 件の取扱い: 正式タグが存在するが到達可能なものが 0 件の場合は、既存正式タグとの方針（版番号後退の回避を含む）を利用者判断に求めて停止する。初期バージョン番号の自動決定は行わない
5. 初期状態の取扱い: 正式なバージョン基準が存在せず、対象プロジェクトの採用済み初期バージョン規則も確認できない場合は、実行開始前の基準点確定時に停止し、利用者に初期バージョンの判断を求める
6. 開始コミット ID の記録: 現行 main HEAD のコミット ID を開始コミット ID として set-state に記録する

set-state の作成は義務スナップショットと対応表の初期登録を含む。

- 義務スナップショット: 元 RU 一式の必須の要求と受け入れ義務を RU 本文から抽出して登録する。完了突合まで RU 削除の影響を受けない（RU・要件doc の削除契約は変更しない）
- 対応表: 初期状態では RU →（未確定）の対応のみ。stage 4 以降で要件doc・operation_unit・実行単位の対応を追記する

基準点確定不能（初期状態・到達不能正式タグ）の場合は stage 4〜7 を開始せず、停止理由と利用者判断要求を報告して STEP-6 へ進む。

### Result

- set-state の作成（一式識別子、義務スナップショット、対応表、基準点情報、進捗初期状態）
- 基準点確定結果（最後の正式リリースと開始コミット ID）または基準点確定不能の停止

### Evidence

- set-state のパスと基準点情報の値、列挙した正式タグ一覧と到達判定の根拠

### Completion Verification

- 基準点が確定できた場合のみ set-state に基準点情報が記録されていること
- 基準点確定不能の場合に stage 4〜7 が開始されていないこと

### Resume-Idempotency

- 再開時は既存 set-state の基準点情報を再利用し、基準点確認手続を再実行しない。set-state 不在で進行痕跡がある場合は基準点確認手続から再実行する（確定不能工程は未完了扱い）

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

突合の正は set-state の義務スナップショットと対応表であり、RU・要件doc が削除済みでも突合は set-state から復元して実行する。完了判定と最終報告は一気通貫実行の実行契約が所有し、backlog 整理サイクルの完了扱い・全体報告とは分離する。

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

## 一式再開経路

- stage 4〜7 のいずれで中断しても、backlog-auto 再実行により set-state から同じ一式の対象と進捗を復元し、未完了部分から再開する
- 完遂済み Case を検出した場合、全体完了判定（stage 6）以降の段階から再開する。実装を再実行しない
- stage 5 の実行中断は case-auto 単独の再開入口契約（Root Case 指定の再開）でも再開できる。case-auto 単独の再開入口契約は変更しない。case-auto は 1工程1セッション Handoff に従い工程境界ごとにセッションを終了し、次工程は新しいセッションで再起動する（初回は確定した要件doc、2回目以降は同一の Root Case を再開入口として明示する）。工程境界ごとの再起動は複数起動に計上しない
- 停止報告には case-auto 単独の再開入口に加えて一式再開経路（backlog-auto 再実行）を併記する

## STEP 間の依存と分岐

- **正常経路（一気通貫）**: STEP-1 → STEP-2 → STEP-3 → STEP-4 → STEP-5 →（一式 RU あり）→ STEP-7 → STEP-8 → STEP-9 → STEP-10 → STEP-11 → STEP-6
- **stage 1 停止・合流判定不合格経路**: inspect-docs・系統の blocked / failed / 未完了残存 → 下流・backlog-review 非開始で STEP-6
- **基準点確定不能経路**: stage 4〜7 非開始で STEP-6
- **一式分割経路**: req-define の壁打ちで分割が判断された → 分割判断を set-state に記録し、分割後の各一式は独立した一気通貫ライフサイクル（基準点確定から）で扱う
- **実行停止経路**: case-auto が blocked / failed → STEP-10 以降非開始で STEP-6（停止報告には case-auto 単独の再開入口と一式再開経路（backlog-auto 再実行）を併記）
- **完遂不成立経路**: 突合不成立 → 完遂とせず STEP-6
- **リリース保留経路**: STEP-11 でリリース条件・公開権限が不成立、またはリリース前全試験確認で全試験未実施・対象コミット不一致・不合格・証拠不足・実行不能が検出された場合 → タグ・リリースを作成せず「完遂済み・リリース保留（理由記録）」として STEP-6 へ（報告）
- **公開途中失敗経路**: 公開途中の失敗・中断 → 既存結果を読み戻して報告

## 再開プロトコル

- 再開点は永続状態から再構成する: `backlog_auto_started_at`、promoted 残存・`RU-*.md`、stage 4〜7 の set-state
- 完了済み工程を重複実行せず、未完了工程を完了済みと誤認しない。確定不能な工程は未完了として扱う
- RU 生成後・要件定義後・Issue 生成後・実行中のいずれで中断しても、set-state から同じ一式の対象と進捗を復元し、未完了部分から再開する。stage 5 の実行再開は case-auto 単独の再開入口契約（Root Case 指定の再開）を利用する
- **一式再開**: STEP-7〜11 の中断時は set-state から同じ一式の対象と進捗を復元し、未完了部分から再開する
- backlog-auto の再実行は set-state から完遂済み Case を検出し、全体完了判定（stage 6）以降の段階から再開する。実装を再実行しない
- 停止報告に再開点と次コマンドを明示し、会話記憶に依存しない

## 工程・投入境界のチェックポイントとハンドオフ

- inspect/promote 収束後（STEP-3/4）、backlog-review/RU 生成後（STEP-5）、req-define 完了後（STEP-8）、case-auto バッチ投入後（STEP-9）の各工程境界で、成立した永続状態に対応するハンドオフを出力できる
- ハンドオフには、入力集合または一式識別子、成立を裏付ける既存ファイルと set-state（作成済みの場合）、git の参照、関連 Issue/PR 番号、既存の再開入口を含める。子の詳細は「親セッション向け委譲結果サマリ」から必要な範囲だけ参照する
- 新規セッションでは既存の証拠と正規状態を突合し、未完了部分のみを冪等に継続する。昇格の合流、承認、一式完了判定、リリース条件を保ち、通常の一回起動に手動コマンド入力を追加しない
- チェックポイントは終了済みの証拠でも、新しい工程状態の原本でもない
