# STEP-1/2: 入力解決・工程分岐（input-resolution-and-branch）

> 本 reference は references/input-resolution-and-orchestration.md「STEP-1」「STEP-2」の詳細実装である。

## STEP-1: 入力解決・開始時刻記録

### Purpose

実行開始時刻を記録し、入力モード（Issue番号/URL 入力 または 要件doc入力）を確定する。

### Input Resolution

1. SSoT 再構成: `.agentdev/drafts/req-draft-*.md`（要件doc入力モード時）
2. identifier 保持: Issue番号/URL、draft パス
3. 最小 scalar: `case_auto_started_at`（JST）
4. runtime artifact: なし

### Preconditions

- case-auto command から入力が渡されている

### Procedure

実行開始時刻を JST（Etc/GMT-{N}）で記録し `case_auto_started_at` に保持。
STEP-8（停止時報告）・STEP-8（完了報告）での所要時間算出の基準として使用。

- **Issue番号/URL入力モード**: 引数が数値のみまたは GitHub Issue URL の場合、Root Case として解決し、Issue の durable state に基づく継続工程（case-ready / case-run / case-close）へ分岐。要件doc入力より優先。要件doc の入力解決はスキップ
- **要件doc入力モード**:
  - (1) 引数なし: `.agentdev/drafts/req-draft-*.md` 全件処理（デフォルト）。1件以上なら全件（1件含む）処理、0件なら停止し req-define 実行またはパス指定を求める。複数draftは無確認で全件処理
  - (2) 明示パス指定: 当該draftのみ。不在時は停止しエラー報告
  - (3) セッション指定キーワード（例: `req-define セッション`、`req-define 上記の内容`）: セッション内要件doc を参照。**暗黙判断は行わない**
  - (4) 特定不可: 停止
  - 複数draft読み込み時の順序制御は各draftの `operation_units` から `recommended_order` / `depends_on` に基づき決定

### Result

- 入力モード確定（Issue番号/URL入力 または 要件doc入力）
- `case_auto_started_at` 記録

### Evidence

- 入力引数の解釈結果、`case_auto_started_at` の値、対象 draft パス一覧（要件doc入力モード時）

### Completion Verification

- 入力モードが決定的処理として確定していること（特定不可時は停止）

### Resume-Idempotency

- 読取と記録のみで副作用を持たない。`case_auto_started_at` は durable state として停止時報告・完了報告で再利用する

## STEP-2: 工程分岐（継続工程確定）

### Purpose

入力種別、`artifact_actions`、Root Case の durable state に基づく動的判定で工程順序を確定し、auto_gate preflight を実施する。`work_type` は参考情報であり固定分岐に使用しない。

### Input Resolution

1. SSoT 再構成: draft-data（`work_type`、`artifact_actions`、`auto_gate`）
2. identifier 保持: なし
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- STEP-1 で入力解決完了

### Procedure

入力要件doc の `draft-data` から `work_type`、`artifact_actions`、`auto_gate` を取得する（`work_type` は参考情報、パイプライン分岐の固定条件には使用しない）。Issue 入力時は Root Case の durable state を再構成する。

#### 工程分岐（`work_type` 固定分岐ではなく入力状態による動的判定）

- **要件doc入力（通常経路）**: stage 1（case-open）→ stage 2（case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）。`artifact_actions` の有無は case-ready が適用する Definition action と auto_gate の判定に渡し、work_type 固定分岐は行わない
- **再合意済み Definition 変更**: 既存 Root Case に対する req-define 再合意済み変更がある場合は stage 1 の例外経路（case-revise → stage 2 case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）
- **Issue番号/URL入力**: Root Case の状態が open なら case-ready から、ready/running/review なら case-run から継続し、再合意済み Definition 変更がある場合は case-revise から開始する。closed は再実行せず完了状態を報告
- **artifact_actions の引き渡し**: `artifact: req`、`artifact: decision`、`artifact: design` entry は case-ready の Definition action 入力として渡す。entry の有無による下位保存 command の固定分岐は行わない
- **通常経路**: stage 1（case-open）→ stage 2（case-ready）→ クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3（case-run）→ stage 4（case-close）

#### auto_gate preflight

`draft-data` の `auto_gate.auto_ready` が false または未解決 item（unresolved_questions/ unresolved_conflicts/ out_of_repo_operations/ stop_reasons）が残る場合は停止。

### Result

- 工程順序確定（通常経路、例外経路、Issue 再開経路のいずれか）

### Evidence

- `artifact_actions` の entry 種別、auto_gate preflight 判定結果

### Completion Verification

- 工程順序が決定的処理として確定していること（auto_gate 不合格時は停止）

### Resume-Idempotency

- draft-data からの読取のみで副作用を持たない
