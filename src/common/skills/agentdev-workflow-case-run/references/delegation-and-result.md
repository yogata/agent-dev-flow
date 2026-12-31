# 共通委譲・result 処理（delegation-and-result）

> 本 reference は `agentdev-workflow-case-run` SKILL.md の通常経路 STEP を補助する委譲 prompt テンプレートと、result 処理・回復系の例外手順である。通常経路の正は SKILL.md「制御平面（STEP 一覧）」節の STEP-S4・STEP-S5 と「Result 契約と3点ゲート」節である。

## STEP-S4 委譲 prompt の必須指示一覧（テンプレート）

SKILL.md の STEP-S4（「制御平面（STEP 一覧）」節）の委譲に含める必須指示（1 項目 1 行）:

- 検証差分記録（5分類・観測証跡）は SKILL.md 公開知識節「実行担当サブエージェントの責務」に従い、初回検証では全 finding を新規として記録するよう指示する
- docs の内容変更を伴う委譲に限り、check_integrity 相当の全体整合検査（integrity 検査エンジン cli.ts 全量実行）の単独実行を必須指示として含める
- 完了条件ごとの検証義務（何を証明するか、どの範囲で成立するか、いかなる反例が不合格か）を検証手段と分離して渡す。テストまたは checker の成功だけでは、検証義務を十分観測していることの立証なしに達成証拠としない（被覆確認なしの pass 拒否）
- 実行担当が検査対象・期待結果・除外条件を実装結果だけから生成することを禁止する。実装と同時に作成したテストが同じ範囲を検査対象から漏らしたまま green となる状態を達成証拠としない
- 合意済み条件が要求する観測能力を自律的に弱化しない（手段変更時は同等以上の観測能力と未証明範囲の不増を確認）
- 現在の完了条件を否定する反例を検出した場合は申告する。
- 実行契約を生成した合意の変更が発生し影響する場合は、反映と読み戻し確認（Issue 本文の再取得）が成立するまで旧実行契約に基づく dispatch を行わない
- トレーサビリティ check の実行前提（`--req` は要件行IDの個別カンマ指定のみ受理、`--root` は検証対象リポジトリのルート明示）と、check の結果（9検出項目別の件数と不合格時の対応）の記録先（PR 本文の検証差分）を渡す
- 対象 Issue に関連する重複解消方針（Epic Issue 本文・Wave 記録の競合リスク情報）を参照して実行するよう指示する。
- 対応宣言の付与義務と、producer 側 metadata 直書き禁止・sidecar 登録規約の予防引き渡しは SKILL.md「トレーサビリティ能力の利用」節と「安全境界」の配布物ゼロ汚染に従うよう指示する
- 事実・結果、停止（再開条件を含む）、判断変更の影響対象、実装または検証への実着手の事実を報告し、工程終了を待たず確定した停止・判断待ちを途中報告できることを指示する
- bun test フル suite の実行は正規形（3 cwd 分割実行・`./` prefix・環境ラベル・timeout 明示指定）に従う。
- 委譲の引き渡し: Issue番号、worktree root（相対パス指定）、ブランチ名、PR base（main。rebase・同期基準も main を参照）
- 実行担当が直接 PR 作成を行い、commit hash・PR URL を委譲 result として返却する（PR URL フォールバック検索は使用しない）
- 実装方針の形成、adversarial-review 呼出、結果反映は委譲内で実施する。
- 配布物を変更する委譲では、配布対象外と判定する場合に配布依存境界 Design「配布テキスト成果物の対象モデル」節の領域表で、変更対象のファイルが属する原本の領域と導入形態別の配置先を確認するよう指示する。変更対象が領域表の検査対象の領域に属するとき配布対象とし、対象外と記載された領域と領域表に現れない領域のファイルは配布対象外とする
- 委譲で指定するテストコマンドと対象パスの実在確認を検証実行の前に指示し、実行件数が 0 件の検証を不合格として扱うよう指示する
- 委譲単位の予算（ターン数の目安を明示する。実行制御の上限の値は共通本文に置かず、ホスト接続領域の reference またはホストの設定で確認する）と、途中成果を確定させる中間 commit の指示を含める
- 成果物を worktree 内のファイルへ書き出させ、親はそのファイルを直接読むよう指示する（子の最終応答を受領経路にしない）
- 並列実行時には、委譲時に記載した HEAD が参考値である旨と、commit の直前での再確認と path 限定 commit を指示する

### 並列兄弟 branch 実差分交差確認（commit・push 前置）

STEP-S4 委譲内で、commit・push の直前に実施する。

- 同一 Wave 内で並列実行中の兄弟 Issue が存在する場合のみ実施し、単独実行時はスキップする（兄弟 Issue なしの根拠を確認できること）
- 自 branch と兄弟 branch の変更ファイル集合を merge-base 起点の `git diff --name-only` で取得し（兄弟が未コミットなら取得不能として報告）、交差を判定する
- 交差検出時はエラーではなく競合リスク情報として警告し、マージ順序の調整決定と変更対象の所有正当の確認を調整記録として実行記録へ残す（case-close の Level 1 rebase 担当契約へ引き継ぐ）
- 取得不能時は検査省略とせず取得不能として報告する（検出不能は交差なしを意味しない）。

## STEP-S5: result 処理・配布依存境界 最終 gate

3点ゲートと result 4状態処理の正は SKILL.md の STEP-S5 と「Result 契約と3点ゲート」節である。本節は記録反映・最終 gate・verify-only closure の例外手順を所有する。

### 工程記録の取りまとめ反映（result 受領時・途中報告受領時）

委譲 result と途中報告の受領内容から記録契機を判定し、記録コメント投稿と本文進行状況・結果セクション更新を実行する。

- 実着手: 実装・検証への実着手報告の受領時点で進行状況の開始日時を初回設定する（委譲起動は実着手と同一視しない。停止・再開で上書きしない）
- 停止: result blocked / failed / delegation-unavailable 受領時と途中報告で確定した停止の受領時点。停止コメントには再開条件を必須記録し、通知を遅らせない
- 再開・引き渡し（記録コメントなし）: 再委譲・継続指示時と実装完了から完了判定への移行はコメントを生成せず PR 本文と Issue 本文で表現する
- 判断変更: 合意変更を記録するとき。影響しない作業を一律停止しない。範囲外修正の利用者承認（Case の Issue コメントによる承認）も記録契機とする。修正の着手前に記録し、記録には承認コメントの参照、対象とする修正、Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わない根拠を含める。撤回対象は当該修正を含まない「主な変更対象」の旧宣言とし、空欄や「該当なし」にしない
- 完了（検証証拠のみ）: 完了判定は case-close が担当し、case-run は完了判定を行わない。verify-only closure では検証証拠種別の記録コメントを残す
- 実行証拠報告は照合入力に限定: 実行担当の実行証拠報告は受入側（case-close）の照合対象であり、受入評価の母集団の正ではない。
- 反映手順: テンプレートは `agentdev-workflow-templates` 選定、投稿前検証は [scripts/record-comments.ts](../scripts/record-comments.ts)（fail-closed）、実行は `agentdev_gh` の comment_create / comment_update / issue_update（コメントは記録単位ごとに 1 件の新規投稿とし、同じ記録単位の訂正はそのコメントの comment_update で行う。使い分けの規律は `agentdev-issue-management` の Comment 利用規律。本文は body_file で渡す。読み戻し検証〔正規化後の本文の sha256 照合〕は Tool VERIFY に委任し、成功結果の sha256 を本文ファイルから計算した値と機械的に比較する）。

### STEP-S5-1: 配布依存境界の最終変更経路 gate（実装後）

STEP-S5-1: result が `completed-pr` の場合、STEP-S6 に進む前に、実装後の実際の worktree HEAD に対して配布依存境界の最終 gate を行う（実装担当の追加変更を含む）。src 側（原本）は `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --root <worktree root> --profile source --json` で現在の worktree（実装後 HEAD）の配布物原本ツリーを検査し、source profile で違反または検査エラーが残存する場合、最終 gate 全体を通過扱いにしない（投影分離原則）。
link profile は worktree の root では検証できない（ジャンクションが作業ツリーへ伝播しないため）。worktree で実行した link profile の結果は無効実行として記録し、合格判定に使わない。link profile の結果は Case の merge 後に main の root を `--root` に指定して実行したものだけを証拠として採り、記録には root、実行時点の main の commit、実行時刻を含める。ジャンクション投影の再作成は行わない。checker の実行前に配置の実在構成を実測し、adapter-failure（検査対象 0 件を含む）は環境の条件であって Case の違反ではないとして記録し、clean 扱いにしない。root と配置を確認して再実行する。
checker 実行記録の欠落検出: 本 gate の合格判定では、PR 本文の品質メトリクス表「checker 実行記録（配布依存境界）」必須行に src 側（source profile、worktree HEAD で実行）の実行結果が記録されていることを確認する。.opencode 側（link profile）は Case の merge 後に main の root で親が採取するため、その旨の記録をもって src 側の記録と区別する。
違反検出時の停止契約（adapter result `blocked` とは区別）: 違反検出時は PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録し、STEP-S6 へ進まず case-run を停止する。adapter result は `completed-pr` のまま変更せず `blocked` へ上書きしない。停止理由は「配布依存境界 最終 gate 違反（PR 本文記録済み）」と報告し、SSoT は PR 本文とする。
L2 タイムスタンプ受け渡し: result 状態にかかわらず、STEP-S3・STEP-S4 で計測した L2 タイムスタンプを result に含める。

### verify-only closure の検証実行と SSoT コメント記録

verify-only closure（PR も carrier commit もない Issue 完了）では、変更がないことを理由に必要な検証を省略せず、検証完了のために carrier commit を作成しない。

- 判定: 検証のみと事前確定された case、または実行の結果変更不要が確定した case を正規の判定点とし、判定根拠を Issue コメント（SSoT コメント）に残す
- 3検査の実行: 配布依存境界検査、runtime-unresolved-reference 検査、traceability 検査を通常 case と同一の手順・水準（既知違反と新規違反の分離突合、新規違反 0 件確認、件数突合）で実行する
- 必要な検証の実行: execution contract の test strategy 等から導出した検証義務に基づく必要な検証を実行する。
- SSoT コメントへの記録: 実行コマンド列（そのまま再実行手順として機能する形式）と結果、実行する検証と実行しない検証の範囲と根拠、検証証跡の必須要素（`stdout` と `stderr` の要点、終了コード、版、検査範囲、環境ラベル3要素）を Issue コメントへ記録する。委譲サマリが返す退避先の参照は実行中の親子間の受け渡しに限定し、SSoT コメントへ記録しない。
- チャネル分離: SSoT コメントは検証証跡チャネルであり capture チャネルではない。

## 回復系例外手順

委譲応答が4状態のいずれでも確定しない場合（起動消失・起動失敗・異常終了・応答途絶）は即 `failed` と確定せず、durable state からの再開点5区分（実行未試行、実変更残存、成果物実在、観測不能・帰属不明、後続不能確定）による状態分類で処理を一意に判定する。判定順序と各区分の処理は case-auto の Script の再開点決定（`classifyResumePoint`）を正とし、次の順で適用する:

1. 観測不能・稼働中の枠保持: 観測不能・稼働状態不明の対象は result-unknown とし、再委譲も強制 commit もせず終了確認まで実行枠を保持する（取得不能 ≠ 変更なし）
2. 独立照合済みの子完了の維持: 正規完了条件と最終 HEAD に対応する独立照合済みの子完了は成果物実在として維持し、再実行しない
3. Issue closed の個別照合: Issue が closed の対象は成功とせず、成果・受入・記録・後片付けを個別に照合する
4. 帰属不明の分類除外: 帰属が確認できない対象は観測不能・帰属不明として (a)(b) のいずれにも分類せず、再実行も強制 commit もしない
5. PR 実在と確定記録の矛盾: PR が実在し確定記録（blocked、failed、delegation-unavailable）もある対象は矛盾として観測不能・帰属不明とし、照合結果を確認するまで実行枠を保持する
6. 成果物実在の回収: PR が実在する対象は応答の欠落・異常にかかわらず再委譲せず、最終 HEAD と対応する検証証跡を照合して成果物を回収する
7. 確定記録対象の再委譲・回復代行禁止: 確定記録のある対象は後続不能確定として扱い、修復と再開条件の確認まで再委譲も回復代行もしない
8. 実変更残存: PR 実在なし・確定記録なしの実変更残存は状態別回復（下記の状態表）へ渡し、新規委譲を起こさない
9. 実行未試行: 成果物・変更・確定記録がない対象は pending へ戻し、同期実行によらず background で再委譲する（起動間隔契約は親 orchestration 所有）

当該実行で background 再委譲の起動が成立しなかった対象は、case-auto の Design（委譲起動不能時の扱い）が所有する再試行計上契約に基づき `delegation-unavailable` として再開可能な停止報告へ確定し、再開時に再び対象とする。ResumePointKind は既存5値（untried、partial、completed-saved、result-unknown、failed）のままとし、新しい結果状態を追加しない。infra-transient 分類（result enum への追加なし）: ツール基盤の故障に起因する停止は Case 失敗と区別して停止報告へ付随させ、回復経路（harness 再起動による回復の見込みと durable state からの冪等再開）を含める。

### case-auto 子 task 中断回復プロトコル

子 task のライフサイクル事象（bg task 破棄）と成果物のライフサイクル（commit、working tree 変更、PR）を分離し、サブエージェントが破棄されても成果物は worktree に残留する前提を回復の出発点とする。前節の実変更残存（PR 実在なし・確定記録なし）と実行未試行の対象は、当該 worktree で `git status` を実行し次の状態表のいずれかに分類する。

| 状態 | 判定条件 | 回復 |
|---|---|---|
| (a) commit 済み、PR 未作成 | base からの commit があり未コミット変更はない（帰属確認済みの場合に限る。帰属不明は前節 4. のとおり）。子の終端報告があり、完了条件の充足が確認できることを併せて要求する。終端報告のない中途 commit は、完了条件の充足が確認できるまでは完了とせず、退避証跡（中間 commit、検証証跡）が有効で残作業がある場合は残作業のみを再委譲し、全件やり直しの再委譲を起こさない | 最新 main への追従（rebase、必要時）、push、PR 作成を代行し、PR 本文へ回復代行を記録し commit hash・PR URL 付き `completed-pr` として記録し case-close へ合流させる。実装の再委譲を起こさない |
| (b) 未コミット変更あり | 未コミット変更が worktree に残留する（commit 済みでもこちらを優先する） | 下記「状態 (b) の回復手順」に従う |
| (c) クリーン（実行未試行） | commit 履歴も未コミット変更もない | 回復対象なし。当該子 task を pending へ戻す |

#### 状態 (b) の回復手順（未コミット変更あり）

1. 親は `git status` による軽量な状態確認（一〜二回のコマンドに限る）と、変更ファイルの集合と作業意図（Issue の受け入れ条件、実装計画）との整合の判断に限る。差分読取と完了条件の各検証項目の検証は親が行わず、親は検証スイートを直接実行しない
2. 差分読取と完了条件の各検証項目の検証は、実行担当から独立した書き込み禁止の検証委譲（gate_check 型）1回で行い、対象範囲外の変更（別 Issue 由来）の検出を含める
3. テスト実行に伴う一時資材の作成と利用は、委譲時最小契約の副作用境界に具体名で列挙して許可する（当該 scripts 配下の依存整備（bun install）、run-gate.ts の退避ファイル（`.agentdev/tmp/` 配下の stdout.log / stderr.log / meta.json）、検証入力 fixture ファイル）
4. 整合の判断と検証の両方が成立した場合に限り、commit、push、PR 作成を代行する（Issue 紐づけと回復代行の旨の記録は状態 (a) と同じ）。検証が不成立の場合（対象範囲外の変更検出時は除き手順 5 へ進む）は当該子 task を `blocked` とし、停止理由と再開情報を SSoT コメントに記録する。再開時は修復の確認後に実行を再委譲する
5. 作業意図と整合しない場合（別 Issue 由来の変更の混入を含む）、または帰属を確認できない場合は、blocked として確定させず観測不能・帰属不明（result-unknown）として扱う。再委譲も強制 commit もせず終了確認まで実行枠を保持する。親ループが続行を断念する場合は停止理由「未コミット変更の帰属不明」を停止報告に含め、Issue には blocked の確定記録を残さない

未確認の変更を強制 commit しない（帰属不明の変更を本流へ持ち込む原因となる）。

- 回収側の記録規律（同一 worktree 複数委譲〔中断→回収〕）: 回収 PR 本文に中断側・回収側両委譲の記録を併記し、完了扱いの前に両成果物の内容同一性を機械確認（diff 空）する。
- rebase で解消できないコンフリクトは Design のコンフリクト解消モデル（3レベルエスカレーション）Level 2/3 へ委譲する。

### orchestration stage モデルへの復帰と並列委譲の回復

stage 再構成規則の原本は `agentdev-workflow-case-auto` SKILL.md「orchestration stage モデル（STEP-3）」節と「停止と再開（STEP-4/5/6）」節が保持し本節は原本を持たない。再開時、現在 stage を永続状態から最も早い未収束 stage として再構成し、全対象収束（fan-in）へ復帰する。実行未試行判定時の再委譲は staggered background fan-out とし、同期実行へ切替えない。対象別 stage 進行度と stage 1 / 2 / 4 の成果物状態の証跡は、当該工程の成果物の durable state（draft / RU の存在、Root Case Issue state、PR の存在と状態、Epic 実行構成表）から再構成する。

### 委譲起動不能時の事前判定経路と起動後の異常・消失の扱い

委譲起動手段が制限された harness で起動できない場合、直ちに `delegation-unavailable` と判断せず次の経路に従う（本経路は起動**前**の事前判定であり、起動**後**の異常・消失の扱いと対象段階が異なり排他的でなく接続する）。

1. 能力検出: 実行担当サブエージェント型の利用可否、起動 API の状態等を検出する。
2. 接合形態の決定: 委譲起動が不可能な場合はプロセス内直接実装を接合形態とする。result 契約（4状態）、3点ゲート、PR 本文 SSoT を self-apply する（同一契約の自己適用であり委譲契約の変更ではない）。
3. 記録: 決定事実と実行結果を SSoT に記録する（`completed-pr` は PR 本文 Findings に self-apply の旨を明記、`blocked` / `failed` は Issue コメントに構造化記録）。

起動後の異常終了・起動消失・応答途絶は即 `failed` と確定せず、本節冒頭の再開点5区分による状態分類（判定順序は case-auto の Script の再開点決定を正とする）に従い処理する。実行未試行と判定した対象は background で再委譲し（result 状態は付かない）。帰属確認は durable state（worktree の git 状態、PR の存在、Issue コメント）で行い会話応答に依存しない。実変更残存の状態別回復は「case-auto 子 task 中断回復プロトコル」節。

### 実行担当の報告契約の詳細と STEP model 連携

重要変更の識別は変更の意味と影響に基づく判断であり、変更ファイル数やキーワードだけの機械判定に置き換えない。検証コマンドは [scripts/run-gate.ts](../scripts/run-gate.ts) 経由で実行し、生ログを返却本文へ展開しない。実行担当サブエージェント自身は case-run workflow の STEP を所有せず、委譲契約（4状態 result）で case-run 側 STEP へ接合する。委譲内で Issue 本文、REQ/Decision/Design を SSoT 再構成（最上位優先）で再取得・再検証し、自然言語の前 STEP result のみに依存しない。

## 関連 Capability Skill とガードレール

- `agentdev-quality-gates`: QG-4 bun test フル suite 正規形（機械受理基準）。integrity checker skill（repo 固有）: check_distribution_boundary.ts（`--root` 必須指定、`--profile source` / `--profile link`）
- 不変条件（単一 Issue のみ処理、委譲1件の実装実行委譲。blocked/failed の SSoT は Issue コメント、completed の SSoT は PR 本文。verify-only closure では検証証跡は SSoT コメントへ記録し carrier commit を作成しない）
