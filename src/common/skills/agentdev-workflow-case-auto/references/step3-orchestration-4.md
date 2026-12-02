# STEP-3: orchestration 実行（その4）

> 本 reference は references/input-resolution-and-orchestration.md「STEP-3」の詳細実装の分割パート（その4・全4パート）である。
> 他のパートは references/input-resolution-and-orchestration.md の目次から参照する。

前パートは [step3-orchestration-3.md](step3-orchestration-3.md) を参照する。以下、続きから。

12. **Wave 表現**: Wave 表現は子 Issue 数の上限を持たない（Epic サイズ上限のみ適用）。runtime 上の batch や一時直列化を Wave 分割として永続化しない
13. **段階派遣の single-flight 保護**: stage 3 の段階的派遣（case-ready 起動、子 Issue 起票を含む）は、同一 orchestration 対象（Epic / Wave 単位）ごとに single-flight とし、進行中の派遣が存在する場合、後行の派遣要求は新規派遣をブロックして既存派遣を再利用する。判断の正は case-auto Design「段階派遣の single-flight 保護」節で、本手順はその stage 3 実行手順である
    - **進行中派遣の検出**: 進行中派遣の有無は、当該 orchestration 対象（Epic / Wave 単位）に紐付く Issue 状態・実行記録から判定する。具体的には、Epic Issue 本文の実行構成表の状態、オープン子 Issue の存在、および対応する active task・委譲記録（bg task 状態、結果状態4次元の対象別記録）の突合で判定する。lock / queue / scheduler 方式や新規の同期機構を導入せず、既存の永続状態（Issue、実行記録）からの読取のみで判定する。この検出は派遣単位（Epic / Wave 単位の段階的派遣）の判断であり、共有 active Issue task 枠（前述 1〜5）の Issue 単位の実行枠管理を置き換えず、独立した実行枠も新設しない
    - **新規派遣のブロックと既存派遣の再利用**: 進行中派遣の存在を検出した場合、後行の派遣要求（同一 orchestration 対象への case-ready 起動、子 Issue 起票を含む再派遣）は新規派遣を発行せずブロックする。後行側は既存派遣の完了または状態確定を待機し、その結果（Issue/PR 番号、結果状態）を合流して次工程の入力とする。合流の記録は正規の永続状態へ確定し、次工程は新しいセッションで正規の永続状態から再構成して入力を受け取る。既存派遣の存在だけを理由に他対象の進行を停止せず、stage 全体の直列化を行わない（競合する共有書き込み部分のみの局所直列化の範囲で処理する）
    - **子 Issue 起票の冪等前置**: 子 Issue の新規作成は、作成前に既存オープン Issue の検索（重複検知）を前置する。検索は Epic Issue 本文の実行構成表と当該 Epic 配下のオープン Issue 一覧の突合で行い、同一内容・同一対象を識別する既存オープン Issue が存在する場合は新規起票を行わず、既存 Issue の再利用を優先する。既存 Issue が識別できない場合のみ新規起票する
    - **二重派遣検知時の是正フロー**: 二重派遣（同一対象への重複起動・重複子 Issue 起票）を検知した場合、後行インスタンスは先行インスタンスの最終状態（PR の有無、Issue 完了状態、commit・実行記録）を確認してから是正に着手する。重複して起票された子 Issue は対応を残存側へ集約して無力化した上でクローズし、先行インスタンスの実行結果（PR、commit、完了記録）を自動破棄しない。先行結果の破棄を伴う是正（rebase・削除等の実行結果喪失を伴う処理）は行わず、残存側に結果を引き継いで収束させる。是正の内容と対象は当該 orchestration 対象の実行記録（完了報告・停止報告）に記録する

14. **修復完了から再委託への接続**: blocked、failed、delegation-unavailable で結果確定した対象は、正規の修復と再開条件の充足を確認した上で、修復確認済みの観測状態（`repairReady`。`scripts/src/slot_queue.ts` の `planSlotAdmissions` が消費する対象観測状態の1フラグであり、新しい結果状態ではない）を付けて既存の投入判断へ接続する。修復確認のない対象の再投入は投入判断が `repair-not-confirmed` で拒否する（fail-closed）。修復確認済み対象は無関係な兄弟の実行・結果回収の状態を理由に再委譲の開始を後ろ倒しにしない（兄弟の結果回収は競合する共有書き込みの局所直列化の最小単位としてのみ扱い、投入判断の条件としない。横断補充は必須）。再委託でも二重起動防止（`already-active`、`already-completed` の既存拒否）と共有 active Issue task 枠の上限は維持する。修復完了の確認から再委譲の起動までの境界記録（対象識別子付きタイムスタンプまたは等価の bg task ID・Issue status 遷移記録）を対象別・stage 別観測証跡の記録形式へ含める

#### Wave 反復制御（case-auto 直接制御、stage 3 内部処理）

Epic execution_unit の Wave 反復は orchestration stage 3 の内部状態遷移処理であり、stage 4 の開始とみなさない（前述 orchestration stage モデル）。

- Epic Issue 本文読み取りのみ（書き込みは case-close 単一書き手、`POL-epic-tracking-single-writer`）
- 子Issue ごとのインライン case-run 実行は共有 active Issue task 枠（上限 5）で制御し、空き枠補充（横断必須・固定 batch 禁止）により起動を進行中に継続する（前述 stage 3 runtime 制御契約）
- 委譲 → case-close(#epic)
- 投入判定: 依存充足ゲート単独条件のスロット型キュー（前述 stage 3 runtime 制御契約 6〜12。依存充足判定 `isDependencySatisfied`、投入計画 `planSlotAdmissions`、収束判定 `isWaveConverged`〔Wave 構成の記録単位としての進行評価〕、子完了判定 `canCompleteChild`、義務投影不完全・検証不能申告の停止伝播、HITL question のスキップ可能キューを `scripts/src/wave-gate.ts`、`scripts/src/slot_queue.ts`、`scripts/src/hitl_queue.ts` の決定的関数で行う）
- blocked/ failed の扱い: Wave 収束には該当し得るが依存充足とはみなさない（当該対象を依存先に持つ子 Issue は投入しない）

#### 工程間の状態引き継ぎ

各工程の起動結果（Issue番号、PR番号）を正規の永続状態へ確定して引き継ぎ報告に含め、次工程は新しいセッションで正規の永続状態と引き継ぎ報告から入力を受け取る。加えて以下を最終工程まで保持すること:

1. RU ファイルパス（case-ready の cleanup gate で検証する対象）
2. capture 対象情報（case-close 委譲の learning/intake capture で使用）

工程間の引き継ぎでは、構造化文脈（10意味）を引き継ぎ報告に構造化して含め、新しいセッションの次工程が正規の永続状態と引き継ぎ報告から受け取る。
形式と制約は `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎに従う（全文履歴や巨大な計画本文の複製を含めない、正規情報源の非代替、後工程の初期文脈利用と再確認の維持）。
構造化文脈の構成は保存結果のフィルタリング・再評価ではなく、完了結果（Issue/PR番号、pass/warn/fail）に意味の構造化を付与するものであるため、従来の引き継ぎ契約（完了結果のみを渡す、再評価しない）を変更しない。

#### 複数REQ対応

case-ready の確定結果から複数 REQ doc または scale:large を検出した場合、case-auto は確定済みの Issue 構造に従う（command 不変条件）。
case-open / case-ready から後工程への状態引き継ぎ時、複数 REQ doc の保存結果をフィルタリング・再評価なしでそのまま渡す（command 不変条件）。
Epic Issue 化の判定には関与しない（command 不変条件）。
case-open の判定結果に従う。

#### OU処理順序

- 必須依存で結合した execution_unit 群は順次（stage 内の局所直列化。OU の必須依存は case-auto 実行契約の直列化要因であり、OU 逐次処理は orchestration stage モデルを置き換えない）
- 必須依存のない execution_unit 群は並列（stage 開始時点で実行可能な全対象が起動時対象集合）
- stage 3 の共有 active Issue task 枠（上限 5）は Epic・Wave・Standard Issue を横断して単一所有する（前述 stage 3 runtime 制御契約。execution_unit 全体並列との混同に注意）

### Result

- 各工程の実行結果（Issue/PR番号、pass/warn/fail）
- orchestration stage 別結果・破棄回復記録（並列起動不能で停止した場合は起動試行履歴〔試行回数、起動成立数、最終成功起動時刻〕を含める。case-auto Design「工程別タイムスタンプ計測と対象別・stage 別観測証跡」節）
- 結果状態の4次元（工程結果 / artifact_action 適用結果 / 定義適用工程の完了状態 / OU ライフサイクル完了状態、warn 変換禁止）
- L1 タイムスタンプ内訳

### Evidence

- 各工程の起動結果（Issue/PR番号）、stage 別結果、L1 工程別タイムスタンプ、結果状態4次元の集約値

### Completion Verification

- 全工程の結果が4状態/結果状態4次元で受領済みであること。停止条件該当時は STEP-4（stop-and-decision-resolution）へ遷移していること

### Resume-Idempotency

- 各工程の durable state（Issue/PR、REQ/Decision/Design ファイル、Epic Issue 本文）から進捗を再構成する。現在 stage は stage cursor を新たな正規状態として保存せず、起動時対象集合と各対象の正規状態から最も早い未収束 stage として再構成し、完了済み対象を再実行せず単一対象を後続 stage へ先行させない（case-auto Design「ドラフト間並列実行モデル」。case-open 成功後は draft を読まない、command 不変条件）
