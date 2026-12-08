# orchestration stage の条件付き詳細（orchestration-stage-model）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md「orchestration stage モデル」節の条件付き詳細である。stage 間 fan-in と stage 内並列の契約、投入制御の Script が返す 1 件を起動する指示と停止条件は SKILL.md が所有し、本 reference は依存充足ゲートとスロット型キュー・single-flight 保護・先行作業の投入取り込みの運用詳細を所有する。

## 依存充足ゲートとスロット型キュー（運用詳細）

- 共有 active Issue task 枠は Epic・Wave・Standard Issue を横断して単一所有し、active Issue task 数は Script が強制する上限を超えない。Epic・Wave・Standard Issue・case-run 呼出しごとの独立実行枠を設けない。
- 空き枠補充として、統合を含む依存を満たす Issue を Wave 横断で補充する（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らず、起動は実行進行中に継続する。runtime 上の batch や一時直列化を Wave 分割として永続化しない（Wave 表現は子 Issue 数の上限を持たない）。
- Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する。再開時は既存の active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない。
- 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う。
- 修復確認済み対象（`repairReady`）は既存の投入判断へ接続し、修復確認のない対象の再投入は投入判断が fail-closed で拒否する。修復完了の確認から再委託の起動までの境界記録（対象識別子付きタイムスタンプまたは等価の bg task ID・Issue status 遷移記録）を対象別・stage 別観測証跡へ含める。
- 留保判断・安全承認はキューで飛ばさない。再開点は委譲応答や clean 状態のみで判定せず、実 Git / Issue / PR / Local 状態の観測から `scripts/src/real-state.ts`（`classifyResumePoint`）で決定し、同一 Wave 内子 Issue 間の実変更交差（未コミット含む）は `scripts/src/sibling-changes.ts`（`detectSiblingIntersections`）で検出する。
- 起動間隔の待機は起動だけの専用往復ターンとして発生させず、前後の他処理（result 受領と状態管理、空き枠補充候補の収集、次対象の準備等）と同一ターン内に組み合わせて消化するか、実行側の最小待機手段へ統合する（手順の正は `agentdev-workflow-case-run` 配下 harness 委譲実装ノート「起動方式（委譲）」節）。

## 段階派遣の single-flight 保護

stage 3 の段階的派遣（case-ready 起動、子 Issue 起票を含む）は、同一 orchestration 対象（Epic / Wave 単位）ごとに single-flight とし、進行中の派遣が存在する場合、後行の派遣要求は新規派遣をブロックして既存派遣を再利用する。

- 進行中派遣の有無は、Epic Issue 本文の実行構成表の状態、オープン子 Issue の存在、対応する active task・委譲記録（bg task 状態、結果状態4次元の対象別記録）の突合で判定する。lock / queue / scheduler 方式や新規の同期機構を導入せず、既存の永続状態（Issue、実行記録）からの読取のみで判定する。この検出は共有 active Issue task 枠の Issue 単位の実行枠管理を置き換えず、独立した実行枠も新設しない。
- 後行側は既存派遣の完了または状態確定を待機し、その結果（Issue/PR 番号、結果状態）を合流して次工程の入力とする。合流の記録は正規の永続状態へ確定し、次工程は新しいセッションで正規の永続状態から再構成して入力を受け取る。既存派遣の存在だけを理由に他対象の進行を停止せず、stage 全体の直列化を行わない（競合する共有書き込み部分のみの局所直列化の範囲で処理する）。
- 子 Issue の新規作成は、作成前に既存オープン Issue の検索（重複検知）を前置する。検索は Epic Issue 本文の実行構成表と当該 Epic 配下のオープン Issue 一覧の突合で行い、同一内容・同一対象を識別する既存オープン Issue が存在する場合は新規起票を行わず、既存 Issue の再利用を優先する。既存 Issue が識別できない場合のみ新規起票する。
- 二重派遣（同一対象への重複起動・重複子 Issue 起票）を検知した場合、後行インスタンスは先行インスタンスの最終状態（PR の有無、Issue 完了状態、commit・実行記録）を確認してから是正に着手する。重複して起票された子 Issue は対応を残存側へ集約して無力化した上でクローズし、先行インスタンスの実行結果（PR、commit、完了記録）を自動破棄しない。先行結果の破棄を伴う是正（rebase・削除等の実行結果喪失を伴う処理）は行わず、残存側に結果を引き継いで収束させる。是正の内容と対象は当該 orchestration 対象の実行記録（完了報告・停止報告）に記録する。

## 先行作業の投入・取り込み

前工程の case-close と重ねられる後続 Issue の独立範囲を検出したら、[先行作業の投入・取り込み](preparation.md) を実行する。正式 case-run は既存の依存充足ゲートで判定する。
