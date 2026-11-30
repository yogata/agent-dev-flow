# STEP-6/7/9/10/11: 要件doc生成・判定・保存・確認・報告（draft-generation）

> 本 reference は `agentdev-workflow-req-define` SKILL.md の STEP-6、STEP-7、STEP-9、STEP-10、STEP-11 詳細である。
> 要件doc（draft-data）生成、work_type・Scale 判定、ドラフト保存、要件doc確認、完了報告を提供する。
> STEP-8（adversarial-review）は [references/adversarial-review-integration.md](adversarial-review-integration.md) 参照。

## 目次

- STEP-6: 要件doc生成
- STEP-7: work_type・Scale 判定
- STEP-9: ドラフト保存
- STEP-10: 要件doc確認
- STEP-11: 完了報告

## STEP-6: 要件doc生成

### Purpose

構造化 `draft-data` 形式で要件doc本文を生成する。

### Input Resolution

1. SSoT 再構成: テンプレート `.opencode/commands/agentdev/templates/req-define/req-draft.md`（Read）
2. identifier 保持: `new:{topic-slug}`、RU-ID
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き（STEP-2〜5 の確定内容）

### Preconditions

- STEP-5 の Decision判断が完了している

### Procedure

テンプレートを Read し、構造化 `draft-data` 形式に従って生成する。
原本は構造化された `# draft-data` fenced YAML block である。
STEP-5 の Decision禁止ゲート・STEP-4 の文書分類妥当性検証で分離した Design 候補は `artifact_actions`（`artifact: design`）として統合し、`## Design候補` 補助セクションは出力しない。
保存対象は単一の `artifact_actions` 配列に統合する。

`artifact_actions` の `action` が append / update で対象ファイルが既存の場合、生成前に実ファイルを Read し、対象テーブルの表列構造（列数・列順）と追記先セクションの見出し構造を突合する。生成する行と content は突合した実ファイル構造に適合させる。本突合は既存の content 完全確定義務（target_area/content 形式）への追加であり、既存手順を置換するものではない。

#### 局所修正・追記の決定的組立と検査

意味が確定した `artifact_actions` の局所修正・追記本文は、固定スクリプト `scripts/src/assemble-draft-section.ts` を用いて原文から組み立てる。実行ごとに組立・検査スクリプトを生成しない。全面改稿または新規文書では従来どおりモデルが本文を生成できる。

検査順序は「構造・変更前提の検査 → 組立 → 差分・完結性検査 → 意味レビュー（STEP-8） → 指摘反映と影響範囲の再評価」とする。組立前に対象見出しの完全一致・一意性、旧文の存在件数と期待件数、追記位置を確認する。不在・複数一致・件数不一致の場合は組み立てず、判断を要する差分として返す。見出し検索は `search-target-area.ts` と同じ正規化と完全一致規則に従う。

成功時の戻り値は、所在（ファイル・見出し・行）、操作、成否、一致件数、置換件数、前後の検査結果、差分 hunk、および証拠（対象ファイルと原文内容ハッシュ、検査範囲、操作条件、検査器の名前・版・設定、結果に影響する参照対象、実行時刻、前後検査結果と差分の論理サマリ）を中心とする。変更しない本文の再出力を既定にせず、必要に応じレビュー担当が原文と周辺文脈を直接取得する。失敗は `ok: false` と理由・検査結果で示し、非ゼロ終了として適用を抑止する。

検査証拠は、対象内容・版、評価範囲、実行条件、検査器の版・設定、結果に影響する参照対象、前後検査結果と差分を識別できる形で、登録済み req_draft の draft-data 内 `assembly_evidence`（req-draft テンプレートの optional soft-contract）へ保持し、STEP 再開時にそこから再構成する。生の組立入力・出力や一時スクリプトを drafts 配下へ置かず、証拠の寿命は当該定義実行とその再開までとする（case-ready 成功後のドラフト削除は変更しない）。

再開時は純関数 `scripts/src/evidence-match.ts` で保存済み証拠と現在条件（対象ファイル・原文ハッシュ、検査範囲、操作条件、検査器の版・設定、結果に影響する参照対象）を照合し、すべて一致した有効な証拠だけを再利用して同一の検査を再実行しない。欠損・不一致の証拠は検証済みと扱わず、照合結果の区分（組立対象の変更、検査条件の変更）に従い影響する検査を再実行し、意味判断への影響も再評価する。checks_summary・差分サマリ・実行時刻は結果の記録であり照合条件に含めない。一時的な実行結果だけに依存して再開を成立させない。

**design 対応事前確認**: 対象 REQ 行のうち既存行の意味変更を含む場合、`agentdev-traceability` の coverage --req により当該行の design 対応有無を事前確認する。design 対応が欠落する意味変更行を検出した場合は、当該行の design 対応を `artifact_actions`（`artifact: design`）へ組込んだ上で生成を完了する。事前確認を省略した draft を入力とする Case は後段の case-ready lifecycle gate completeness（fail-closed）で停止し得る（missing-design 0 件ゲートが増分ベース〔新規行のみ〕であることへの予防手順。正規所有は case-open Design「意味変更行の design 対応事前確認」節）。

**シグナル語事前走査**: draft の産出・組立工程で、req-spec-boundary-violation-detection 検証ルール（整合性ルールカタログ配下の REQ 仕様境界違反検出ルール）が定めるシグナル語パターンによる事前走査を対象 REQ 行と追記行に対して実施する。走査で検出された行は、ドラフト確定の前に表記ガイダンス（段階名・機能名参照への置換）を適用してから確定する。シグナル語パターンの具体列挙は同検証ルールの定義を正とし、本手順へ複製しない。本走査は事前予防であり、走査対象ルールの exemption 条件整備・ゲート warning 扱いの変更は行わない（実害再発時は既存の仮説に基づく既存統制変更原則の手続で再評価する）。合意済み REQ 行に走査が届かないため明示パス commit が warning で物理ブロックされた場合の構造的再発防止は、case-open Design の停止理由分類の記録候補として扱う。

**finding 由来 draft の target_design 実パス実在確認**: finding 由来の draft で design 操作を `artifact_actions` へ転記する前に、`target_design` の宣言と実配置（docs/designs/{domain}/ 配下の実ファイル）の一致を実パス実在確認（grep による本文一意性確認を含む）で検証する。宣言と実配置が不一致の場合は、slug・該当行番号・文言の3点一致による機械的照合で実配置を正と判定し、不在パスを正として採用しない（配置移動済み文書を旧配置の domain で参照する finding の機械的転記による誤パス更新の防止。正規所有は req-define command Design「finding 由来 draft の target_design 実パス実在確認」節）。

各副ステップ（定義完全性ゲート QG-1、operation_units 生成、depends_on/recommended_order 定義、artifact_actions 生成、target_area/content 形式、Design action 分類根拠出力、test_strategy 生成、review_dispositions 生成）の詳細、フィールドスキーマ、委譲接続点は `agentdev-req-analysis` の req-define detailed gates、および req-define command Design（extension 経由）の各フィールドスキーマを参照。
`target_design`、`canonical_owner`、`on_failure`、`review_dispositions` の出力形式も同 Design を正とする。

### 決定的な局所組立・検査

意味判断はモデルが行い、合意済み変更を既存原文へ反映する操作と構造検査は配布スクリプト `scripts/src/assemble-draft-section.ts` が行う。既存本文の再生成で置き換えず、入力 JSON で `operation`（`replace` / `append`）、対象ファイル、完全一致する `target_area` または `anchor`、変更内容を指定する。

1. 構造を検査し、対象見出しが一意であることを確認する。類似する見出しは選ばない
2. replace は旧文の実在件数を `expected_old_count`（省略時1）と照合し、一致した場合だけ置換する。append は指定した一意な見出し節の末尾へ原文を保持して追記する
3. 組立後に対象の一意性、旧文残存、差分行数を検査する。失敗時は書き込まず、`ok: false` と理由を返す
4. 既定では書込みをせず、所在・操作・成否・一致件数・置換件数・検査結果・差分要約・証拠（対象ファイルと入力ハッシュ、検査範囲、実行条件、検査器の版・設定、結果に影響する参照対象、前後検査結果と差分の論理サマリ、時刻）を JSON で返す。明示的な `--write` の場合だけファイルへ書き込む

**oldText の転記規約（行特定装飾と置換対象部分文面の区別）**: 組立入力の `old_text`（replace 操作の置換対象）へ表の行頭等の行特定のための行頭表記（装飾）を転記しない。`old_text` は置換対象の部分文面のみを保持し、`expected_old_count` 照合と適用前照合（組立時と Definition 適用直前の照合が同一文面を対象とする）の両方をこの部分文面に対して行う。行特定装飾（表の行頭書式、行番号表記等）が必要な場合は対象位置の特定手順として扱い、`old_text` の値には含めない。装飾込みの転記は完全一致検査の誤失敗を生むため行わない。

組立・構造検査を先に完了させ、次に組立差分を確認し、その後に意味レビューを実施する。意味レビューで変更が生じた場合は、組立・差分検査を再実行してから意味を再評価する。STEP 再開時は `scripts/src/evidence-match.ts` の照合ですべて一致した証拠だけを再利用し、同一条件の再検査を繰り返さない。欠損・不一致では影響する検査を再実行して意味判断も再評価する。意味レビューを機械検査の代替にしない。

見出し検出と節境界判定は、行頭（字下げなし）の ```` ``` ```` で開始するコード囲みの内側の行を見出し・節境界として扱わないものとする。閉じの ```` ``` ```` がない場合はファイル末尾までを内側とみなし、言語指定の有無は受理条件とせず、~~~ 等の代替囲み記法は認識しない。この規則は target_area 検索の script 契約（search-target-area.ts）および採番スクリプトの節範囲特定と同一の内容を維持する。コード囲みの外側の見出し検出、正規化、完全一致、旧文存在件数検査の既存挙動は変更しない

### Result

- 構造化 `draft-data`（`work_type`, `scale`, `summary`, `auto_gate`, `agreed_items`, `artifact_actions`, `conflict_resolutions`, `operation_units`, `test_strategy`, `review_dispositions`, `case_open_hints`）

### Evidence

- 生成済み draft-data、QG-1 検証結果、append / update 対象の突合結果（該当時）

### Completion Verification

- 必須 fields が揃い、`execution_groups` を含まないこと。Design 候補が `artifact_actions` へ統合済みであること。append / update 対象の既存ファイルがある場合、表列構造・見出し構造の突合が実施済みであること。既存行の意味変更を含む場合、design 対応事前確認（coverage --req 実査・欠落時 artifact_actions 組込み）が実施済みであること。finding 由来 draft の design 操作転記前には target_design 実パス実在確認（3点一致照合・不在パス不採用）が実施済みであること

### Resume-Idempotency

- 生成は冪等である。再実行時は下書きの確定内容から同一構造を再生成する

## STEP-7: work_type・Scale 判定

### Purpose

work_type（4値）と scale（全 work_type で standard/large 設定可）を確定する。

### Input Resolution

1. SSoT 再構成: なし（draft-data 内情報）
2. identifier 保持: なし
3. 最小 scalar: work_type、scale
4. runtime artifact: draft-data

### Preconditions

- STEP-6 で要件docが生成されている

### Procedure

- **work_type 判定**: ラベルに基づき4値分類（bugfix/feature/maintenance/docs_chore）する。bugfix + Decision必要時は feature に昇格する
- **Scale判断**: `agentdev-workflow-lifecycle` で standard/large を判定する。scale は全 work_type に standard/large を設定でき、大規模 bugfix 等も large/Epic 構成の対象になり得る。large 時はユーザーと分解計画を協議する。実装スコープシグナル確認（ドラフト内に修正候補リスト、検出事項カタログ、影響ファイル一覧等の実装詳細セクション存在時に large 昇格判定、昇格理由をユーザー提示）の詳細は `agentdev-workflow-lifecycle` を参照

### Result

- work_type 確定、scale 確定（全 work_type）

### Evidence

- 判定根拠（ラベル、実装スコープシグナル）

### Completion Verification

- work_type が4値のいずれかであり、scale が standard/large のいずれかであること（scale 判定は全 work_type に対して実施する）

### Resume-Idempotency

- 判定のみで副作用を持たない

## STEP-9: ドラフト保存

### Purpose

要件docをドラフトとして `.agentdev/drafts/` へ保存する。

### Input Resolution

1. SSoT 再構成: なし
2. identifier 保持: topic-slug
3. 最小 scalar: なし
4. runtime artifact: draft-data 本文

### Preconditions

- STEP-8 完了（review 反映済み）または skip 判定済み

### Procedure

全 work_type（feature/bugfix/maintenance/docs_chore）で `.agentdev/drafts/req-draft-{topic-slug}.md` に保存する。
STEP-6 の構造化 `draft-data` 形式（`# draft-data` fenced YAML block）で保存する。
標準データモデル fields を保持する。
`workflow_route` は派生値として保存しない。
後続工程の分岐は `artifact_actions` の存在で決定する（`artifact: req`/`adr` → REQ 保存、`artifact: design` → Design 保存。いずれも case-ready / case-revise の Definition 保存内部責務で実行）。
`summary` 等の人間可読セクションは補助的であり下流処理の正として扱われない。

保存は実行基盤が提供する安全な書込み手段を優先して行い、長大なシェル入力による切断を避ける（手段の具体は実行基盤側の操作規律に委譲）。書込み後は保存ファイルを読み戻し、`# draft-data` fenced YAML block の閉包、全 fields の到達、文字化けの有無を確認して内容の完結性を検証する。切断、欠落、文字化けを検出した場合は完全な保存として扱わず、書込みをやり直す。

保存完了後、保存した draft ファイルを明示パス指定の commit で git 永続化する。commit は対象 draft ファイルの明示パス指定（`git add -- <draft-path>` および `git commit --only -m <message> -- <draft-path>`）のみとし、一括スコープ・スイープ操作（`git add -A` 等のスイープ stage およびパス指定なしの `git commit` を含む）を行わない。ステージングは並列実行安全の手順（共有 working tree のステージ確認を含む）に従い、`git status --porcelain -z` により非対象ファイルが事前ステージされていないか確認し、ステージ済みの他者の変更を含めずに commit する（事前ステージ済みの対象外変更は保護・維持する）。この保存時永続化は case-ready の draft 削除（Form Zero の git rm と同一ステップの commit）と対であり、untracked draft の削除により draft 原本の git 履歴が欠落することを防ぐ。case-revise は commit 済み（tracked）draft の受入確認を行うため、未 commit の draft は後続工程の受入を妨げる。

各副ステップ（実装詳細の分離、auto_gate 完了ゲート、未確定内容の auto_ready 抑止）の詳細、stop_reasons 記録形式、代表 fixture、引用誤検知除外パターンは req-define command Design（extension 経由）「未確定内容の auto_ready 抑止」節、および `agentdev-req-analysis` の req-define detailed gates を参照。

### Result

- `.agentdev/drafts/req-draft-{topic-slug}.md` 保存済み

### Evidence

- 保存ファイルパス、`auto_gate` フィールドの値

### Completion Verification

- ファイルが存在し、draft-data 形式として読み戻し可能であること。読み戻しによる完結性確認（切断・欠落・文字化けなし）が実施済みであること。保存した draft ファイルを明示パス指定の commit で git 永続化済みであること（スイープ操作を行わず、共有 working tree のステージ確認を実施済みであること）

### Resume-Idempotency

- 同一 topic-slug への再保存は上書きであり冪等。保存済み draft の status は durable state として後続工程（Definition 保存内部責務）が参照する

## STEP-10: 要件doc確認

### Purpose

生成した要件docをユーザーに提示する（承認は求めず提示のみ）。

### Input Resolution

1. SSoT 再構成: 保存済み draft ファイル
2. identifier 保持: topic-slug
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- STEP-9 でドラフトが保存されている

### Procedure

生成した要件docをユーザーに提示する（承認は求めず提示のみ）。
差し戻し時は壁打ち継続（STEP-2 へ）。
次コマンド実行を確定の意思表示として扱う。

各副ステップ（複数RU同時入力受付、統合/分離判定、操作単位ごとの出力生成、Epic 規模検出時の記録、Wave 候補/依存関係の記録、OU 構造検証）の詳細、委譲接続点は `agentdev-req-analysis` を参照。
統合/分離判定では生成ドラフト自身の健全性メトリクス（要件行数、関心分類数、成果物種別数）を補助情報として計上し、`agentdev-req-structure-diagnostics` の SPLIT 観点に基づいて SPLIT 要否を自律的意味評価で判断して合意内容に反映する（機械的な点数・閾値・合計点による判定を行わない）。SPLIT 候補と評価した場合は検出シグナルの意味的根拠を添えてユーザーへ提案する。

### Result

- ユーザー提示済み、差し戻し判定結果

### Evidence

- 提示済み draft、SPLIT 予兆の意味評価結果（該当時）

### Completion Verification

- 提示が完了していること。差し戻し時は STEP-2 へ遷移していること

### Resume-Idempotency

- 提示は読取のみで副作用を持たない

## STEP-11: 完了報告

### Purpose

work_type・scale に応じた種別の完了報告を出力する。

### Input Resolution

1. SSoT 再構成: 保存済み draft
2. identifier 保持: topic-slug
3. 最小 scalar: work_type、scale
4. runtime artifact: なし

### Preconditions

- STEP-10 の提示が完了している

### Procedure

完了報告 template に従って出力する。work_type に応じた種別を選択する:

- feature standard → `.opencode/commands/agentdev/templates/req-define/feature.md`
- feature large (Epic) 規模 → `.opencode/commands/agentdev/templates/req-define/feature-epic.md`
- bugfix/maintenance/docs_chore → `.opencode/commands/agentdev/templates/req-define/lightweight.md`

### Result

- 完了報告出力

### Evidence

- 完了報告本文（種別、draft パス）

### Completion Verification

- 選択種別が work_type・scale と一致していること

### Resume-Idempotency

- 報告のみで副作用を持たない

## 関連 STEP

- 前: STEP-5（requirement-development.md）、STEP-8（adversarial-review-integration.md）
- 次: なし（workflow 終了。後続は case-open。Definition の保存は case-ready / case-revise の内部責務）

## 関連 Capability Skill

- `agentdev-req-analysis`: detailed gates、SPLIT 予兆の意味評価
- `agentdev-workflow-lifecycle`: work_type・Scale 判定

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（`.agentdev/drafts/**` のみ作成・編集許可）
- 不変条件（チェックボックスは測可能で一意）
- 不変条件（要件doc構造は req-draft.md テンプレート準拠）
- 不変条件（work_type 判定参照、Issue 階層非決定、operation_units 出力）
- 不変条件（ドラフト保存の安全な書込み手段優先、読み戻しによる完結性確認。手段の具体は実行基盤側に委譲）
