# orchestration stage モデルへの復帰と並列委譲の回復（stage-return-and-parallel-recovery）

> 本 reference は `agentdev-workflow-orchestration` references `case-auto-recovery.md` の「orchestration stage モデルへの復帰（接続規則）」以降の節である。stage モデルへの復帰、対象別 stage 進行度再構成規則、並列委譲の bg task 破棄回復、Epic Wave 並列委譲への拡張可能性を提供する。

## orchestration stage モデルへの復帰（接続規則）

本回復プロトコルは case-auto の orchestration stage モデル（stage 1 case-open（例外経路時は case-revise）/ stage 2 case-ready / stage 3 case-run / stage 4 case-close、stage 内最大並列・stage 間全対象収束 fan-in）と接続する。
stage 再構成規則の原本は case-auto Design「ドラフト間並列実行モデル」節と `agentdev-workflow-case-auto` SKILL.md「再開プロトコル」が保持し、本ファイルは原本を持たない。

- 中断回復後に再開する場合、現在 stage を stage cursor ではなく永続状態（起動時対象集合と各対象の正規状態）から最も早い未収束 stage として再構成し、当該 stage の全対象収束（fan-in）へ復帰する
- 回復代行によらず子 task へ再委譲する場合（実行未試行判定時等）、再委譲の形態は同期実行によらず staggered background fan-out とし、並列性の回復を resume の反復で追求する。background 再委譲の起動失敗が継続する場合は、Design が所有する再試行計上契約に基づき delegation-unavailable として再開可能な停止報告へ確定する（case-auto Design「回復後の再委譲形態」節）
- 回復した単一対象を後続 stage へ先行させない。他対象が当該 stage で未収束である間は、回復済み対象も次 stage を開始しない
- 回復完了済み対象は当該 stage の収束判定に含め、完了済み対象を再実行しない

### 対象別 stage 進行度再構成規則（4-stage 版）

再開時の対象別 stage 進行度は、永続状態の次の証跡の組み合わせから再構成する。単一の証跡だけで判定せず、証跡同士が矛盾する場合は安全側（判定不能）へ分類する。

| 証跡 | 判定内容 |
|---|---|
| draft / RU の存在 | stage 1 または stage 2 未収束。Root Case Issue 未確立なら stage 1 未完了、確立済みなら stage 1 完了・stage 2 未完了と組み合わせ判定 |
| Root Case Issue state（open / ready / running / review / closed） | stage 2 収束後の stage 進行判定（ready → stage 2 収束済み、running / review → stage 3 進行中または完了、closed → stage 4 収束済み候補） |
| PR の存在と状態 | stage 3 完了判定（PR 作成済み）と stage 4 完了判定（PR merged） |
| Epic Issue 実行構成表 | Epic execution_unit の場合、Wave 反復の進行度と stage 3 内部処理の完了判定に使用（case-auto は読取のみ、単一書き手は case-close） |

- draft / RU 存在 → stage 1 / stage 2 の未収束判定に使用。draft / RU の存在だけでは stage 1 と stage 2 を区別できないため、Root Case Issue の有無と state を組み合わせる
- Issue state と PR 存在 → stage 2〜4 の各 stage 完了判定に使用。Issue state、PR 番号、merge 状態は durable state（Issue 本文・GitHub 状態）から再取得する
- Epic Issue 実行構成表 → Epic execution_unit の stage 3 完了判定（全子Issue 終端子状態と全体条件評価。既存 Epic/Wave workflow の完了状態基準に従い、内部ロジックを複製しない）
- これらの証跡から対象の stage 進行度を一意に判定できない場合は、当該対象を再実行せず blocked として報告する（安全側規則）。判定不能対象を根拠に完了済み対象を巻き戻さない

### stage 1 / 2 / 4 並列委譲の bg task 破棄回復（適用範囲拡張）

orchestration stage モデルの 4-stage 化により、stage 1（case-open / case-revise 委譲）、stage 2（case-ready 委譲）、stage 4（case-close 委譲）も並列委譲し得る。
本プロトコルの bg task 破棄回復（ライフサイクル分離原則、成果物状態の区別、回復パターン適用）は、stage 3（case-run 子 task）に限定せず、stage 1 / 2 / 4 の並列委譲の子 task へも、case-auto の bg task 破棄回復契約（commit 済み PR 未作成状態と未コミット変更残存状態の区別と対応する回復パターン適用）の適用範囲拡張として適用する。

- stage 1 / 2 / 4 の委譲子 task は worktree を作成・保持しないため、成果物状態の区別の証跡は当該委譲工程の成果物の durable state（Issue / PR の存在と状態）で行う。worktree の `git status` による3状態分類は stage 3 の case-run 子 task に固有の手順であり、stage 1 / 2 / 4 では成果物種別へ読み替える
- 読み替えの対応: stage 1（case-open / case-revise）は Root Case Issue の確立有無、設計修正PRの作成有無を区別する。stage 2（case-ready）は設計PRの作成有無、merge 完了・未完了を区別する。stage 4（case-close）は PR merge 完了・未完了、Issue close 完了・未完了を区別する
- 区別された状態に対応する回復パターン（成果物引き継ぎ、代行処理、pending 戻し）を適用する。子 task のライフサイクル事象と成果物のライフサイクルを分離する原則（前述）は各 stage 共通とする
- 状態 (c)（回復対象なし）と判定した場合は当該子 task を pending へ戻す（委譲起動不能時の pending 戻し契約）。delegation-unavailable 起因の pending 戻し対象は当該実行の後続 stage から除外して再開時に扱う（case-auto 実行契約）

## Epic Wave 並列委譲への拡張可能性

本プロトコルは case-auto の単一 Wave 内の子 task を対象とする。
Epic Wave 並列委譲で同種の子 task 破棄が発生した場合も、本回復プロトコルを per-Wave で適用できることを否定しない。

Epic Wave 並列委譲では複数の子 task が同時に起動し、それぞれが独立した worktree を持つ。
本プロトコルを並列委譲環境へ適用する場合、各並列子 task の worktree を個別に管理し、中断検知を各 worktree で実施する必要がある。
並列委譲の集約原則に従い、各子 task の回復結果を case-auto 親ループが集約する。

Epic Wave 並列委譲の実行制御（Wave 反復制御、共有 active Issue task 枠、fan-out/fan-in）は case-auto orchestration stage 3 が単一所有して実装済みであり、本節は実装済みの並列委譲環境で本回復プロトコルを適用する際の worktree 管理・中断検知・回復集約の原則を示す。

