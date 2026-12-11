# 処分工程（inspect-promote）の詳細手順（STEP-1〜STEP-8）

> 本 reference は `agentdev-workflow-inspect-docs` の SKILL.md の処分工程節の制御平面（STEP 一覧）と各 STEP の詳細である。
> 各 STEP は resume point を持つ。再開点は永続状態（ファイル配置）から再構成し、自然言語の会話記憶に依存しない（durable state を正とする再開原則）。

## 目次

- [制御平面（STEP 一覧）](#制御平面step-一覧)
- [STEP-1: 実行前同期](#step-1-実行前同期)
- [STEP-2: inbox スキャン](#step-2-inbox-スキャン)
- [STEP-3: 検出事項分類（暫定分類）](#step-3-検出事項分類暫定分類)
- [STEP-4: 自動 promote（--auto opt-in 時のみ）](#step-4-自動-promote-auto-opt-in-時のみ)
- [STEP-5: adversarial-review](#step-5-adversarial-review)
- [STEP-6: 確定（自律確定判定と HITL 確定）](#step-6-確定自律確定判定と-hitl-確定)
- [STEP-7: 処理実行（promote / reject / defer）](#step-7-処理実行-promote--reject--defer)
- [STEP-8: 完了報告・永続化](#step-8-完了報告永続化)
- [エラー処理](#エラー処理)
- [関連 Capability Skill](#関連-capability-skill)

## 制御平面（STEP 一覧）

処分工程（inspect-promote）は次の8 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち、会話コンテキストに依存せず、永続状態（`.agentdev/backlog/inspect/inbox/`、`.agentdev/backlog/inspect/promoted/`、`.agentdev/backlog/intake/promoted/`、auto-promote-log）から再開点を再構成する。
**finding disposition（STEP-3〜STEP-7 の分類・採用・保留・却下）は独立した resume point 群を構成する。**

| STEP | 名称 | 開始条件 | 結果 |
|---|---|---|---|
| STEP-1 | 実行前同期 | 処分工程の実行開始 | `git pull --ff-only` 完了 |
| STEP-2 | inbox スキャン | 同期完了 | 検出事項一覧（空時は「対象なし」で終了） |
| STEP-3 | 検出事項分類（暫定分類） | 検出事項一覧確定 | 暫定分類結果（promote/defer/reject と根拠） |
| STEP-4 | 自動 promote（`--auto` fast path） | `--auto` 指定かつ暫定分類確定 | `.agentdev/backlog/intake/promoted/inspect-auto-*.md` 投入、auto-promote-log 記録 |
| STEP-5 | adversarial-review | 挿入境界（暫定分類後・HITL 前）到達、発動条件成立 | review 結果の暫定分類反映、または unresolved 停止、または従来フロー継続 |
| STEP-6 | 確定（自律確定判定と HITL 確定） | review 完了または skip | 確定済み分類結果（自律確定分とユーザー承認分） |
| STEP-7 | 処理実行（promote / reject / defer） | 確定完了（自律確定または HITL 承認） | promoted/ 保存、inbox 削除（promote）、即時削除（reject）、inbox 残置（defer） |
| STEP-8 | 完了報告・永続化 | 処理実行完了 | 完了報告、`.agentdev/` 変更の commit/push |

### STEP 間の依存と分岐

- **通常（手動分類）**: STEP-1 → STEP-2 → STEP-3 → （`--auto` 未指定時は STEP-4 を skip） → STEP-5（skip 条件該当時は省略） → STEP-6 → STEP-7 → STEP-8
- **STEP-6 の内訳**: STEP-6 は自律確定判定と HITL 確定で構成する。全検出事項が自律確定可能な場合は HITL 提示なしで STEP-7 へ進む
- **`--auto` 指定時**: STEP-4 で自動 promote 対象を fast path として投入し、手動分類対象のみ STEP-5 以降へ進む
- **inbox 空**: STEP-2 で「対象なし」と報告して終了
- **unresolved な本質的争点**: STEP-5 でユーザー判断事項として停止（STEP-6 へ進まない）

## STEP-1: 実行前同期

- **Purpose**: リモートの最新状態を取り込み、検出事項の分類処理を最新の inbox 状態に対して実行する
- **Input Resolution**: durable state 優先順位に従い `.agentdev/backlog/inspect/inbox/` の現状を読み込む前にリポジトリ状態を同期する
- **Preconditions**: 処分工程の実行開始（inbox に未分類の検出事項が存在する。backlog-auto stage 2 からの再開委譲を含む）
- **Procedure**: `git pull --ff-only` を実行する。失敗時は共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（自動解消しない）
- **Result**: fast-forward 済みの最新リポジトリ状態
- **Evidence**: pull 実行結果（hash、または構造化エラー出力）
- **Completion Verification**: pull が成功していること（エラー出力なし）
- **Resume-Idempotency**: 同期は読み取り側の前処理であり冪等。再実行時は再度 `git pull --ff-only` を実行してよい

## STEP-2: inbox スキャン

- **Purpose**: 処理対象となる検出事項の一覧を確定する
- **Input Resolution**: `.agentdev/backlog/inspect/inbox/*.md`（durable state）を読み込む。自然言語の前 STEP result に依存しない
- **Preconditions**: STEP-1 完了
- **Procedure**: `.agentdev/backlog/inspect/inbox/*.md` を読み込む。空の場合は「対象なし」と報告して終了する
- **Result**: 検出事項一覧（ファイルパス、内容）
- **Evidence**: 読み込んだ検出事項ファイルの一覧
- **Completion Verification**: inbox 配下の全 `.md` ファイルを読み込んだこと
- **Resume-Idempotency**: inbox のファイル構成は durable state そのもの。再開時は常に再スキャンして最新構成を採用する

## STEP-3: 検出事項分類（暫定分類）

- **Purpose**: 各検出事項について promote/defer/reject の暫定分類と根拠を確定する（finding disposition の入口 resume point）
- **Input Resolution**: STEP-2 の検出事項一覧。各検出事項の観点、対象、根拠、source-of-truth 判定、推奨 route は検出事項ファイル本文（durable state）から読み取る
- **Preconditions**: STEP-2 完了、検出事項が1件以上存在
- **Procedure**: 各検出事項について以下を評価し、promote/defer/reject を判定する
  - 明確な不整合 → promote（RU 化対象）
  - 不整合かどうか、採否、範囲、優先度、正とする情報源が未確定 → defer（intake 送付候補）
  - 誤検知、対応不要 → reject
  - 具体的修正対象を持たない再発防止知見 → defer（learning 送付候補）
- **Result**: 暫定分類結果（検出事項ごとの promote/defer/reject 判定と根拠）
- **Evidence**: 検出事項ごとの判定と根拠の記録
- **Completion Verification**: 全検出事項に暫定分類ラベルと根拠が付与されていること
- **Resume-Idempotency**: 暫定分類は会話状態にのみ存在する中間状態である。再開時は STEP-2 の再スキャン結果に対して暫定分類を再構成する。inbox に残存する検出事項は未確定として扱う

## STEP-4: 自動 promote（--auto opt-in 時のみ）

- **Purpose**: 機械的に特定可能で移行先が一意に定まる高確信度検出事項を、HITL を経ずに backlog/intake/promoted/ へ自動投入する（fast path）
- **Input Resolution**: STEP-3 の暫定分類結果
- **Preconditions**: `--auto` が明示指定されていること、STEP-3 完了
- **Procedure**:
  1. **対象判定**: 暫定分類結果のうち、次の**自動 promote 対象カテゴリ**に合致する高確信度検出事項のみを投入対象とする
     - **設計詳細の分離基準違反**（要件行に残留した設計詳細〔HOW〕のうち、機械的シグナルで一意に特定できる high-specificity のもの。判定基準は REQ 構造診断の判断基準「設計詳細の残留検出」）
     - **構造的即時是正**（構文破損、参照残骸等、修正内容が一意に定まる構造的な問題）
  2. **除外判定**: 次のいずれかに該当する検出事項は自動投入対象から除外し、手動分類へ回す
     - **命名**に関する検出事項
     - **分類の意味判断**（文脈解釈を要する曖昧な分類を含む）
     - **Decision 要否判断**を含む検出事項
     - **安定契約例外候補**（公開 command 名、公開入口、ドメイン状態の位置づけ、外部接続契約、安全境界、停止条件の大枠等、外部公開を要する安定契約に該当する可能性があるもの。例外候補の抽出と確信度調整は docs 横断診断の判断基準「安定契約例外の総合判定」に従う）
     - **否定文脈**（「〜しない」「〜以外」等の否定表現によって違反が打ち消される記述）
  3. **投入**: 対象判定と除外判定を満たした検出事項を `.agentdev/backlog/intake/promoted/inspect-auto-{timestamp}-{slug}.md` へ投入する。各投入を `.agentdev/backlog/inspect/promoted/auto-promote-log.md` に追記する（対象検出事項、カテゴリ、投入先ファイル、根拠）
  4. `--auto` 未指定時は本 STEP をスキップし、自動投入を行わない
- **Result**: 自動投入済み検出事項、auto-promote-log 記録
- **Evidence**: `.agentdev/backlog/intake/promoted/inspect-auto-*.md` ファイルと auto-promote-log の追記エントリ
- **Completion Verification**: 自動投入対象が全て投入済みで、各投入がログに記録済みであること
- **Resume-Idempotency**: auto-promote-log 記載済みかつ投入先ファイルが存在する検出事項は自動 promote 確定として再投入しない。再開時はログと投入先ファイルの突合により未投入分のみを処理する
- **revoke**: 誤検知の自動投入は、投入済みファイルの削除とログへの撤销記録により取り消す（revoke 手順は auto-promote-log の運用規約に従う）

## STEP-5: adversarial-review

- **Purpose**: 暫定分類結果を adversarial-review による対論的審議へかけ、分類の妥当性を高める
- **Input Resolution**: 手動分類対象の検出事項とその暫定分類結果（promote/defer/reject 判定と根拠）を入力コンテキストとする
- **Preconditions**: review 挿入境界（暫定分類後・HITL 前）への到達。発動条件は後述の判定に従う
- **Procedure**:
  1. **発動条件判定**: 処分工程は adversarial-review を原則実行する（default-on）。
手動分類対象の検出事項（review 対象）が1件以上存在する場合に発動する。
ユーザー明示指定は通常発動の必須条件ではない
  2. **skip 条件**: `--auto` 経路（fast path）、または手動分類対象の検出事項が0件（inbox 空、全件 fast path 完了）の場合、省略して従来フロー（STEP-6 確定）を継続できる。skip 判断のためだけの新規 HITL、承認点は追加しない
  3. **ユーザー明示指示時**: ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する。専用の検出、専用フラグ、Issue 本文への専用保存、後工程への専用伝播、skip 条件の専用上書き処理を持たない。ただし review 対象（手動分類対象）が存在しない場合は発動しない
  4. **review 呼出**: 手動分類対象の検出事項と暫定分類結果を入力コンテキストとして adversarial-review を呼び出す。
adversarial-review は任意助言手段であり、必須工程、QG、承認ゲート、統制ゲートとして導入しない。
共通契約（入力コンテキスト、返却契約、呼出失敗時取扱い、再 review 条件、停止条件4点）は `agentdev-adversarial-review` を正とし、本 STEP は再定義しない
  5. **結果反映**: accepted finding を暫定分類結果へ反映する。反映で暫定分類の意味内容が変更された場合、STEP-3（検出事項分類）へ戻し再分類する
- **Result**: review 結果反映済みの暫定分類、または unresolved 停止、または従来フロー継続
- **Evidence**: review 呼出の実行記録、accepted finding の反映記録
- **Completion Verification**: accepted finding の反映が完了していること、または unresolved 判定時に停止していること、または skip 条件該当時に従来フローへ遷移していること
- **Resume-Idempotency**: `--auto` により STEP-4 で自動 promote された検出事項は HITL を経由しない fast path であり、本判定、本 review の対象外とする（review 挿入迂回）。skip 条件該当時、呼出失敗時は review を実行せず従来フロー（STEP-6 確定）を維持する。unresolved な本質的争点が残る場合、STEP-6 へ進まずユーザー判断事項として停止する（adversarial-review 自体を恒久的な統制ゲートとしない）。呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を報告した上で従来フローを維持する

## STEP-6: 確定（自律確定判定と HITL 確定）

- **Purpose**: 分類・検証と必要な adversarial-review を経た検出事項について、自律確定判定と HITL 確定により分類を確定する
- **Input Resolution**: STEP-5 の反映済み暫定分類結果（skip 時は STEP-3 の暫定分類結果）。検出事項本文は inbox ファイル（durable state）から読み取る
- **Preconditions**: STEP-5 完了または skip 条件該当、確定対象の検出事項が1件以上存在
- **Procedure**:
  1. **自律確定判定**: 次の**確定権限の3分類**と**人間判断への引き上げ条件**に照らし、取得可能な根拠から promote / defer / reject を確定できる検出事項をユーザー承認なしで確定する。モデルの自己申告による確信度や固定パーセンテージのみで可否を判定しない
  2. **部分自律確定**: 自律確定可能項目とユーザー判断必要項目が混在する場合、未決項目に依存しない項目を先行確定し、ユーザー判断必要項目のみ HITL 対象とする。単純な意見差・形式的最終確認のみを理由とするHITL移送を行わない
  3. **HITL 確定**: 人間判断への引き上げ条件に該当する検出事項のみ分類結果を提示して承認を得る。自律確定済み検出事項は確定内容の報告にとどめ、HITL 提示に含めない。全検出事項が自律確定可能な場合は HITL を発生させない
- **Result**: 確定済み分類結果（自律確定分とユーザー承認分の promote/defer/reject 確定）
- **Evidence**: 自律確定した検出事項ごとの判定と主要根拠、HITL不要と判断した理由、HITL 対象の分類提示内容とユーザー承認の応答（既存の分類結果・実行報告を利用し、新規永続成果物を必須としない）
- **Completion Verification**: 全検出事項が自律確定またはユーザー承認のいずれかで確定していること
- **Resume-Idempotency**: 確定状態は処理実行（STEP-7）の完了状態から逆算して再構成する。処理実行が済んでいない検出事項は未確定と扱い、本 STEP の自律確定判定から再開する（未承認の推定で処理を実行しない）。自律確定項目にユーザー承認は存在しないため、再開時は判定基準に従い再判定する

### 確定権限の3分類（判定表）

判断確定の境界は、次の3分類の判定表で決める。3分類は難易度順の段階構造ではなく、確定権限の判定と判断方法の分類は独立する。

| 確定権限 | 判定条件 | 典型例 |
|---|---|---|
| 正規契約からの導出 | 既存の REQ、Decision、Design、Issue、合意済み内容から結論を導出できる | テンプレート準拠判定、採番、形式検証、確定済み依存からの構成導出 |
| 委譲された裁量 | 複数の妥当な選択肢が存在しても、確定済みの目的、対象範囲、制約、受け入れ条件、外部契約を変更しない範囲で選択権限が委譲されている | 対象範囲内の内部判断、意味を保持する統合・分割、合意済み内容の具体化 |
| 人間に留保された判断 | 新しい目的、価値、優先順位、対象範囲、外部契約、受け入れ条件、恒久規範、既存契約だけでは解決不能な規範間の優先関係を新たに確定する必要がある | 対象範囲変更、破壊的変更の承認、未解決規範矛盾の解消 |

### 人間判断への引き上げ条件（HITL 移送条件の完全な一覧）

次のいずれかに該当する検出事項は、ユーザー判断（HITL）へ移送する。

1. ユーザー固有の目的・価値観・優先順位の新規確定を要する事項
2. 正規情報源間の未解決規範矛盾（解決可能な不一致を含まない）
3. 対論型レビューで未解決が維持された本質的争点のうち、規範間の優先関係の新規確定を要するもの
4. 要件・仕様の対象範囲、外部契約、受け入れ条件、恒久規範の新規決定
5. 既存の明示的な安全境界が要求する操作の承認

次のものは引き上げ条件ではない。

- 判断の難易度、確信度、評価器間の不一致、結果状態、一意解でないこと
- 外部依存の障害（未設定、利用不能、timeout、rate limit、network error、provider error、応答検証失敗等。障害時は判定未確定として扱い、復旧後に正規再開経路で再実行する）

引き上げ条件 1〜4 は、新しい判断の8要素（目的、価値、優先順位、対象範囲、外部契約、受け入れ条件、恒久規範、規範間優先関係）を網羅する。

### 失敗・停止理由の原因別処理対応

| 原因 | 処置 |
|---|---|
| 実装不具合 | 自動回復（正規所有工程の修正ループ） |
| 証拠不足 | 証拠再取得 |
| 外部依存障害 | 再試行または手動による運用上の介入 |
| 運用上の前提不足（認証情報不足、権限不足、ツール操作不足等） | 手動による運用上の介入（人間の権限判断とは区別） |
| 上流成果物の投影・整合不備 | 正規所有工程への差し戻し |
| 正規情報源間の解決可能な不一致 | 権威優先での解消または停止（意味的な自動マージはしない） |
| 正規情報源間の未解決規範矛盾 | 人間判断へ移行 |
| 人間に留保された新しい判断 | 人間判断へ移行 |

## STEP-7: 処理実行（promote / reject / defer）

- **Purpose**: 確定済み分類（自律確定分とユーザー承認分）に従い、検出事項の配置変更（promote 保存、reject 削除、defer 残置）を実行する（finding disposition の出口 resume point）
- **Input Resolution**: STEP-6 の確定済み分類結果、`--auto` 時は STEP-4 の自動 promote 確定状態（auto-promote-log との突合）
- **Preconditions**: STEP-6 完了（確定対象）、STEP-4 完了（自動 promote 対象）
- **Procedure**:
  - **promote 処理**: 確定済みの promote 対象検出事項（自律確定分を含む）を `.agentdev/backlog/inspect/promoted/` へ保存する。元の inbox file は削除する
  - **reject 処理**: 確定済みの reject 対象検出事項（自律確定分を含む）は即時削除する。reject 時の commit message に却下理由を含める（監査証跡の補強）
  - **defer 処理**: defer となった検出事項は `.agentdev/backlog/inspect/inbox/` に残置する。intake/ learning 送付の推奨を報告する
- **Result**: 全検出事項の配置確定（promoted/ 保存済み、削除済み、inbox 残置）
- **Evidence**: 配置後のファイル構成（promoted/、inbox/）、reject を含む commit message
- **Completion Verification**: 全検出事項が promote（promoted/ 保存 + inbox 削除）/ reject（削除）/ defer（残置）/ 自動 promote（投入済み）のいずれかに確定していること
- **Resume-Idempotency**: promoted/ に保存済みの検出事項は promote 確定として再保存しない。inbox から削除済みは reject 確定として復元しない。inbox 残置は未確定または defer のため、auto-promote-log との突合で defer 確定か未処理かを判別する

## STEP-8: 完了報告・永続化

- **Purpose**: 分類結果と後続 route を報告し、`.agentdev/` 配下の変更を永続化する
- **Input Resolution**: STEP-7 の配置確定状態（`git diff --name-only` で `.agentdev/backlog/inspect/` および `.agentdev/backlog/intake/` 配下の変更を確認）
- **Preconditions**: STEP-7 完了
- **Procedure**:
  1. `git diff --name-only` で `.agentdev/backlog/inspect/` および `.agentdev/backlog/intake/` 配下の変更を確認する（auto-promote の backlog/intake/promoted/ 投入、promoted/ への保存、reject に伴う inbox 削除、auto-promote-log 更新を含む）
  2. **変更なし時**: commit/push せず「変更なし」と報告する
  3. **変更あり時**: `git add` は `.agentdev/backlog/inspect/` と `.agentdev/backlog/intake/` を対象とする。
commit message は `chore(agentdev): promote inspect findings`（reject を含む場合は却下理由を含める）。
`git push` を実行する。
push 失敗時は共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（完了扱いにしない）
  4. 完了報告 template（`.opencode/commands/agentdev/templates/inspect-promote/standard.md`）に従い、promote/ defer/ reject/ auto-promote の判定結果と後続 route を提示する。`--auto` 実行時は投入件数、投入先一覧、ログパスを含める。自律確定した検出事項は判定結果、主要根拠、HITL不要と判断した理由を完了報告に含める（既存の実行報告を利用し、新規永続成果物を作成しない）
- **Result**: 完了報告出力、`.agentdev/` 変更の commit/push
- **Evidence**: commit hash、push 実行結果、完了報告
- **Completion Verification**: 変更が commit/push 済みであること（または変更なし報告済み）、完了報告を出力したこと
- **Resume-Idempotency**: commit/push の対象は明示パスに限定され、再実行で未 commit 変更が残っていないかを `git diff --name-only` で再確認できる。push 済み commit の重複実行は発生しない（変更なし時は commit/push を行わない）

## エラー処理

| エラー | 対処 |
|--------|------|
| inbox が空 | 「対象なし」と報告して終了 |
| 検出事項ファイル読込失敗 | 該当ファイルをスキップし、警告を出力 |
| ユーザーが全件 defer | inbox に全件残置し、報告 |
| push 失敗 | git-error-messages 共通 template の該当形式で表示して停止（完了扱いにしない） |
| 実行前同期（`git pull --ff-only`）失敗 | エラーを報告して停止する（自動解消しない） |

## 関連 Capability Skill

- `agentdev-adversarial-review`: 処分工程の review 呼出（共通契約の正規所有者）
- `agentdev-git-worktree`: 実行前同期、並列実行安全ステージングプロシージャ（明示パス stage）
- `agentdev-project-extensions`: project extension 読込
- `agentdev-workflow-lifecycle`: commit message 規約（reject 時の却下理由記載含む）

## 関連ガードレール（SKILL.md で宣言、本 reference は詳細実装）

- ガードレール（ユーザーの明示的な承認なしに採用済み成果物を生成しない。`--auto` による自動 promote 対象、および判定基準に従い自律確定した検出事項を除く）
- ガードレール（`--auto` は明示 opt-in の場合のみ有効。省略時は自動 promote を一切行わない）
- 不変条件（reject された検出事項は即時削除される。即時削除以外の取扱を禁止する）
- 不変条件（defer された検出事項は `.agentdev/backlog/inspect/inbox/` に残す）
- 不変条件（`--auto` 実行の都度、投入対象、根拠を `.agentdev/backlog/inspect/promoted/auto-promote-log.md` に記録する）
- 不変条件（docs-check ルール／検査データ追加候補は独立 route とせず、採用済み成果物の要件化方向または受け入れ条件に含める）
- 不変条件（promote された検出事項のみを `.agentdev/backlog/inspect/promoted/` へ保存する）
