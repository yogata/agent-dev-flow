# STEP-6〜11: 要件doc生成・判定・保存・確認・報告（steps-draft）

> 本 reference は `agentdev-workflow-req-define` SKILL.md の STEP-6、STEP-7、STEP-8、STEP-9、STEP-10、STEP-11 詳細である。
> 要件doc（draft-data）生成、work_type・Scale 判定、adversarial-review 挿入境界、ドラフト保存、要件doc確認、完了報告を提供する。

## 目次

- [STEP-6: 要件doc生成](#step-6-要件doc生成)
- [決定的な局所組立・検査](#決定的な局所組立検査)
- [STEP-7: work_type・Scale 判定](#step-7-work_typescale-判定)
- [STEP-8: adversarial-review](#step-8-adversarial-review)
- [STEP-9: ドラフト保存](#step-9-ドラフト保存)
- [STEP-10: 要件doc確認](#step-10-要件doc確認)
- [STEP-11: 完了報告](#step-11-完了報告)
- [req-draft テンプレート注記](#req-draft-テンプレート注記)
- [重要変更の通知と結果説明](#重要変更の通知と結果説明)
- [関連 STEP / 関連 Capability Skill / 関連ガードレール](#関連-step)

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

- 局所修正・追記の決定的組立と検査、および決定的な局所組立・検査の詳細手順は本ファイルの「決定的な局所組立・検査」節を参照する。
- req-draft テンプレートの各キーの詳細注記は本ファイルの「req-draft テンプレート注記」節を参照する。

### Result

- 構造化 `draft-data`（`work_type`, `scale`, `summary`, `auto_gate`, `agreed_items`, `artifact_actions`, `conflict_resolutions`, `operation_units`, `test_strategy`, `review_dispositions`, `case_open_hints`）

### Evidence

- 生成済み draft-data、QG-1 検証結果、append / update 対象の突合結果（該当時）

### Completion Verification

- 必須 fields が揃い、`execution_groups` を含まないこと。Design 候補が `artifact_actions` へ統合済みであること。append / update 対象の既存ファイルがある場合、表列構造・見出し構造の突合が実施済みであること。既存行の意味変更を含む場合、design 対応事前確認（coverage --req 実査・欠落時 artifact_actions 組込み）が実施済みであること。finding 由来 draft の design 操作転記前には target_design 実パス実在確認（3点一致照合・不在パス不採用）が実施済みであること

### Resume-Idempotency

- 生成は冪等である。再実行時は下書きの確定内容から同一構造を再生成する

## 決定的な局所組立・検査

STEP-6 の局所修正・追記の決定的組立と検査、決定的な局所組立・検査の詳細手順である。

### 局所修正・追記の決定的組立と検査

意味が確定した `artifact_actions` の局所修正・追記本文は、固定スクリプト `scripts/src/assemble-draft-section.ts` を用いて原文から組み立てる。実行ごとに組立・検査スクリプトを生成しない。全面改稿または新規文書では従来どおりモデルが本文を生成できる。

検査順序は「構造・変更前提の検査 → 組立 → 差分・完結性検査 → 意味レビュー（STEP-8） → 指摘反映と影響範囲の再評価」とする。組立前に対象見出しの完全一致・一意性、旧文の存在件数と期待件数、追記位置を確認する。不在・複数一致・件数不一致の場合は組み立てず、判断を要する差分として返す。見出し検索は `agentdev-design-file-manager` が提供する対象領域検索スクリプトと同一の正規化と完全一致規則に従う。

成功時の戻り値は、所在（ファイル・見出し・行）、操作、成否、一致件数、置換件数、前後の検査結果、差分 hunk、および証拠（対象ファイルと原文内容ハッシュ、検査範囲、操作条件、検査器の名前・版・設定、結果に影響する参照対象、実行時刻、前後検査結果と差分の論理サマリ）を中心とする。変更しない本文の再出力を既定にせず、必要に応じレビュー担当が原文と周辺文脈を直接取得する。失敗は `ok: false` と理由・検査結果で示し、非ゼロ終了として適用を抑止する。

検査証拠は、対象内容・版、評価範囲、実行条件、検査器の版・設定、結果に影響する参照対象、前後検査結果と差分を識別できる形で、登録済み req_draft の draft-data 内 `assembly_evidence`（req-draft テンプレートの optional soft-contract）へ保持し、STEP 再開時にそこから再構成する。生の組立入力・出力や一時スクリプトを drafts 配下へ置かず、証拠の寿命は当該定義実行とその再開までとする（case-ready 成功後のドラフト削除は変更しない）。

再開時は純関数 `scripts/src/evidence-match.ts` で保存済み証拠と現在条件（対象ファイル・原文ハッシュ、検査範囲、操作条件、検査器の版・設定、結果に影響する参照対象）を照合し、すべて一致した有効な証拠だけを再利用して同一の検査を再実行しない。欠損・不一致の証拠は検証済みと扱わず、照合結果の区分（組立対象の変更、検査条件の変更）に従い影響する検査を再実行し、意味判断への影響も再評価する。checks_summary・差分サマリ・実行時刻は結果の記録であり照合条件に含めない。一時的な実行結果だけに依存して再開を成立させない。

**design 対応事前確認**: 対象 REQ 行のうち既存行の意味変更を含む場合、`agentdev-traceability` の coverage --req により当該行の design 対応有無を事前確認する。design 対応が欠落する意味変更行を検出した場合は、当該行の design 対応を `artifact_actions`（`artifact: design`）へ組込んだ上で生成を完了する。事前確認を省略した draft を入力とする Case は後段の case-ready lifecycle gate completeness（fail-closed）で停止し得る（missing-design 0 件ゲートが増分ベース〔新規行のみ〕であることへの予防手順）。要求文書への ADF-COVERS 宣言コメント行のみの追加・修正は既存 REQ 行の意味変更に含めず、design 対応事前確認を発動しない。

**シグナル語事前走査**: draft の産出・組立工程で、REQ 仕様境界違反検出の整合性ルール（IR シグナル語パターンを定める検証ルール）による事前走査を対象 REQ 行と追記行に対して実施する。走査で検出された行は、ドラフト確定の前に表記ガイダンス（段階名・機能名参照への置換）を適用してから確定する。シグナル語パターンの具体列挙は同検証ルールの定義を正とし、本手順へ複製しない。本走査は事前予防であり、走査対象ルールの exemption 条件整備・ゲート warning 扱いの変更は行わない（実害再発時は既存の仮説に基づく既存統制変更原則の手続で再評価する）。合意済み REQ 行に走査が届かないため明示パス commit が warning で物理ブロックされた場合の構造的再発防止は、case-open の停止理由分類の記録候補として扱う。

**finding 由来 draft の target_design 実パス実在確認**: finding 由来の draft で design 操作を `artifact_actions` へ転記する前に、`target_design` の宣言と実配置（Design 領域〔`agentdev-design-file-manager` が管理する Design 文書の保存先ディレクトリ〕配下の実ファイル）の一致を実パス実在確認（grep による本文一意性確認を含む）で検証する。宣言と実配置が不一致の場合は、slug・該当行番号・文言の3点一致による機械的照合で実配置を正と判定し、不在パスを正として採用しない（配置移動済み文書を旧配置で参照する finding の機械的転記による誤パス更新の防止）。

各副ステップ（定義完全性ゲート QG-1、operation_units 生成、depends_on/recommended_order 定義、artifact_actions 生成、target_area/content 形式、Design action 分類根拠出力、test_strategy 生成、review_dispositions 生成）の詳細は [steps-requirement-development.md](steps-requirement-development.md) の各ゲート節、および本ファイルの「req-draft テンプレート注記」節を参照する。
`target_design`、`canonical_owner`、`on_failure`、`review_dispositions` の出力形式も「req-draft テンプレート注記」節を正とする。

### 決定的な局所組立・検査の手順詳細

意味判断はモデルが行い、合意済み変更を既存原文へ反映する操作と構造検査は配布スクリプト `scripts/src/assemble-draft-section.ts` が行う。既存本文の再生成で置き換えず、入力 JSON で `operation`（`replace` / `append`）、対象ファイル、完全一致する `target_area` または `anchor`、変更内容を指定する。

1. 構造を検査し、対象見出しが一意であることを確認する。類似する見出しは選ばない
2. replace は旧文の実在件数を `expected_old_count`（省略時1）と照合し、一致した場合だけ置換する。append は指定した一意な見出し節の末尾へ原文を保持して追記する
3. 組立後に対象の一意性、旧文残存、差分行数を検査する。失敗時は書き込まず、`ok: false` と理由を返す
4. 既定では書込みをせず、所在・操作・成否・一致件数・置換件数・検査結果・差分要約・証拠（対象ファイルと入力ハッシュ、検査範囲、実行条件、検査器の版・設定、結果に影響する参照対象、前後検査結果と差分の論理サマリ、時刻）を JSON で返す。明示的な `--write` の場合だけファイルへ書き込む

**oldText の転記規約（行特定装飾と置換対象部分文面の区別）**: 組立入力の `old_text`（replace 操作の置換対象）へ表の行頭等の行特定のための行頭表記（装飾）を転記しない。`old_text` は置換対象の部分文面のみを保持し、`expected_old_count` 照合と適用前照合（組立時と Definition 適用直前の照合が同一文面を対象とする）の両方をこの部分文面に対して行う。行特定装飾（表の行頭書式、行番号表記等）が必要な場合は対象位置の特定手順として扱い、`old_text` の値には含めない。装飾込みの転記は完全一致検査の誤失敗を生むため行わない。

組立・構造検査を先に完了させ、次に組立差分を確認し、その後に意味レビューを実施する。意味レビューで変更が生じた場合は、組立・差分検査を再実行してから意味を再評価する。STEP 再開時は `scripts/src/evidence-match.ts` の照合ですべて一致した証拠だけを再利用し、同一条件の再検査を繰り返さない。欠損・不一致では影響する検査を再実行して意味判断も再評価する。意味レビューを機械検査の代替にしない。

見出し検出と節境界判定は、行頭（字下げなし）の ```` ``` ```` で開始するコード囲みの内側の行を見出し・節境界として扱わないものとする。閉じの ```` ``` ```` がない場合はファイル末尾までを内側とみなし、言語指定の有無は受理条件とせず、~~~ 等の代替囲み記法は認識しない。この規則は `agentdev-design-file-manager` が提供する対象領域検索スクリプトの契約および採番スクリプトの節範囲特定と同一の内容を維持する。コード囲みの外側の見出し検出、正規化、完全一致、旧文存在件数検査の既存挙動は変更しない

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

## STEP-8: adversarial-review

### Purpose

要件候補に対して adversarial-review を原則実行し（default-on）、本質的争点を要件確定前に解消する。
default-on 原則、発動条件判定と review 呼出の分離、skip 条件の一般形、呼出契約、accepted finding 反映の呼出元責務、再 review 条件、呼出失敗時取扱い、非発動時の記録義務は `agentdev-adversarial-review` が提供する adversarial-review caller integration の共通実行手続を参照する。

### Input Resolution

1. SSoT 再構成: 要件候補（draft-data、`agreed_items`、`artifact_actions`、Decision判断結果、Scale判断結果）
2. identifier 保持: なし
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き

### Preconditions

- STEP-7（Scale判断: feature）または work_type 判定（feature 以外）が完了しており、STEP-9（ドラフト保存）の前であること
- 局所修正・追記を含む場合、本ファイルの「決定的な局所組立・検査」節の構造・変更前提検査、決定的組立、差分・完結性検査が完了していること

### Procedure

review に進む前に、ドラフトの構造検査、決定的組立、組立後の差分検査をこの順で完了する（詳細と戻り値契約は本ファイルの「決定的な局所組立・検査」節を参照）。その後に意味レビューを行い、accepted finding の反映後は構造検査・組立・差分検査を再実行してから意味を再評価する。検査証拠は draft-data 内の `assembly_evidence` へ記録し、再開時は現在条件照合（`evidence-match.ts`）で有効な証拠のみ再利用する。欠損・不一致の証拠は検証済みと扱わず、影響する検査を再実行してから意味レビューへ進む。

req-define 固有の手続を次に示す。共通実行手続の対象範囲は本 STEP の Purpose に列挙したとおりであり、`agentdev-adversarial-review` が提供する adversarial-review caller integration の共通実行手続を参照する。

adversarial-review は構造・変更前提検査、組立、差分・完結性検査の後に行う意味レビューである。機械検査の成功で意味レビューを代替せず、指摘を反映した場合は影響する依存判断を再評価する。

- **発動条件判定（req-define 固有条件）**: default-on で発動する。req-define 固有の skip 条件（Scale=L0 で Decision判断対象なし、意味的決定なし）該当時は省略して従来フロー（review を挿入せず STEP-9 へ進む）を継続できる。skip する場合は原本「非発動時の判定理由記録と代替自己反証」の記録義務に従う
- **review 呼出（req-define 固有対象と戻り先）**: 発動条件判定で発動と判定された場合、要件候補（draft-data、`agreed_items`、`artifact_actions`、Decision判断結果、Scale判断結果）を対象に adversarial-review を呼び出す。委譲契約は委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）と `agentdev-adversarial-review` の caller integration 共通契約に従う
  - Decision finding は STEP-5（Decision判断）へ戻し再評価する。要件展開に関わる finding は該当 STEP へ戻す。accepted finding の反映は呼出元の責務である（原本「結果反映」を参照）
  - 未解決のユーザー判断事項が残る場合、STEP-9（ドラフト保存）へ進まない。工程委譲起源であるため既存 status に unresolved 判断事項を付加する
  - 呼出失敗時は silent skip を禁止し、従来フローを維持する（記録経路と禁止事項の詳細は原本「従来フロー（review 非発動時）」を参照）

### Result

- review 結果反映（accepted finding の draft-data 反映、差し戻し実施）または skip 判定

### Evidence

- review 呼出記録、finding と反映結果、skip 判定の根拠

### Completion Verification

- 発動時: unresolved なユーザー判断事項が残っていないこと（残る場合は STEP-9 へ進まない）。skip 時: skip 条件該当の根拠が原本の記録義務に従い記録されていること

### Resume-Idempotency

- review 実行は read-only（書き込み禁止型）であり副作用を持たない。中断再開時は要件候補（durable state 下書き）を再読込して再呼出できる。同一 finding を新証拠なしに再起票しない

### 関連ガードレール（STEP-8 固有）

- 不変条件（壁打ちフェーズのみ）
- 新規 HITL 追加禁止（skip 判断のためだけの承認点を作らない）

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

保存時永続化（安全な書込み、読み戻し検証、git add -- / git commit --only）の詳細手順は本ファイルの「ドラフト保存時永続化」節を参照する。

### Result

- `.agentdev/drafts/req-draft-{topic-slug}.md` 保存済み

### Evidence

- 保存ファイルパス、`auto_gate` フィールドの値

### Completion Verification

- ファイルが存在し、draft-data 形式として読み戻し可能であること。読み戻しによる完結性確認（切断・欠落・文字化けなし）が実施済みであること。保存した draft ファイルを明示パス指定の commit で git 永続化済みであること（スイープ操作を行わず、共有 working tree のステージ確認を実施済みであること）

### Resume-Idempotency

- 同一 topic-slug への再保存は上書きであり冪等。保存済み draft の status は durable state として後続工程（Definition 保存内部責務）が参照する

### ドラフト保存時永続化

ドラフト保存時の永続化手順である。

- 実行基盤が提供する安全な書込み手段を優先し、書込み後に読み戻しで完結性（切断・欠落・文字化けなし）を確認する。手段の具体（ツール名、シェル、起動 API）は実行基盤側の操作規律に委譲し、固定しない
- 保存した draft ファイルは明示パス指定の commit（`git add --` と `git commit --only` 相当。スイープ操作を行わない）で git 永続化する。共有 working tree のステージ確認を実施する
- 生の組立入力・出力や一時スクリプトを drafts 配下へ置かない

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

各副ステップ（複数RU同時入力受付、統合/分離判定、操作単位ごとの出力生成、Epic 規模検出時の記録、Wave 候補/依存関係の記録、OU 構造検証）の詳細は本ファイルの「複数 RU 処理と Epic 構成の記録」節と SKILL.md の要件分析の公開知識節を参照。
統合/分離判定では生成ドラフト自身の健全性メトリクス（要件行数、関心分類数、成果物種別数）を補助情報として計上し、`agentdev-workflow-inspect-docs` 公開知識節（REQ 構造診断）の SPLIT 観点に基づいて SPLIT 要否を自律的意味評価で判断して合意内容に反映する（機械的な点数・閾値・合計点による判定を行わない）。SPLIT 候補と評価した場合は検出シグナルの意味的根拠を添えてユーザーへ提案する。計測手順と記録構造は `agentdev-workflow-inspect-docs` references `req-structure-criteria.md`「SPLIT 予兆の意味評価」節に従う。

### Result

- ユーザー提示済み、差し戻し判定結果

### Evidence

- 提示済み draft、SPLIT 予兆の意味評価結果（該当時）

### Completion Verification

- 提示が完了していること。差し戻し時は STEP-2 へ遷移していること

### Resume-Idempotency

- 提示は読取のみで副作用を持たない

### 複数 RU 処理と Epic 構成の記録

**複数 RU 処理**: STEP-1 で 2 件以上の RU が検出または指定された場合、全ての RU を同時入力として扱う。
単一の壁打ちセッションで複数 RU を一括処理対象とする。

入力 RU 群は統合または分離を判定する。
同一トピック、同一対象 REQ、同一理由の場合は 1 つの Definition 保存操作に統合する。
いずれかが異なる場合は個別の Definition 保存操作に分離する。
判定結果は draft-meta に記録する。

統合または分離後の各操作単位について、対象 artifact（REQ・Design）、操作種別、要件候補一覧、依存関係を Definition 保存内部責務（case-ready / case-revise の Capability Skill 委譲）が消費可能な形式で出力し、ドラフト内に保持する。操作種別は対象 artifact により2系統とする:

- **REQ 操作**（`target_req` フィールド指定）: `create`/ `append`/ `update`。REQ 保存が消費
- **Design 操作**（`target_design` フィールド指定）: `create` / `append` / `update`。Design 保存が消費

Design 候補（STEP-4 で分離した `draft-meta.spec-candidates`）が存在する場合、対応する Design 操作 OU を生成し `target_design` に想定配置先 Design を設定する。

**scale と Epic 構成の記録**: scale を large と判定した場合、または Epic 構成が必要と判定した場合、`scale` と分解計画（decomposition）を draft-meta に記録する。
複数 RU にまたがる Epic の場合は、関係する RU 群を関連付けて記録する。

操作間に逐次制約が存在する場合は、wave 候補および依存関係を draft-meta に記録する。
順序依存があれば明示する。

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

## req-draft テンプレート注記

req-draft.md テンプレートから分離した詳細注記である。テンプレート本体は各キーの最小限のヒントのみを保持し、処理の原本はテンプレート内の draft-data YAML ブロックである。
後続工程（case-open/ case-ready/ case-revise/ case-auto/ case-run/ case-close）が参照する原本の情報源は `# draft-data` 内の YAML コードブロックであり、人間可読 Markdown セクションではない。
soft contract（生成元側標準）であり、LLM 推論経由で消費される。
厳格なスキーマバージョン、JSON Schema、バリデータは導入しない。

### auto_gate

`auto_gate` フィールドは後続工程の自動接続可否を制御する。規範は次のとおりである。

- auto_ready が false の場合、または未解決 item が残る場合、後続コマンドは停止する
- 未確定内容抑止（決定的マーカー検査）: 後続工程で決定する必要がある未確定事項、必須内容の欠落、暫定プレースホルダーが agreed_items または artifact_actions に残る場合は auto_ready を true にしない。agreed_items/artifact_actions の各 content に対し、`TBD`/`TODO`/未定/後続工程で確定/case-run で確定 の 5 種の代表マーカーの部分文字列一致を検査する（意味解釈を伴わない文字列一致、大文字小文字区別なし。`case-run で確定` は前後の空白有無を許容）。検査は QG-1 意味判定に先立って機械的に適用する。マーカーを検出した場合は auto_ready: false とし、検出元の AG-ID（agreed_items 由来）または ACT-ID（artifact_actions 由来）と検出マーカーを stop_reasons へ記録する
- 引用・禁止事例の誤検知防止: 判定は文単位で行い、マーカーを含む文が禁止を述べる文（「`TBD` を残さないこと」等）、過去事例の引用（「前回の `TBD` 残存事例を参考に」等）、検査項目としての言及（「`TBD`/`TODO`/未定 を検出する」等）のいずれかの引用パターンに合致する場合、当該文のマーカーを検出扱いとしない（意味判定ではなく文脈パターンの文字列一致で除外する）。同一 AG-ID/ACT-ID 内に引用以外の未確定を示すマーカー出現が残る場合は抑止を維持する
- QG-1 意味判定: QG-1 の意味判定観点（必須フィールド欠落、曖昧要件、測定不能条件）を agreed_items/artifact_actions の各エントリへ適用する。QG-1 が fail となるエントリがある場合、auto_ready: false とし、該当 AG-ID/ACT-ID と QG-1 該当観点を stop_reasons へ記録する
- stop_reasons 記録形式: 抑止時に記録する各エントリは、対象 ID（`AG-NNN` または `ACT-{ARTIFACT}-NNN`）、抑止理由（検出マーカーまたは QG-1 該当観点）、該当箇所の要約（マーカー文字列または欠落フィールド名）を含む文字列とする。形式は soft-contract とし厳格スキーマ検証は導入しない
- 後続ステップへの引き継ぎ: auto_ready: false となった場合、stop_reasons をユーザーへ提示し、壁打ち対話で解消方策を合意する。合意により未確定事項が解消され、決定的マーカー検査と QG-1 意味判定のいずれにも該当しなくなった場合に限り auto_ready: true へ更新する。ユーザーが `auto_ready: false` のまま標準フローで手動実行すると明示的に選択した場合は conflict_resolutions へ記録して継続する

### artifact_actions

- 1 action = 1 artifact × 1 editing concern（REQ-ID 単位でも箇条書き1行単位でもない）
- 同一関心の複数 agreed items は単一 action に複数段落の content としてまとめる

### test_strategy

- 各検証項目は3要素（条件（成果状態）、検証方法、合格条件（反例条件を含む））を必須として構成する
- on_failure（不合格時の処置）は、既定の処置（実装を修正して再検証）と異なる特別な処置が必要な場合に限り記載する任意要素とする。on_failure を欠く項目の不合格時の処置は既定の処置とする
- 項目識別子: TS-NNN 形式（NNNは3桁ゼロ埋め連番）
- on_failure アクション種別: fix-and-reverify（実装を修正して再検証）/ record-in-findings（Findings に out-of-scope として記録）

### review_dispositions

- 欠落時に後続工程は draft を拒否しない（後方互換）。covered 項目だけで Issue/PR を作成しない方針を維持する
- 1 エントリ = 単一 source_ru + 単一 source_item（重複禁止）
- evidence.checked_at_commit は req-define 生成時 null（req-define は git コマンドを実行しない）。case-open が default branch 最新化後に再確認し確認 commit SHA を記録する

### assembly_evidence

- `scripts/src/assemble-draft-section.ts` の戻り値 evidence を1操作1エントリで記録する
- 寿命は当該定義実行とその再開まで。生の組立入力・出力や一時スクリプトは drafts 配下へ置かない
- 再開時は現在条件照合（`scripts/src/evidence-match.ts`）ですべて一致した有効な証拠だけを再利用する
- 欠落時に後続工程は draft を拒否しない（soft contract）

## 重要変更の通知と結果説明

壁打ちで合意した要件内容が既存の正規成果物（REQ・Decision・Design）への重要変更を含む場合、req-define は当該変更を STEP-3 既存REQ照合と STEP-4 変更影響候補の評価で識別する。識別は変更の意味と影響に基づく req-define 自身の判断責務であり、ファイル数や変更行数のみから重要性を決定しない。誤字修正、単純な参照修正、意味を変えない機械的更新は軽微な変更として扱い、重要変更の通知対象としない。

重要変更を識別した場合、req-define は STEP-9 ドラフト保存より前に、変更する理由、何をどのように変更する予定か、想定される影響、確定している事項と未確認の事項（該当する場合）を利用者への実行出力へ通知する。通知は変更の意味を利用者が理解できる文章とし、変更ファイル一覧だけで代替しない。ドラフト保存より後の初回提示を事前通知として扱わない。ドラフト保存の実行より先に通知を出力した事実を draft-data の該当フィールドへ記録し、実行時の記録から通知の提示がドラフト保存より先に成立したことを確認できる形にする。

通知と承認を区別する。壁打ちによる合意形成と既存の HITL 境界を通知で代替せず、合意済み要件の具体化（委譲された裁量の範囲内）は事前通知のみで STEP-9 以降を継続する。利用者に留保された新たな判断が必要な部分は、通知しただけで承認済みと扱わず、既存の停止終了条件と未解決質問の保留に従う。実行開始時点では識別されていなかった重要変更が STEP-4 以降で判明した場合、req-define は判明した内容と影響をドラフト保存前に追加通知する。追加通知では、すでに通知済みの内容との差分を説明し、同じ内容の重複通知を繰り返さない。STEP-11 の完了報告には、実際にドラフトへ反映した重要事項、事前の見込みと実績の違い、未決のまま残る影響を含める。

## 関連 STEP

- 前: STEP-5（[steps-requirement-development.md](steps-requirement-development.md)）
- 次: なし（workflow 終了。後続は case-open。Definition の保存は case-ready / case-revise の内部責務）

## 関連 Capability Skill

- SKILL.md の要件分析の公開知識節: detailed gates、SPLIT 予兆の意味評価
- `agentdev-workflow-lifecycle`: work_type・Scale 判定
- `agentdev-adversarial-review`: req-define の review 実行（3論理役割、動的レビュー戦略、read-only 境界）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（`.agentdev/drafts/**` のみ作成・編集許可）
- 不変条件（チェックボックスは測可能で一意）
- 不変条件（要件doc構造は req-draft.md テンプレート準拠）
- 不変条件（work_type 判定参照、Issue 階層非決定、operation_units 出力）
- 不変条件（ドラフト保存の安全な書込み手段優先、読み戻しによる完結性確認。手段の具体は実行基盤側に委譲）
