# 共通委譲・result 処理（delegation-and-result）

> 本 reference は `agentdev-workflow-case-run` SKILL.md の STEP-S4（実行担当サブエージェント委譲）と STEP-S5（result 処理・配布依存境界 最終 gate）および回復系例外手順の詳細である。

## STEP-S4: 実行担当サブエージェント委譲

前置 gate 群（STEP-S3）合格後、実装実行を公開知識節「実行担当委譲契約（外部実行アダプター）」に従う実行担当サブエージェントへ委譲する（委譲 prompt 内で実行 command を指定）。

委譲 prompt に必須で含める指示（1 項目 1 行）:

- 委譲単位識別子 `DEL-{N}-{seq}` の委譲識別情報ブロックを含め、実行担当が PR 本文の実行識別情報セクションへ転記する（形式は [delegation-prompt-construction](delegation-prompt-construction.md)「委譲識別情報ブロック」）
- 検証差分記録（5分類・観測証跡）は SKILL.md 公開知識節「実行担当サブエージェントの責務」に従うよう指示する（初回検証では全 finding を新規として記録）
- docs の内容変更を伴う委譲に限り、check_integrity 相当の全体整合検査（integrity 検査エンジン cli.ts 全量実行）の単独実行を必須指示として含める
- 完了条件ごとの検証義務（何を証明するか、どの範囲で成立するか、いかなる反例が不合格か）を検証手段と分離して渡す。テストまたは checker の成功だけでは、検証義務を十分観測していることの立証なしに達成証拠としない（被覆確認なしの pass 拒否）
- 実行担当が検査対象・期待結果・除外条件を実装結果だけから生成することを禁止する。実装と同時に作成したテストが実装と同じ範囲を検査対象から漏らしたまま green となる状態を達成証拠としない
- 合意済み条件が要求する観測能力を自律的に弱化しない（手段変更時は同等以上の観測能力と未証明範囲の不増を確認）
- 現在の完了条件を否定する反例を検出した場合は申告する。
- 実行契約を生成した合意の変更が発生し影響する場合は、反映と読み戻し確認（Issue 本文の再取得）が成立するまで旧実行契約に基づく dispatch を行わない
- トレーサビリティ check の実行前提（`--req` は要件行IDの個別カンマ指定のみ受理、`--root` は検証対象リポジトリのルート明示）を渡す
- 対象 Issue に関連する重複解消方針（Epic Issue 本文・Wave 記録に記録された競合リスク情報）を参照して実行するよう指示する。
- 対応宣言の付与義務と、producer 側 metadata 直書き禁止・sidecar 登録規約の予防引き渡しは SKILL.md「トレーサビリティ能力の利用」節と「安全境界」の配布物ゼロ汚染に従うよう指示する
- 事実・結果、停止（再開条件を含む）、判断変更の影響対象を報告すること、実装または検証に実着手した事実を報告すること、工程終了を待たず確定した停止・判断待ちを途中報告できることを指示する
- bun test フル suite の実行は正規形（3 cwd 分割実行・`./` prefix・環境ラベル・timeout 明示指定）に従う。
- 委譲の引き渡し: Issue番号、worktree root（相対パス指定）、ブランチ名、PR base（main。rebase・同期基準も main を参照）
- 実行担当サブエージェントが直接 PR 作成を行い、PR URL を委譲 result として返却する（PR URL フォールバック検索は使用しない）
- 実装方針の形成、adversarial-review 呼出、結果反映は委譲内で実施する。
- 委譲起動直前・直後に壁時計タイムスタンプ（JST）を記録し、実行担当サブエージェント実行時間を計測する

### 並列兄弟 branch 実差分交差確認（commit・push 前置）

STEP-S4 委譲内で、commit・push の直前に実施する（前置 gate 群は自 branch の変更ファイルが存在しないため実施位置にならない）。

- 同一 Wave 内で並列実行中の兄弟 Issue が存在する場合のみ実施し、単独実行時はスキップする（兄弟 Issue なしの根拠を確認できること）
- 自 branch と兄弟 branch の変更ファイル集合を merge-base 起点の `git diff --name-only` で取得し（兄弟が未コミットなら取得不能として報告）、交差を判定する
- 交差検出時はエラーではなく競合リスク情報として警告し、マージ順序の調整決定と変更対象の所有正当の確認を調整記録として実行記録へ残す（case-close のコンフリクト解消 Level 1 rebase 担当契約へ引き継ぐ）
- 取得不能時は検査省略とせず取得不能として報告する（検出不能は交差なしを意味しない）。

## STEP-S5: result 処理・配布依存境界 最終 gate

### 委譲応答の3点ゲート（最終ゲート）

result 4状態処理の前に、委譲応答の4状態 result（completed-pr / blocked / failed / delegation-unavailable）を必須検査し、状態別の必須欄（completed-pr は commit hash・PR URL。開始前・途中の停止結果に PR URL・commit hash を要求しない）を検査する。3点の欠ける委譲応答を completed-pr として扱わない。実装・検証の要約は3点検査の通過を代替しない。試作の成果物を、最終受け入れの確認対象として正式採用・正規成果物の確定・本番適用として扱わず、未決事項を自動解決しない。

### result 4状態処理

- **completed-pr**: 実装完了、PR作成済み。PR番号を受け取り最終 gate（STEP-S5-1）へ。verify-only closure ではこの限りではなく、検証証跡は SSoT コメントへ記録する
- **blocked**: 回答可能な blocker。
- **failed**: repository context で回答不能な blocker。
- **delegation-unavailable**: 委譲起動不能。
- infra-transient 分類（result enum への追加なし）: ツール基盤の故障に起因する停止は Case 失敗と区別して停止報告へ付随させ、回復経路（harness 再起動による回復の見込みと durable state からの冪等再開）を含める。

### 工程記録の取りまとめ反映（result 受領時・途中報告受領時）

委譲 result と途中報告の受領内容から記録契機を判定し、記録コメント投稿と本文進行状況・結果セクション更新を実行する。

- 実着手: 実装または検証に実着手した事実の報告受領時点で、進行状況の開始日時を初回設定する（委譲起動は実着手と同一視しない。停止・再開で上書きしない）
- 停止: result blocked / failed / delegation-unavailable 受領時、および途中報告で確定した停止の受領時点。停止コメントには再開条件を必須記録し、通知を遅らせない
- 再開・引き渡し（記録コメントなし）: 再委譲・継続指示時と実装完了から完了判定への工程移行はコメントを生成せず、PR 本文と Issue 本文で表現する
- 判断変更: 合意変更を記録するとき。影響しない作業を一律停止しない
- 完了（検証証拠のみ）: 完了判定は case-close が担当し、case-run は完了判定を行わない。verify-only closure では検証証拠種別の記録コメントを残す
- 実行証拠報告は照合入力に限定: 実行担当の実行証拠報告は受入側（case-close）の照合対象に限定され、受入評価の母集団の正ではない。
- 反映手順: テンプレートは `agentdev-workflow-templates` 選定、投稿前検証は [scripts/record-comments.ts](../scripts/record-comments.ts)（fail-closed）、実行は `agentdev_gh` の comment_create / issue_update（読み戻し検証は Tool VERIFY に委任）。

### STEP-S5-1: 配布依存境界の最終変更経路 gate（実装後）

STEP-S5-1: result が `completed-pr` の場合、STEP-S6 に進む前に、実装後の実際の worktree HEAD に対して配布依存境界の最終 gate を行う（実装担当サブエージェントが追加した変更も含めて検査する）。src 側（原本）は `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json` で現在の worktree（実装後 HEAD）の配布物原本ツリーを検査し、.opencode 側（投影）は同スクリプトに `--profile link` を指定して `.opencode/` 投影を検査する。source / link いずれかの profile で違反または検査エラーが残存する場合、最終 gate 全体を通過扱いにしない（投影分離原則）。
checker 実行記録の欠落検出: 本 gate の合格判定では、PR 本文の品質メトリクス表「checker 実行記録（配布依存境界）」必須行に src 側・.opencode 側の実行結果が記録されていることを確認する。
違反検出時の停止契約（adapter result `blocked` とは区別）: 違反検出時は PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録し、STEP-S6 へ進まず case-run を停止する。adapter result は `completed-pr` のまま変更せず `blocked` へ上書きしない。停止理由は「配布依存境界 最終 gate 違反（PR 本文記録済み）」と報告し、SSoT は PR 本文とする。
L2 タイムスタンプ受け渡し: result 状態にかかわらず、STEP-S3・STEP-S4 で計測した L2 タイムスタンプを result に含める。

### verify-only closure の検証実行と SSoT コメント記録

verify-only closure（PR も carrier commit も存在しない Issue 完了）では、変更が存在しないことを理由に必要な検証を省略せず、検証完了のために carrier commit を作成しない。

- 判定: 検証のみと事前確定された case、または実行の結果変更不要が確定した case を正規の判定点とし、判定根拠を Issue コメント（SSoT コメント）に残す
- 3検査の実行: 配布依存境界検査、runtime-unresolved-reference 検査、traceability 検査を通常 case と同一の手順・水準（既知違反と新規違反の分離突合、新規違反 0 件確認、件数突合）で実行する
- 必要な検証の実行: 正規契約（execution contract の test strategy 等）から導出した検証義務に基づく必要な検証を実行する。
- SSoT コメントへの記録: 実行コマンド列（そのまま再実行手順として機能する形式）と結果、実行する検証と実行しない検証の範囲と根拠、検証証跡の必須要素（退避先、終了コード、版、検査範囲、環境ラベル3要素）を Issue コメントへ記録する。
- チャネル分離: SSoT コメントは検証証跡チャネルであり capture チャネルではない。

## 回復系例外手順

### case-auto 子 task 中断回復プロトコル

子 task のライフサイクル事象（bg task 破棄）と成果物のライフサイクル（commit、working tree 変更、PR）を分離して扱い、サブエージェントが破棄されても成果物は worktree に残留する前提を回復の出発点とする。

| 状態 | 判定条件 | 回復 |
|---|---|---|
| (a) commit 済み、PR 未作成 | commit 履歴あり、PR 未作成 | rebase、push、PR 作成代行（case-auto 親ループの責務）、`completed-pr` 記録、case-close 合流の順に進む。子 task 側で再び委譲を起こさない |
| (b) 未コミット変更あり | 未コミット変更残留 | 作業意図整合確認（Issue の受け入れ条件・実装計画との整合）を必須とし、確認できた場合のみ commit・push・PR 作成を代行する。未確認の変更を強制 commit しない |
| (c) クリーン | commit も未コミット変更もなし | 回復対象がないため回復処理をスキップし、当該子 task を pending へ戻す |

- 回収側の記録規律（同一 worktree 複数委譲〔中断→回収〕）: 回収 PR 本文に中断側・回収側両委譲の記録を併記し、完了扱いの前に両成果物の内容同一性を機械確認（diff 空）する。
- rebase で解消できないコンフリクトは Design のコンフリクト解消モデル（3レベルエスカレーション）Level 2/3 へ委譲する。

### orchestration stage モデルへの復帰と並列委譲の回復

stage 再構成規則の原本は `agentdev-workflow-case-auto` SKILL.md「orchestration stage モデル（STEP-3）」節と「停止と再開（STEP-4/5/6）」節が保持し本節は原本を持たない。

- 中断回復後の再開時、現在 stage を永続状態から最も早い未収束 stage として再構成し、全対象収束（fan-in）へ復帰する。
- 実行未試行判定時の再委譲は staggered background fan-out とし、同期実行へ切替えない。
- 対象別 stage 進行度は draft / RU の存在、Root Case Issue state、PR の存在と状態、Epic 実行構成表の証跡から再構成する。
- stage 1 / 2 / 4 の並列委譲子 task は worktree を保持しないため、成果物状態の証跡は当該工程の成果物の durable state（Issue / PR の存在と状態）で行う（stage 1: Root Case Issue 確立と設計 PR〔case-revise 例外経路では設計修正 PR〕。stage 2: canonical な REQ・Decision・Design と execution contract の確定、Standard / Epic・Child Issue 構成、draft・RU 削除完了。stage 4: PR merge、docs・Design の確定、Epic Wave クローズ、Case・Issue クローズ、Capture 回収の記録）。

### background 委譲の起動消失の回復手順

起動直後消失時は会話応答（一時コンテキスト）に依存せず、durable state（worktree の git status・commit、PR の存在、Issue コメント）で帰属を確認して回復する。実行未試行判定時は background で再委譲し（result 状態は付かない）、実行中断判定の継続判断も durable state に基づく（会話コンテキストの推定で判断しない）。

### 委譲起動不能時の事前判定経路と異常終了時事後処理

委譲起動手段が制限された harness で起動できない場合、直ちに `delegation-unavailable` と判断せず次の経路に従う（本経路は起動**前**の事前判定であり、起動**後**の異常終了時事後処理と対象段階が異なり排他的でなく接続する）。

1. 能力検出: 実行担当サブエージェント型の利用可否、起動 API の状態等を検出する。
2. 接合形態の決定: 委譲起動が不可能な場合はプロセス内直接実装を接合形態とする。result 契約（4状態）、3点ゲート、PR 本文 SSoT を self-apply する（同一契約の自己適用であり委譲契約の変更ではない）。
3. 記録: 決定事実と実行結果を SSoT に記録する（`completed-pr` は PR 本文 Findings に self-apply の旨を明記、`blocked` / `failed` は Issue コメントに構造化記録）。

委譲起動失敗・異常終了時（異常終了、実行 command 内部エラー等）は即 `failed` とせず**実装完了、検証未完了**として扱い、次の順で事後処理する:

1. 状況確認: worktree で `git status`・`git diff --stat` により実装の進捗を確認する。
2. 変更残留時: 完了条件・受け入れ基準のキーワードで `git diff` を grep し網羅性を確認し、`bun test`・`bunx tsc` 等で検証可能な状態か確認する
3. 検証が通れば commit・PR 作成して `completed-pr` として処理する（Findings に「委譲異常終了、事後処理で PR 化」を記録）。

### 実行担当の報告契約の詳細と STEP model 連携

重要変更の識別は変更の意味と影響に基づく判断であり、変更ファイル数やキーワードだけの機械判定に置き換えない。検証コマンドは [scripts/run-gate.ts](../scripts/run-gate.ts) 経由で実行し、生ログを返却本文へ展開しない。実行担当サブエージェント自身は case-run workflow の STEP を所有せず、委譲契約（4状態 result）で case-run 側 STEP へ接合する。委譲内で Issue 本文、REQ/Decision/Design を SSoT 再構成（最上位優先）で再取得・再検証し、自然言語の前 STEP result のみに依存しない。

## 関連 Capability Skill とガードレール

- `agentdev-quality-gates`: QG-4 bun test フル suite 正規形（機械受理基準）。integrity checker skill（repo 固有）: check_distribution_boundary.ts（--profile source / --profile link）
- 不変条件（単一 Issue のみ処理、委譲1件の実装実行委譲。blocked/failed の SSoT は Issue コメント、completed の SSoT は PR 本文。verify-only closure では検証証跡は SSoT コメントへ記録し carrier commit を作成しない）
