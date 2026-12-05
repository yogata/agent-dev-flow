# STEP-3: orchestration 実行（その1）

> 本 reference は references/input-resolution-and-orchestration.md「STEP-3」の詳細実装の分割パート（その1・全4パート）である。
> 他のパートは references/input-resolution-and-orchestration.md の目次から参照する。

続きは [step3-orchestration-2.md](step3-orchestration-2.md) を参照する。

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

実行モデル原則、工程別契約（case-open / case-ready / case-revise の委譲、case-run インライン実行、case-close の委譲）、QG-1〜QG-4 の継承、タイムスタンプ計測（L1）、インライン実行時のコンテキスト管理、結果状態の4次元集約、case-ready 完了後のクリーンアップ検証ゲート、Wave 反復制御、OU 処理順序、委譲起動判定（delegation-unavailable 停止条件）、Subagent 委譲プロトコル（category 選定ガイドライン、MUST NOT DO 必須化）、orchestration stage モデル、子 task bg task 破棄検知時の回復（3状態分類、ライフサイクル分離）の各詳細は `agentdev-workflow-case-run` の公開知識節（「case-run オーケストレーション知識」「実行担当委譲契約（外部実行アダプター）」）、`agentdev-git-worktree`、各対応 skill を参照。
case-run インライン実行時も case-run.md を authoritative source として読み込む。

case-auto は各工程の結果に基づいて、正規の永続状態への確定と引き継ぎ報告を経てセッションを終了し、次工程を新しいセッションで進めるか停止条件（STEP-4）を判定する。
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
bg task 破棄検知時の3状態回復は `agentdev-workflow-case-run` の公開知識節「case-run オーケストレーション知識」参照。
