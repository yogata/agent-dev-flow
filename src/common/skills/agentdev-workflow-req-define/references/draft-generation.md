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

- 局所修正・追記の決定的組立と検査、および決定的な局所組立・検査の詳細手順は [draft-assembly-and-evidence.md](draft-assembly-and-evidence.md) を参照する。
- req-draft テンプレートの各キーの詳細注記は [draft-template-notes.md](draft-template-notes.md) を参照する。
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
保存時永続化（安全な書込み、読み戻し検証、git add -- / git commit --only）の詳細手順は [draft-persistence.md](draft-persistence.md) を参照する。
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

各副ステップ（複数RU同時入力受付、統合/分離判定、操作単位ごとの出力生成、Epic 規模検出時の記録、Wave 候補/依存関係の記録、OU 構造検証）の詳細、委譲接続点は [req-define-detailed-gates.md](req-define-detailed-gates.md) と SKILL.md の要件分析の公開知識節を参照。
統合/分離判定では生成ドラフト自身の健全性メトリクス（要件行数、関心分類数、成果物種別数）を補助情報として計上し、`agentdev-workflow-inspect-docs` 公開知識節（REQ 構造診断）の SPLIT 観点に基づいて SPLIT 要否を自律的意味評価で判断して合意内容に反映する（機械的な点数・閾値・合計点による判定を行わない）。SPLIT 候補と評価した場合は検出シグナルの意味的根拠を添えてユーザーへ提案する。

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

- SKILL.md の要件分析の公開知識節: detailed gates、SPLIT 予兆の意味評価
- `agentdev-workflow-lifecycle`: work_type・Scale 判定

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（`.agentdev/drafts/**` のみ作成・編集許可）
- 不変条件（チェックボックスは測可能で一意）
- 不変条件（要件doc構造は req-draft.md テンプレート準拠）
- 不変条件（work_type 判定参照、Issue 階層非決定、operation_units 出力）
- 不変条件（ドラフト保存の安全な書込み手段優先、読み戻しによる完結性確認。手段の具体は実行基盤側に委譲）
