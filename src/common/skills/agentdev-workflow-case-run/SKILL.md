---
name: agentdev-workflow-case-run
description: "case-run workflow 本体。単一 Issue 実行の実行担当サブエージェント委譲と result 4状態処理を制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-run workflow スキル

単一 Issue の番号または URL とブランチ名を受け取り、実行担当サブエージェント1件へ委譲する。実装・検証・PR 作成は委譲先が実行する。成功成果は PR 作成であり、例外の verify-only closure は検証証跡を Issue コメントに保存して終了する。

## 安全境界（不可逆な安全境界の短い箇条書き）

- **worktree 分離**: 引き渡された worktree root 配下でのみ作業し、メインリポジトリ・他 worktree では編集しない。
- **HITL 承認境界**: 利用者に留保された判断の承認を代行しない。
- **QG-1〜QG-4 の合否契約**: QG-3 前置 staleness check は差異検出時に Issue 本文を単独で書き換えず、差異を報告して blocked とする。完了条件チェックボックスの評価・更新と最終完了判定は case-close の責務で、実行の申告だけで完了扱いにしない
- **配布物ゼロ汚染**: 配布物へ REQ-ID・Decision ID・docs/ 参照等のトレーサビリティ情報を直書きせず、対応関係は repository top-level の `traceability/` 配下 sidecar へ登録する。

## 制御平面（STEP 一覧）

| STEP | 実行・出口条件 | 手順 |
|---|---|---|
| STEP-S1 | 単一 Issue を確認し、再開点と引き継ぎ停止を判定 | 本節「STEP-S1」 |
| STEP-S2 | 要件・受け入れ基準・関連 Decision・work_type を照合し、採用根拠照合と実行境界を適用 | 本節「STEP-S2」 |
| STEP-S3 | worktree とブランチを準備し、前置 gate 群を適用 | 本節「STEP-S3」 |
| STEP-S4 | 前置 gate 合格後に adapter 経由で1件を委譲 | 本節「STEP-S4」 |
| STEP-S5 | 3点ゲートと result 4状態の受理。`completed-pr` は配布依存境界の最終 gate へ | 本節「STEP-S5」 |
| STEP-S6 | 最終 gate 合格後、未コミット変更と当該実行の `.agentdev/tmp/` 残存を確認し報告。停止結果では報告のみ | 本節「STEP-S6」 |

### STEP-S1: フェーズ判定・再開ポイント検出

- Issue 番号を解決し単一 Issue 実行モードを確定する。
- Epic Issue 指定時も case-auto 経由の正規呼出へ限定し Wave 処理を行わない。

### STEP-S2: Issue 抽出・確認・判定

- Issue 本文から要件docと受け入れ基準を抽出し `agentdev-workflow-case-define` の品質基準で検証する。
- 採用根拠照合: 依拠する正規成果物の採用状態を、利用者の明示判断または有効な正規決定という採用基準へ照合する。
- execution contract 消費境界: 不足・曖昧さ・矛盾・実現不能の検出時は自律補完せず blocked とする。test strategy は記録済み項目を実行し、必須品質統制の適用要否を再判断しない。
- 検証義務と検証手段を区別して読み取り、区別を保持したまま委譲へ渡す（義務なし手段のみ、手段不明の義務のみの完了条件は実行契約の不足として blocked 対象）。親の受け入れ義務が未投影の場合は非該当扱いにせず、親の横断最終検証義務保持を確認するか投影不完全として blocked 報告する。
- Execution Contract セクション・必須品質統制セクションの存在有無で新旧 Issue を識別し、必須セクション不存在の legacy Issue を新契約項目欠落のみで一律 blocked にしない

### STEP-S3: Worktree 準備と前置 gate 群

- Worktree 作成は `agentdev-git-worktree` に従う。
- STEP-S3-2 worktree precondition gate: worktree 内判定ヘルパーで worktree+ブランチの作成済みと worktree 内在住を検証し、失敗時は起動せず停止報告
- STEP-S3-3 QG-3 前置 staleness check: `agentdev-quality-gates` に従い現行存在確認と件数再計測を実行
- STEP-S3-4 targeted docs guard: docs/** 変更を含む場合に委譲前に実行。
- STEP-S3-5 配布依存境界の事前委譲 gate: `src/common/{commands,skills}/**` 変更を含む場合に必須実行。反映経路の確認（「投影の編集境界（4点）」節を満たすこと）と base ベースライン取得（check_distribution_boundary.ts --root <worktree root> --profile source --json）を行い、ベースラインを委譲プロンプトへ引き渡す。
- stdout 証跡を要する checker は `spawnSync` で status/stdout を分離取得し UTF-8 明示で退避する（`>` リダイレクトや変数格納を使わない）。

### STEP-S4: 実行担当サブエージェント委譲（通常経路）

前置 gate 群（STEP-S3）合格後、実行担当サブエージェント1件へ委譲する。通常経路は本節と「STEP-S5」で完結し、references/ は例外手順・テンプレート・スキーマに限定する。

- 委譲識別子の発行: `DEL-{N}-{seq}`（N = Issue 番号、seq = 同一 Issue への委譲連番）を発行し委譲 prompt の委譲識別情報ブロックへ記録する。実行担当は PR 本文の実行識別情報セクションへ転記する
- 構造化文脈の直列化指示: 委譲時最小契約の inputs に構造化文脈（10意味）を直列化して含める。形式・雛形・委譲契約必須要約の埋め込みは [delegation-prompt-construction](references/delegation-prompt-construction.md)「構造化文脈の直列化（委譲時）」「委譲契約必須要約（雛形埋め込み）」を正とする
- MUST NOT DO セクションの必須化: 委譲 prompt に MUST NOT DO セクションを必須で記載する（記載要件は [capture-boundaries](references/capture-boundaries.md)「Subagent 委譲プロトコルの MUST NOT DO 記載要件」節）
- 委譲 prompt の必須指示一覧（検証義務と検証手段の分離、反例申告、stdout 証跡退避等）は [delegation-and-result](references/delegation-and-result.md)「STEP-S4 委譲 prompt の必須指示一覧」をテンプレートとして使用する
- run-gate.ts run の呼出し形態: 委譲内および当該実行の検証コマンドは `run-gate.ts` 経由で実行する（`run --label <ラベル> [--case <Case番号>] [--revision <HEAD SHA>] [--timeout-sec <秒>] -- <検証コマンド...>`。生ログ退避・一行サマリ・reclaim の契約は「検証結果の表示（生ログ抑止）」節を正とする）
- 兄弟変更集合の交差検査の発火条件: commit・push の直前に、同一 Wave 内で並列実行中の兄弟 Issue が存在する場合のみ実施し、単独実行時はスキップする（手順は [delegation-and-result](references/delegation-and-result.md)「並列兄弟 branch 実差分交差確認」節）
- 結果受領と恒久証跡の区別: 委譲 result と検証証跡は PR 本文、Issue コメント、run-gate の一行サマリと meta 退避ファイルで受領し、一時 session 通信（子 task 応答）を受領経路としない。run-gate の一行サマリと meta 退避ファイルは実行中の親子間の受け渡し（工程間引継ぎ資材）であり、恒久証跡は PR 本文と Issue コメントへ記録する（終了コードと標準出力・標準エラーの要点を含む）。委譲起動直前・直後に JST の壁時計タイムスタンプを記録する
- 一時資材（検証用 remote、clone、退避ログ等）の作成・利用・回収義務を委譲 prompt へ渡し、STEP-S5 で片付け結果・残件を確認する

### STEP-S5: result 受理（通常経路）

- 3点ゲート: 委譲応答が4状態 result のいずれか1状態と状態別必須欄を満たすかを必須検査する（4状態と必須欄の正は「Result 契約と3点ゲート」節）
- completed-pr の受理: commit hash・PR URL を受領し、PR が durable state に実在することを読み取り専用の確認で確かめてから受理する（手順の正は「Result 契約と3点ゲート」節）。受理後は STEP-S5-1 最終 gate へ進む
- verify-only closure の受理: PR も carrier commit もない完了は完了経路 `verify` を付した completed-pr として受理し、必須項目は SSoT コメントである（不足判定と受理条件の正は「Result 契約と3点ゲート」節）。検証実行と SSoT コメント記録の手順は [delegation-and-result](references/delegation-and-result.md)「verify-only closure の検証実行と SSoT コメント記録」節を例外手順として使用する
- blocked / failed: SSoT 記録済みのためエラー処理に従い停止報告する。delegation-unavailable: 実行未試行のため `pending` に戻す
- 委譲応答の記録反映: 記録契機の判定と記録コメント投稿の手順は [delegation-and-result](references/delegation-and-result.md)「工程記録の取りまとめ反映」節（投稿前検証 `record-comments.ts`〔fail-closed〕、実行は `agentdev_gh` の comment_create / comment_update / issue_update。本文は body_file で渡し、読み戻し検証は Tool VERIFY に委任し、成功結果の sha256 を本文ファイルから計算した値と機械的に比較する）
- STEP-S5-1: result が `completed-pr` の場合、実装後の実際の worktree HEAD に対して配布依存境界の最終 gate を行う。手順と違反検出時の停止契約は [delegation-and-result](references/delegation-and-result.md)「STEP-S5-1: 配布依存境界の最終変更経路 gate（実装後）」節を正とする
- 委譲応答が4状態のいずれでも確定しない場合（起動消失・起動失敗・異常終了・応答途絶）は即 failed と確定せず、durable state からの再開点5区分による状態分類へ渡す。手順は [delegation-and-result](references/delegation-and-result.md)「回復系例外手順」各節

### 投影の編集境界（4点）

投影の編集境界は次の4点とする（正はマルチホスト原本モデル Design「投影モデルと installer 対象選択」節）。

1. 利用プロジェクトでは、すべての投影を直接編集しない。
2. ジャンクション投影は自己ホスト開発でも編集せず、原本である `src/` 配下のみを編集する。
3. copy 投影（`.opencode/skills/repo-*`）は、原本を変更する自己ホストの Case だけが、原本と同一内容を同じ変更内で写し取る（作業用 worktree でも同じ変更内で写し取る。投影を独自には編集しない。全量整合性検査の pre-push が worktree root で copy 投影整合を検査するため）。
4. merge 後の main での同期は逸脱の修復用とする。

### STEP-S6: クリーンアップ確認・完了報告

- 未コミット変更あり時は報告してユーザーの指示に従い、自動的な破棄・コミットを行わない。
- 完了報告に result 状態・commit hash・PR URL（verify-only closure 時は SSoT コメントの記録済み確認）と L2 内訳（JST）を含める
- 配布物本体の ADF-COVERS 宣言の除去は、対応関係の移行先（docs 配下の正規成果物の inline 宣言または `traceability/` 配下 sidecar）が成立していることを条件に行う。coverage 突合では implementation 役割かつ producer 側パスの対応関係を、対応関係の表現形式を区別せずに認定する。

## case-run internal lifecycle フェーズと STEP 識別子の対応

case-run は orchestration stage（case-auto 所有）と区別し、case-run internal lifecycle（case-run 所有）を管理する。harness execution mechanism と external execution boundary の用語境界は [harness-delegation](references/harness-delegation.md)「external execution boundary と harness execution mechanism の用語境界」節を正とする。

| STEP 識別子 | 対応フェーズ | 再開条件（precondition） |
|---|---|---|
| `prepare` | 準備フェーズ（STEP-S1〜S3） | worktree+ブランチが存在しない |
| `execute` | 実装フェーズ（STEP-S4 委譲内の実装・検証） | work plan が未完了 または チェックボックス未完了 |
| `submit` | 提出フェーズ（STEP-S4 後半〜STEP-S6） | PR が未作成 |

STEP 識別子は workflow 内安定識別子であり、command 固定番号とは区別する。Input Resolution は永続状態の優先順位（SSoT 再構成、identifier 保持、最小 scalar〔保持しない〕、runtime artifact）で入力を再構成し、自然言語の前 STEP result のみに依存しない。

## 再開プロトコル（resume protocol）

安定した STEP ID と永続状態で再開点を復元する（verify-only closure は SSoT コメント確認で再開）。未決判断に依存する部分を保留し、依存しない作業を停止しない。

## 単独工程からの実装・検証接続（v5 有限実行モード）

確定済み設計・有限な実装対象・既存の検証条件を入力に、実装・検証だけを同じ委譲契約で実行する。

## 委譲結果と停止

- 委譲 result の検査・4状態処理・SSoT 契約は公開知識節「Result 契約と3点ゲート」を正とする。
- **blocked 正規再開経路**: Issue scope 内の内部実装上の影響は自律処理する。Issue scope、完了条件、REQ/Decision/Design、必須品質統制の追加変更が必要な場合は blocked とし、Root Case 指定の正規再開経路に従う。
- **範囲外修正承認経路**: 完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外（親 Epic の対象範囲の外を含む）に及ぶと判定して停止した場合、修正が Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わないときに限り、case-run Design「承認・HITL 境界」節の範囲外修正承認経路をとる。手順は次の順序で行う。
  1. 停止記録（hold）の停止コメントに承認要求を明記して自走を停止する。
  2. 利用者が Case の Issue に投稿する承認のコメントを待機する。承認者と承認日時は承認コメントから観測する。
  3. 再開後、修正の着手前に、承認の根拠（承認コメントの参照、対象とする修正、上記の変更を伴わない根拠）を判断変更の記録として Case の Issue コメントへ残す。撤回対象は当該修正を含まない「主な変更対象」の旧宣言とし、空欄や「該当なし」にしない。
  4. 停止時点で PR がある場合は同じ PR で修正し、ない場合は修正を含めて PR を作成する。
  5. PR 作成の直前に base が main であることと worktree の分岐点を再確認する。
  6. 修正後に当該 Issue の検証を再実行する。
- 承認が得られない場合、または修正が上記の変更を伴う場合は blocked を維持し、Root Case 指定の正規再開経路に従う。
- 文書変更時は対象 root で docs 整合性検査を実行し、結果を PR 本文に記録して case-close へ連携する。

## トレーサビリティ能力の利用

委譲内で `agentdev-traceability` の coverage を利用し、実現成果物と恒常的な検証手段へ対応を付ける。consumer distribution closure の成果物は `traceability/` の component / package 単位 sidecar、producer 側の正規成果物は inline `ADF-COVERS` 宣言または sidecar を用いる。新規配布物ではこの規約を委譲 prompt へ渡し、前置・最終 gate も維持する。

## 工程記録の取りまとめ反映（記録契機）

記録契機は停止・判断変更・検証証拠。着手・引き渡し・再開ではコメントを生成しない。実着手報告で進行状況の開始日時を一度だけ設定し、停止・判断変更の途中報告は result 確定を待たず反映する（手順の詳細は [delegation-and-result](references/delegation-and-result.md)「工程記録の取りまとめ反映」節）。

## 重要変更の通知と結果説明

委譲契約に重要変更の識別と報告を含める。利用者判断が必要なら `blocked` に従い、照合・影響評価・更新・再検証を通知で代替しない。STEP-S6 の報告には変更した重要事項、見込みと実績の違い、残る影響、未完了事項を含め、成功・失敗・未確認・中断を区別して報告する。

## 検証結果の表示（生ログ抑止）

検証・整合性検査の標準出力と標準エラーは Case に紐づく一時領域へ退避し、親への返却本文に生ログを流さない。終了コードは子プロセスの値をそのまま透過し、表示の縮約で終了コード・失敗・出力欠落・検査範囲を成功に変換しない。返却サマリを取り損ねた中断済み run は `reclaim --meta <meta.json>` で結果行を復元する。

## 公開知識節：実行担当委譲契約（外部実行アダプター）

本節は公開知識節（workflow STEP を持たない）であり、担当 workflow は case-run である。

### 入力/出力/副作用と実行モデル

**入力**: worktree root（相対パス）、ブランチ名、対象 Issue 番号、実行 command 指定。

case-run 本体は単一 Issue で実行担当サブエージェントを委譲起動し（委譲1件、Epic・Wave の実行制御は case-auto orchestration stage 3 が単一所有）、result を処理する。実行担当サブエージェント（外部実行基盤〔AGENTS.md で選定〕のエージェント型、1 Issue あたり1起動、再解釈・再設計しないアダプター）は委譲 prompt 内で実行 command を起動する。

### 実行担当サブエージェントの責務

1. **Issue 読込と context 再確認**: Issue 本文・受け入れ基準を読み込み、Decision/ REQ/ Design/ docs/ repository context を再確認して矛盾を排除する。
2. **実装、検証、PR 作成**: 実行 command に従い evidence-backed に実装し、品質ゲートを通して Custom Tool `agentdev_gh` の pr_create で PR を作成する。PR 作成前に `agentdev-traceability` の check で対象要件を9検出項目（`malformed-declarations`、`unknown-roles`、`unknown-req-refs`、`invalid-artifact-paths`、`missing-design`、`missing-implementation`、`missing-verification`、`policy-invalid`、`duplicate-inconsistencies`）で検査し、Decision 対応の欠落は検出対象に含めない。check の結果（9検出項目別の件数と不合格時の対応）は PR 本文の検証差分へ記録する。tsconfig*.json 変更検出時は意図した変更とコンパイラのメタデータ書き戻しの区別を警告として確認する（自動破棄しない）。
3. **blocker 処理と result 返却**: 回答可能な blocker は実行 command 内で再評価でき、result 契約に従い case-run へ返却する

実行担当サブエージェントのファイル検索・内容検索・ディレクトリ列挙は実行基盤の内蔵ツールを使用し、bash 内蔵コマンドを標準手順としない（bash が本来必要な処理と fail-open 代替探索は対象外）。

### Result 契約と3点ゲート

実行担当は `completed-pr`（実装完了、PR 作成済み。**commit hash・PR URL** を伴う）、`blocked`（回答可能な blocker。詳細は **Issue コメント** に SSoT 記録）、`failed`（repository context で回答不能な blocker。詳細は **Issue コメント** に構造化記録）、`delegation-unavailable`（委譲起動不能。実行未試行のため `pending` に戻し case-run を停止）のいずれか1状態を返す。SSoT: 成功は **PR 本文**、blocked/ failed は **Issue コメント**。一時コンテキスト、ローカル変数、中間ファイルは SSoT としない。

case-run は4状態 result と状態別必須欄を検査する（`completed-pr`: commit hash、PR URL。停止: 理由と再開情報〔SSoT 記録先含む〕。停止に PR URL・commit hash は不要。必須欄欠落の応答を `completed-pr` として扱わない。実装・検証の要約は3点検査の通過を代替しない。不足時は再開して欠落情報を求める）。`completed-pr` の受理には、PR が durable state に実在することの読み取り専用確認を必須とする（委譲応答の PR URL と実状態の照合。実在確認不能は受理しない。検索へのフォールバックは使用せず、取得不能を不存在の証拠にしない）。不受理応答の対応前に durable state を確認し、PR が実在する場合は再実行せずに成果物を回収し、それ以外は再開点分類（再開点5区分）に従って再開する。PR も carrier commit もない verify-only closure は完了経路 `verify` を付した completed-pr として受理し、必須項目は SSoT コメントである（PR URL・commit hash は不要。不足扱いにしない）。結果状態は既存4値のままとし、5つ目の結果状態を追加しない。

#### 最終返却本文のサマリ上限

case-run への最終返却本文（result の報告本文）は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目で構成し、本文の上限目安を 1,500 文字以内とする。上限を超過する場合も八項目と詳細参照先を欠落させず、超過旨を明示する。長大な詳細は Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または Issue・PR 等の既存権限で参照できる場所に置き、返却本文にはその参照のみを含める。報告用ステータスは4状態を変更せず、サマリの `completed` から PR 完了やゲート合格を導出しない。`delegation-unavailable` は実行未試行のため実行担当のサマリ返却対象外。

### 責務境界

workflow state 管理は case-run、Epic orchestration は case-auto、チェックボックスの評価・更新と最終完了判定は case-close、req-define のアーキテクチャ確認は `agentdev-workflow-case-define` の責務。実行担当サブエージェント、外部実行基盤はチェックボックスを更新しない（case-close が別コンテキストで評価する）。

### 配置契約と STEP model 連携、委譲抽象IF

- Findings/ Capture 候補は PR 本文の `## Findings / Capture候補` に記述する（capture 境界は [capture-boundaries](references/capture-boundaries.md) 参照）。`.agentdev/backlog/intake/`、`.agentdev/backlog/learning/` を直接変更しない
- Design レベルの詳細（schema、enum、判定表等）は PR 本文の `## Design確定候補` に記録する（`## Findings / Capture候補` とは別セクション）。
- 実行担当サブエージェントは case-run workflow の `execute` STEP から委譲起動され、委譲契約で接合する（実行担当側に STEP を所有しない）。

### adversarial-review 統合（case-run: adapter 委譲内）

最初の実装変更前に実施する。正規原本は共通配布 Skill `agentdev-adversarial-review` の「caller integration 共通契約」節と caller integration 共通実行手続であり、本節は重複定義しない。default-on であり、実装方針が自明で意味的決定が存在しない場合（既確定 Design の機械的反映、単一ファイル編集等）は skip して従来フローを継続し、skip 判定理由と代替自己反証（却下案・緩和策・unresolved なしの確認）を PR 本文へ必須記録する（silent skip 禁止）。既確定文書の変更・追加・撤回が必要な場合、要件・仕様問題検出時、unresolved な争点またはユーザー判断事項が残る場合は、最初の実装変更を行わず result を `blocked` として返す。副作用境界は `semantic_review`（書き込み禁止型）、新規 artifact 非生成。

## 公開知識節：case-run オーケストレーション知識

本節は公開知識節（workflow STEP を持たない）であり、担当 workflow は case-run である。

### 準備フェーズの既知の制約（Windows + ジャンクション環境）

メインリポジトリの `.opencode/` 配下ジャンクションリンクは git worktree へ伝播しない。ジャンクション投影の再作成は行わず、worktree を検査対象とする checker は main root 実体から `--root` 指定で実行する。

### driver サブエージェント引き継ぎプロンプト制約

Windows + ジャンクション環境の worktree では `.agents/skills/agentdev-*`、`.opencode/commands/agentdev/` が空になる（ジャンクション未伝播）。

- worktree 内の `.opencode/` ジャンクション投影（`skills/agentdev-*`、`commands/agentdev`）は空（ジャンクション未伝播）。copy 投影 `.opencode/skills/repo-*` は実ディレクトリとして伝播する
- source（`src/` 配下）のみを編集する。投影の編集境界は「投影の編集境界（4点）」節を正とする
- 起動プロンプトテンプレートは [subagent-protocol](references/subagent-protocol.md)「driver 起動プロンプトテンプレート（Windows + ジャンクション環境）」を参照

### 参照先

| トピック | 参照先 |
|----------|--------|
| STEP-S4 委譲・STEP-S5 result 処理・最終 gate・回復 | [delegation-and-result](references/delegation-and-result.md) |
| 委譲起動環境・result 受領・evidence 確認・実行形式 | [harness-delegation](references/harness-delegation.md) |
| 委譲プロンプト構築・委譲識別情報・構造化文脈の直列化 | [delegation-prompt-construction](references/delegation-prompt-construction.md) |
| キャプチャ境界定義 | [capture-boundaries](references/capture-boundaries.md) |
| 自律修正ループ、CI 対応ループ、エラー回復 | [self-healing-and-errors](references/self-healing-and-errors.md) |
| サブエージェント編集安全手順 | [subagent-protocol](references/subagent-protocol.md) |
| 試験影響範囲判定 | [test-scope-selection](references/test-scope-selection.md) |

### See Also

- **agentdev-workflow-lifecycle**: work_type 判定基準、フェーズ定義
- **agentdev-epic-tracker**: Epic 実行構成表の子状態更新プロトコル

## 関連ガイドライン

- **Windows PowerShell 外部 CLI 出力のエンコーディング防御**: PowerShell 経由の gh / git 出力は STEP-S3 の stdout 証跡規定に従い UTF-8 明示で取得する。
- **テスト戦略（TS）標準手順**: 関数削除を伴う Issue の test strategy には、削除対象関数の全使用箇所 grep 確認手順を含める（詳細は `agentdev-workflow-case-define` 参照）
- **エラー処理**: result が blocked/ failed の場合、Issue コメント（SSoT）を参照して停止理由、再開ポイントを報告する
