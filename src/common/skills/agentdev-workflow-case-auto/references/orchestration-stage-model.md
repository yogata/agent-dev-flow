# orchestration stage モデル（orchestration-stage-model）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md「orchestration stage モデル（case-auto 実行契約）」の詳細実装である。
> stage 間の fan-in 判定・起動間隔・依存充足ゲートとスロット型キュー・single-flight 保護の詳細を所有する。

## orchestration stage モデル（case-auto 実行契約）

| stage | 工程 |
|---|---|
| stage 1 | case-open または case-revise を委譲 |
| stage 2 | case-ready を委譲。成功対象の draft・RU・設計 worktree・ブランチとリポジトリ全体の未追跡残存を検査してから stage 3 へ |
| stage 3 | case-run をインラインで実行し、実装委譲は Epic・Wave・Standard 共通の active Issue task 枠（上限5）で起動 |
| stage 4 | case-close を委譲。stage 3 内で Wave の終了処理を完遂した Epic には追加実行しない |

**stage とセッションの対応（1工程1セッション Handoff）**: stage 1 の終了、stage 2 の終了、stage 3 の完遂から stage 4（case-close）への進行、stage 4 の終了が工程境界であり、各境界で正規の永続状態への確定と引き継ぎ報告の後にセッションを終了する。次の stage は新しいセッションで正規の永続状態から最早の未収束 stage を再構成して進行する。

stage 内は独立対象を並列処理し、競合する共有書込みと OU の必須依存だけを局所直列化する。fan-in では全対象の完了または後続不能確定まで次 stage を開始せず、未実行・実行中・不明・再試行未確定を収束済みとしない。後続不能対象だけを後続から除外する。並列起動時は委譲起動ごとに10秒の起動間隔を置き、同一Tool一括ブロックでの複数起動発行は行わない。起動間隔の待機は起動だけの専用往復ターンとして発生させず、前後の他処理（result 受領と状態管理、空き枠補充候補の収集、次対象の準備等）と同一ターン内に組み合わせて消化するか、実行側の最小待機手段へ統合する（手順の正は `agentdev-case-run-execution-adapter` 配下 harness 委譲実装ノート「起動方式（委譲）」節）。起動間隔は stage 1（case-open / case-revise 委譲）・stage 2（case-ready 委譲）・stage 4（case-close 委譲）の並列委譲起動にも同一に適用する。stage 2・3・4 の並列起動を同期逐次実行で代用しない。起動可能対象に対して1件も起動できなければ直列化で完了を装わず停止し、原因を断定せず再開可能性を示す。

**依存充足ゲートとスロット型キュー**: 空き枠補充として、統合を含む依存を満たす Issue を Wave 横断で補充する。blocked、failed、delegation-unavailable は依存充足とはみなさない。最初に起動した全 task の完了を待つ固定 batch 方式を取らず、runtime 上の batch や一時直列化を Wave 分割として永続化しない。再開時は既存の active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない。統合は枠を消費しない。投入・重複検出・HITL キュー・cleanup は [STEP-3](references/input-resolution-and-orchestration.md) を読む。留保判断・安全承認はキューで飛ばさない。再開点は委譲応答や clean 状態のみで判定せず、実 Git / Issue / PR / Local 状態の観測から `scripts/src/real-state.ts`（`classifyResumePoint`）で決定し、同一 Wave 内子 Issue 間の実変更交差（未コミット含む）は `scripts/src/sibling-changes.ts`（`detectSiblingIntersections`）で検出する。

**段階派遣の single-flight 保護**: 同じ Epic / Wave の進行中派遣があれば新規起動を止め、既存派遣の再利用へ切り替える。子 Issue の冪等前置は既存オープン Issue の検索。二重派遣の是正に先行結果の自動破棄を行わない。新規の lock / queue / scheduler は導入しない。

前工程の case-close と重ねられる後続 Issue の独立範囲を検出したら、[先行作業の投入・取り込み](references/preparation.md) を実行する。正式 case-run は既存の依存充足ゲートで判定する。
