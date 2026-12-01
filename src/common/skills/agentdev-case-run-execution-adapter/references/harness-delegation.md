# harness 委譲実装ノート

AgentDevFlow 側（case-run）から実行担当サブエージェントを委譲起動するための実装ノート。
読者は AgentDevFlow の case-run 実装者。
抽象IF（ハーネス非依存）は親の `SKILL.md` 参照。
本ファイルは harness 固有の委譲起動仕様を扱う。
具体的な harness の選定は AGENTS.md 参照。

case-run は AGENTS.md で選定された外部実行基盤のエージェント型（実行担当サブエージェント）へ、adapter skill（`agentdev-case-run-execution-adapter`）を読み込んで委譲を起動する（委譲 prompt 内で実行 command を指定）。
起動手段、実行制御パラメータの詳細は本ファイルおよび AGENTS.md 参照。

## 目次

- [起動方式（委譲）](#起動方式委譲)
- [worktree 取り扱い](#worktree-取り扱い)
- [並行 Case 委譲の作業隔離](#並行-case-委譲の作業隔離)
- [PR 作成と URL 受領](#pr-作成と-url-受領)
- [result 受領](#result-受領)
- [evidence 確認](#evidence-確認)
- [timeout、中断](#timeout中断)
- [委譲プロンプト構築例](#委譲プロンプト構築例)
- [委譲識別情報ブロック](#委譲識別情報ブロック)
- [構造化文脈の直列化（委譲時）](#構造化文脈の直列化委譲時)
- [委譲プロンプト雛形（委譲契約必須テンプレート）](#委譲プロンプト雛形委譲契約必須テンプレート)
- [委譲指示規律（canonical 参照は節名のみ・traceability sidecar への記録）](#委譲指示規律canonical-参照は節名のみtraceability-sidecar-への記録)
- [実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）](#実行形式bun--prefixjunction-projection-挙動checker-skip-の-test-補完)
- [委譲プロトコルと category 設計](#委譲プロトコルと-category-設計)
- [委譲起動不能時の事前判定経路](#委譲起動不能時の事前判定経路)
- [委譲起動失敗、異常終了時事後処理](#委譲起動失敗異常終了時事後処理)

## 起動方式（委譲）

case-run は実行担当サブエージェントを委譲起動する。
具体的な起動コード、API は AGENTS.md で選定された harness の仕様に従う。

- adapter skill（`agentdev-case-run-execution-adapter`）: AgentDevFlow 側の adapter skill を読み込む。委譲契約、result 契約、worktree 隔離等の case-run 固有知識を提供する
- 委譲プロンプト: 実行 command を prompt 内で指定し Issue #N の実装を指示する（command の具体名は AGENTS.md 参照）。実行 command は Issue を success criteria に分解、各 criterion に observable evidence を要求、品質ゲート（code review + QA review + gate review）を実行する
- 委譲プロンプト（worktree 指定）: 実行 command 指定以降に worktree root とブランチ名を含める（後述「委譲プロンプト構築例」参照）

複数の実行担当サブエージェントを並列委譲する場合（Epic Wave 並列委譲、case-auto orchestration stage 3）、起動バーストによる実行基盤・モデル provider への瞬間的なリクエスト集中を抑えるため、委譲起動ごとに10秒の起動間隔を置く（runtime-execution-model Design「runtime 制御ループ」節〔起動間隔・並列数制御〕）。
起動間隔の待機は起動だけの専用往復ターンとして発生させない。前後の他の処理（前件の result 受領と状態管理、空き枠補充候補の収集、次対象の委譲プロンプト構築等）と同一ターン内に組み合わせて待機を消化するか、実行側の最小待機手段（スクリプト側待機）へ統合する。待機単独の往復を削減しても、起動間隔・並列性・共有枠およびスロット型補充の現行規律は維持する。
同一のTool呼び出し一括ブロックで複数の委譲起動を発行しない（1ブロック1委譲起動）。固定バッチの全件完了待ち、同時一括起動、同期逐次フォールバックへの切替は行わない（case-auto Design「工程・投入境界のハンドオフ」節）。

各ツール呼び出しは120秒 timeout で保護され、ハングアップは構造的に検知される。

## worktree 取り扱い

case-auto から先行作業を起動する場合も1回に1件の背景委譲とし、[先行作業の投入・取り込み](../../agentdev-workflow-case-auto/references/preparation.md) の同時枠と起動間隔に従う。先行担当の委譲は指定された別 worktree・別ローカルブランチで個別試験とローカルコミットまでとする。正式担当だけが採用、GitHub 書込み、統合品質ゲートを扱う。

- case-run が委譲の prompt 内で worktree root（`.worktrees/{N}-{type}/`）を相対パスで明示的に指定する。メインリポジトリパスは渡さない
- 実行担当サブエージェントは worktree 内で作業する。ランタイム作業領域（実行監査トレイル等）は worktree 配下に作成され、AgentDevFlow 側は関与しない。worktree 削除時にランタイム作業領域も破棄される（永続状態として扱わない）

## 並行 Case 委譲の作業隔離

並行して複数 Case を委譲実行する場合（case-auto orchestration stage 3 の Wave 並列、Standard Issue 並列等）の作業隔離 protocol。当該規律の正規所有は case-open Design の並行 case-open 作業隔離規律節であり、本節は委譲実行者（実行担当サブエージェント）が従う旨の protocol を定める。遵守違反時の result 処理は `agentdev-case-run-execution-adapter` SKILL.md「worktree 隔離の遵守」節に従う。

- **専用 worktree**: 実行担当サブエージェントは引き渡された worktree root 配下でのみ作業する。メインリポジトリ、他 Case の worktree、共有 working tree は使用しない
- **明示パスステージ**: 変更のステージは明示パス指定で行い、スイープ操作（`git add -A` 等）は行わない
- **1-writer 侵害検知時の早期断念**: `git status` により worktree 1-writer 前提の侵害（in-scope 外の書込み混入）を検知した場合は直ちに作業を停止し、`failed` として result を返却する（早期断念）。詳細本文は Issue コメントに SSoT として構造化記録する

## PR 作成と URL 受領

### PR 作成

実行担当サブエージェントは実装完了後、`agentdev_gh` の pr_create 操作で PR を作成する。
要求には対象識別（対象 Case Issue の番号を number で指定）を含める。対象識別を欠く要求は Tool が受理しない（GitHub 実装は対象を head branch で特定するため number は作成対象解決には使用しないが、要求への含めは公開契約の同一性のために必須）。
PR 本文には Issue 番号（`Refs: #N`）と実行識別情報セクション（対象 Case、実行単位、委譲単位識別子。`agentdev-workflow-templates` の実行識別情報セクション規約参照）を含める。
併せて検証差分セクション（実行工程、検証種別、検証結果、finding 差分の5分類: 新規、修正済み、既出、撤回、無効。`agentdev-workflow-templates` の検証差分セクション規約参照）を含める。
実行担当サブエージェントは実施した各検証（test strategy 項目検証、bun test フル suite、配布依存境界 gate、targeted docs guard、トレーサビリティ check、品質ゲート等）ごとに検証差分セクションへ実行工程 case-run の行として記録する。
各検証行には、実施した検証の観測証跡（標準出力・標準エラーの退避先、終了コード、版、検査範囲、実行環境のうち検証種別ごとに適用される必須要素）を含める。証跡の必須要素と再実行条件の正は `agentdev-quality-gates` スキル Design「QG-4 検証証拠の再利用と再実行条件」節が所有し、本 reference は記録経路（PR 本文検証差分セクション、verify-only closure では SSoT コメント）のみを扱う。非ゼロ終了・timeout 打ち切り・切断した検証結果は、表示用のパイプや後続処理の終了コードによって成功へ変換せず、検証コマンド自体の終了コードを記録する。
委譲 prompt の委譲識別情報ブロック（`<delegation-ident>`）の委譲単位識別子を `adf_delegation` へ転記する。
委譲 prompt 内 実行 command の品質ゲート（code review + QA review + gate review）を通過した PR のみが作成される。

### URL 受領

実行担当サブエージェントは PR URL を委譲 result として返却する。
case-run は result から PR URL（PR番号）を取り出す。
実行担当サブエージェントが直接 PR 作成を行うため、PR URL は確実に result に含まれる。

## result 受領

実行担当サブエージェントの委譲 result は以下の4状態いずれかである（`agentdev-case-run-execution-adapter` の result 契約）:

- **`completed-pr`**: PR番号/ PR URL を含む。case-run は PR URL を受け取りクリーンアップフェーズへ
- **`blocked`**: 回答可能な blocker の内容。実行担当サブエージェントが Issue コメントに SSoT として詳細本文を記録済み。case-run はエラー処理に従い停止、ユーザー報告
- **`failed`**: repository context で回答不能な blocker の内容。実行担当サブエージェントが Issue コメントに構造化記録済み。case-run はエラー処理に従い停止、ユーザー報告
- **`delegation-unavailable`**: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す

### 返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）

実行担当サブエージェントから case-run への最終返却本文は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目で構成し、本文の上限目安を 1,500 文字以内とする。該当のない項目はその旨を記し、未確認の結果を成功に置換しない。

- 上限を超過する場合も八項目と詳細参照先を欠落させず、超過している旨を明示する。長大な詳細は返却本文に含めず、Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または PR 本文・Issue コメント等の既存権限で参照できる場所に置き、返却本文にはその参照のみを含める
- 報告用ステータスは result 4状態を変更しない。case-run は返却本文のサマリと3点ゲートの必須欄（commit hash・PR URL または停止理由と再開情報）を突合して進行を判定し、サマリの `completed` から PR 完了やゲート合格を導出しない
- 契約の正は委譲契約 Design「親セッション向け委譲結果サマリ」節、配布物側の正は `agentdev-case-run-execution-adapter` SKILL.md「最終返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）」節。受領・返却の雛形は後述「返却サマリ雛形（委譲契約必須テンプレート）」参照

### 終了コード、異常終了の活用

- 委譲 result が空、エラー含み、異常終了時は、即 `failed` とせず「実装完了、検証未完了」として扱う。詳細は本ファイル後述「委譲起動失敗、異常終了時事後処理」参照
- result が構造化4状態のいずれかの場合は、result を優先する

## evidence 確認

実行 command は Issue を success criteria に分解し、各 criterion に observable evidence を要求する。
ランタイム作業領域（実行監査トレイル等）は worktree 配下に配置される。

- case-run はランタイム作業領域の**内部構造に依存した処理、検証を行わない**。最終結果は PR URL で受領する
- ランタイム作業領域は worktree 削除時に破棄される（永続状態として扱わない）
- 実行担当サブエージェント内部で evidence 不足が検知された場合は実行 command の品質ゲートが機能し、`blocked` または `failed` として result に反映される

### 観測証跡の永続チャネル受領経路の同時準備

検証契約で観測証跡（実行記録、test strategy 項目の検証結果、品質ゲートの実行結果等）を要求する委譲では、委譲契約の確定時に、証跡の永続チャネル受領経路を検証契約と同時に用意する。

- 一時 session 通信（background_output 等の子 task 応答）を受領経路としない。証跡の引き継ぎが一時 session 通信のみに依存すると、子 task 完了後の応答喪失で後工程での引用・監査が不能になる
- 永続チャネルの候補は次のいずれかとし、委譲 prompt で受領経路を実行担当サブエージェントへ明示する:
  - PR 本文の指定セクション（検証差分セクション、`## Findings/ Capture候補` セクション等。record-in-findings 形式の明示的な記録）
  - Issue コメント（blocked / failed 時の SSoT コメント）
  - durable state ファイル（`.agentdev/` 配下、git 永続化対象）
- 委譲側（case-run）は受領経路を委譲時に把握し、子 task 完了後の証跡読み戻しは一時 session 応答からではなく永続チャネルから行う
- 本手順は委譲時の運用手順の明示であり、record-in-findings 契約自体、一時 session 通信機構、委譲契約の最小水準（手段非依存）は変更しない。`delegation-contracts.md` Design への追記は行わない（証跡の永続チャネル受領経路の具体は adapter の運用手順として本 reference に属する）

## timeout、中断

- 実行担当サブエージェントの各ツール呼び出しごとに120秒 timeout が適用される
- ツール呼び出し timeout が発生した場合は、実行担当サブエージェント内部でリトライまたは blocker 評価が行われ、最終的に result 契約（4状態）のいずれかとして case-run に返却される
- 委譲起動失敗、異常終了時の事後処理は本ファイル後述「委譲起動失敗、異常終了時事後処理」参照
- 中断時の worktree クリーンアップは case-run 側の責務（実行担当サブエージェント側にクリーンアップを期待しない）

## 委譲プロンプト構築例

case-run が実行担当サブエージェントを起動する際の委譲プロンプト構築例。
実環境の Issue番号、worktree パス、ブランチ名に置き換えること。
実行 command の具体名は AGENTS.md 参照。

```
<execution-command> Implement Issue #N:

<delegation-ident>
- adf_delegation_id: DEL-{N}-1
</delegation-ident>

<structured_context>
purpose: Issue #N の実行契約（完了条件、test strategy、必須品質統制）を満たす実装と PR 作成
workflow_phase: case-run（実装実行）
execution_unit: Issue #N（単一 Issue 実行。委譲単位識別子: <委譲単位識別子>）
resolved_context:
  - 要件定義、Design は保存済み（正規情報源: 対象 REQ ファイル、Design ファイル）
  - 前工程で確定した事項: Definition 確定済み（正規情報源: 対象 REQ ファイル、Design ファイル）
open_items:
  - なし（実行中に発生した場合は停止条件に従い blocked として報告）
canonical_references:
  - Issue 本文（実行契約。正規原本）
  - docs/ 配下の対象 REQ、Decision、Design（正規原本）
stop_conditions:
  - 実行契約の不足、曖昧さ、矛盾、実現不能の検出（自律補完禁止）
  - 既確定文書（REQ、Decision、Design）の変更、追加、撤回が必要と判明した場合
expected_output: 実装済みブランチ + PR（PR 本文に検証証跡、Findings / Capture候補を含む）
handoff_artifacts:
  - PR 本文（検証結果、Findings / Capture候補、Design確定候補（case-close の Design 状態評価（棚卸し制）への補助入力））
plan_change: なし（委譲中に計画変更が生じた場合は result に理由を付して報告）
</structured_context>

<worktree>
- worktree root: .worktrees/980-case/
- branch: case-980
</worktree>

<Issue body>
（`agentdev_gh` の issue_read 操作で取得した Issue 本文を埋め込み）
</Issue body>
```

- `<execution-command> Implement Issue #N:`: 委譲 prompt 内で実行 command を起動し、Issue #N の実装を指示する
- `<delegation-ident>`: 委譲識別情報ブロック。委譲単位識別子を記録する（後述「委譲識別情報ブロック」参照）
- `<structured_context>`: 構造化文脈（10意味）の直列化ブロック。後述「構造化文脈の直列化（委譲時）」の形式に従う。作業内容・purpose は委譲先 Issue 本文の概要または正規 REQ から抽出する（後述「structured_context の SSoT 抽出と突合検査」参照）
- `<worktree>`: case-run が用意した worktree root とブランチ名を明示。メインリポジトリパスは含めない
- `<Issue body>`: 対象 Issue の本文。実行担当サブエージェントは完了条件、受け入れ基準を success criteria に分解する

## 委譲識別情報ブロック

委譲 prompt には `<delegation-ident>` ブロックとして委譲識別情報を記録する。
記録先割当は durable-state-and-recovery Design「ADF 実行識別情報の記録契約」節に従い、委譲 prompt が委譲単位識別子の記録先となる。

| key | 意味 |
|---|---|
| `adf_delegation_id` | 委譲単位識別子。`DEL-{N}-{seq}` 形式（N = Issue 番号、seq = 同一 Issue への委譲連番。初回委譲は 1、再委譲ごとに増分）。case-run が発行する ADF 発行識別子であり、親子実行関係識別の正規手段とする |

- 親子実行関係は委譲単位識別子と委譲 prompt の構造化文脈から導出する（親実行: ADF 工程 workflow_phase の対象 Issue 実行。子実行: 本委譲単位識別子）。導出可能な親子表示を重複記録しない
- 委譲目的は委譲 prompt 内の実行 command 指定と category で表現される（処理区分の正規記録先）。委譲目的を独立した識別 key として重複記録しない
- 親子実行関係の識別は ADF が発行する委譲単位・実行単位識別子を正規手段とし、harness 側識別子（OpenCode session ID 等）は取得可能な場合の付加情報に限定する
- 実行担当サブエージェントは PR 作成時、PR 本文の実行識別情報セクション（`agentdev-workflow-templates` の実行識別情報セクション規約参照）の `adf_delegation` へ委譲単位識別子を転記する。これにより委譲実行と PR の対応付けが機械的に可能になる
- 委譲識別情報の一部が取得不能・発行不能でも委譲を停止しない。欠落値は `N/A` とする

## 構造化文脈の直列化（委譲時）

委譲 prompt は、委譲時最小契約（入力（inputs）、副作用境界（side_effect_boundary）、出力契約（output_contract）、capture 引継ぎ（capture_handoff））の骨格を変更せず、入力（inputs）内に構造化文脈を直列化する。
原本仕様は `<workflows/delegation-contracts>` Design「構造化文脈引き継ぎ（委譲時）の直列化契約」であり、本節は配布物への適用形を定める。

構造化文脈は次の意味を扱う。

| 意味 | キー | 内容 |
|---|---|---|
| 目的 | `purpose` | 委譲の目的（実行契約の要約。委譲先 Issue 本文の概要または正規 REQ から抽出） |
| 現在の ADF 工程 | `workflow_phase` | 委譲を起動する工程（case-run 等） |
| 現在の実行単位 | `execution_unit` | 実行単位の識別子（Issue 番号、Wave、OU 等）と委譲単位識別子 |
| 前工程で確定した事項 | `resolved_context` | 確定済み事項の要約と正規情報源の参照先。仕様判断に依拠する確定事項は採用根拠の識別情報（利用者の明示判断または有効な正規決定の別とその参照先）を伴う。作業の継続指示、エージェントによる提案や具体化の存在、形式的に受理された採用指定を採用根拠の識別情報として記載しない |
| 未確定事項 | `open_items` | 未解決事項。判断主体、判断条件が必要な場合に付ける |
| 正規参照先 | `canonical_references` | 当該作業で使用すべき解決済み参照先（正規原本、実行時投影、双方確認の別を含む。判別は `agentdev-workflow-lifecycle` スキルの参照先解決ポリシー参照） |
| 停止条件 | `stop_conditions` | 委譲先が停止して報告すべき条件 |
| 期待する実行結果 | `expected_output` | 成果物と受理基準の要約 |
| 後続工程へ渡すべき成果 | `handoff_artifacts` | 後続工程が利用する成果（PR 本文、Issue コメント等） |
| 計画変更を識別するための情報 | `plan_change` | 前提の変化、決定事項の追加・撤回、スコープ変更。変化なしの場合は「なし」を明示 |

入力（inputs）内への直列化テンプレートは次のとおり。

```yaml
inputs:
  structured_context:
    purpose: {委譲の目的}
    workflow_phase: {現在の ADF 工程}
    execution_unit: {現在の実行単位（Issue 番号、Wave、OU 等の識別子と委譲単位識別子）}
    resolved_context:
      - {前工程で確定した事項の要約。正規情報源の参照先を付ける。仕様判断に依拠する事項は採用根拠の識別情報（利用者の明示判断または有効な正規決定の別とその参照先）を伴う}
    open_items:
      - {未確定事項。判断主体・判断条件が必要な場合に付ける}
    canonical_references:
      - {当該作業で使用すべき解決済み参照先。正規原本（source）、実行時投影（projection）、双方確認の別を含む。判別は agentdev-workflow-lifecycle スキルの参照先解決ポリシー参照}
    stop_conditions:
      - {停止条件。実行契約上の停止条件、既確定文書への変更要件等}
    expected_output: {期待する実行結果（成果物と受理基準の要約）}
    handoff_artifacts:
      - {後続工程へ渡すべき成果（PR 本文、Issue コメント、保存済み正規成果物等）}
    plan_change: {計画変更を識別するための情報（前提の変化、決定事項の追加・撤回、スコープ変更）。変化なしの場合は「なし」を明示}
  （委譲時最小契約の入力の既存内容。スコープ、制約等）
```

### 制約

- 直列化に全文履歴や巨大な計画本文の複製を含めない。各フィールドは要約と正規参照先で構成する。
- 実装対象のうち未決判断に依存する部分（保留）と依存しない部分（実行可能）の区別、および利用者が明示的に許可した試作の許可状態は、`open_items` と `resolved_context` へ反映する。委譲先は保留部分を保留し、依存しない部分を継続する（未決事項の存在だけを理由に依存しない作業を停止しない）。試作は許可された範囲でのみ実施し、正式採用・正規成果物の確定・本番適用へ昇格させない（試作の実施、成果物の存在、試験の成功を当該候補の正式採用や未決事項の解決として扱わない）。
- canonical_references の目的判別（正規原本確認、実行時投影確認、双方整合確認）は、工程間と共通の参照先解決ポリシー（`agentdev-workflow-lifecycle` スキルの `references/reference-resolution.md`）に従う。本節は判別の内容を重複して定義しない。
- 構造化文脈は新しい正規情報源ではない。引き継ぎ内容は永続的な正規成果物（Issue 本文、PR 本文、RU、OU 等）から再構成可能であること。会話記憶に依存する再開を許可しない。
- `resolved_context` に採用根拠の識別情報が伴わない仕様判断の記述は、受領側で正式採用済みと扱う根拠にならない。受領側は正規成果物の実読取で採用根拠を照合してから消費する。
- 委譲 prompt には対象 Case、Issue、PR（既知の場合）、ADF 工程、実行単位、委譲目的の識別情報を構造化して含める。委譲単位識別子は ADF が発行する識別情報の記録契約に従う。OpenCode 等の harness 側セッション識別子は、取得可能な場合の付加情報とし、必須契約としない。
- 受領側（実行担当サブエージェント）は前工程で確定した事項（`resolved_context`）を初期文脈として利用し、同じ情報をゼロから探索、再構築することを原則としない。独立検証、鮮度確認、矛盾検出、正規成果物との整合確認を目的とする再確認は維持する。
- 本テンプレートの適用範囲は case-run からの実行担当サブエージェント委譲に限らず、subagent 委譲する全場面（case-auto、case-open、case-run、case-revise、case-close）で共通する（後述「委譲プロトコルと category 設計」と同一の適用範囲）。
- 工程間（委譲を介さない工程の引き継ぎ）の構造化文脈は、同一の意味集合を `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎの形式（`structured_context` をトップレベルに持つ構造化ブロック）で扱う。本節の形式と意味対応を保つ。

### structured_context の SSoT 抽出と突合検査

structured_context の生成（委譲 prompt 構築）は、次の抽出制約と突合検査に従う。
原本仕様は `<workflows/delegation-contracts>` Design「structured_context の SSoT 抽出制約」である。

- structured_context の作業内容・purpose は、委譲先 Issue 本文の概要または正規 REQ から抽出する。親セッションの会話コンテキスト由来の推定・波及解釈を注入しない。
- 委譲 prompt 生成時に、委譲先 Issue 番号と structured_context に含める対象成果物パス（Issue 本文の Execution Contract が示す変更対象成果物）の一致を検査する。不一致の場合は委譲を開始しない。
- 正典から導出可能な補助情報（対象一覧・操作サマリ等）を委譲 prompt へ含める場合、当該補助情報は正典と機械突合可能な形式（対象ファイル、対象 REQ、対象成果物パス等を正典から機械的に列挙できる形）で記述する。委譲 prompt 生成時に正典と突合し、不一致を検出した場合は当該補助情報を委譲 prompt から除去するか、正典に一致する内容へ置換してから委譲を開始する（抽出制約の正典導出補助情報への拡張）。
- 委譲を受けた実行側（実行担当サブエージェント）は、補助情報と正典の不一致を検出した場合、正典を優先し、補助情報を根拠とした対象判断・本文更新・実行継続を行わない。不一致の検出自体を親（case-run）へ報告する。
- 委譲指示と Issue 本文の作業内容が乖離した過去事例（Issue #2566、Issue #2562）と同種の乖離は、上記の抽出制約と突合検査により契約上禁止となる。
- 委譲 prompt 生成時、structured_context の「実装状態」要約（resolved_context の前工程で確定した事項・実装結果を含む実現状態の記述）は、Issue 本文 SSoT・git log 実測と突合してから委譲する。会話記憶のみから実施状態要約を生成しない。verify-only closure 前提の誤発火（PR なしクローズによる未実装完了扱い）を防止する。原本規約は `<workflows/delegation-contracts>` Design「委譲コンテキストの実現状態突合」節である。

## 委譲プロンプト雛形（委譲契約必須テンプレート）

委譲プロンプトには以下の「## Findings / Capture候補」テンプレートを必須として含めること。
実行担当サブエージェントが本筋外発見を分類、回収するための構造を提供する。

```markdown
## Findings / Capture候補

### intake
（intake 候補をここに記述。本筋外発見・intake inbox 該当項目等）

### learning
（learning 候補をここに記述。再発防止知見・学び等）
```

case-run は委譲プロンプト構築時に本テンプレート構造を維持し、実行担当サブエージェントからの result に含まれる回収項目を PR 本文に転記する。

## 返却サマリ雛形（委譲契約必須テンプレート）

実行担当サブエージェントが case-run へ返す最終返却本文は次の雛形に従う。上限目安は本文で 1,500 文字以内である。該当のない項目は「該当なし」と記す。上限を超過する場合も八項目と詳細参照先を欠落させず超過を明示する。長大な詳細（実装過程、検証ログ全体、調査過程等）は Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または PR 本文・Issue コメント等の既存権限で参照できる場所のパス/URL 参照へ置き換え、雛形本文に展開しない。

```markdown
## 委譲結果サマリ

- ステータス: {completed / blocked / failed（報告用。result 4状態契約は変更しない）}
- 判定要約（副作用有無を含む）: {1〜3行}
- 変更ファイルパス一覧: {パス一覧、または詳細参照先}
- コミット SHA: {SHA}
- Issue/PR 番号: {番号と URL}
- テスト結果 pass/fail 件数: {件数、または詳細参照先}
- 未達事項/ブロッカー: {該当なし または 要約}
- 詳細成果物パス: {PR URL、Issue コメント、詳細参照先のパス/URL 参照}
```

報告用ステータスの `completed` は result `completed-pr` に対応するが、PR 完了やゲート合格の導出は3点ゲート（commit hash・PR URL の必須欄検査）で行う。`delegation-unavailable` は実行未試行のため本雛形の対象外である。

## 委譲契約必須要約（雛形埋め込み）

委譲プロンプトには次の必須契約要約を埋め込む。委譲先が毎回参照資料を読み直さなくても済む程度の要約であり、正規契約の代替ではない。各項目の正規原本への参照先を明示し、委譲先は詳細判断時に参照先へ戻る。要約の記述が原本と矛盾して読める場合は常に原本を正とする。

```markdown
<delegation-contract-summary>
- result 契約（4状態）: 実行完了時は completed-pr（PR番号/ PR URL を伴う）、回答可能な blocker は blocked、repository context で回答不能な blocker は failed、委譲起動不能は delegation-unavailable（実行未試行のため pending に戻す）。正: adapter skill「Result 契約（最小契約）」節
- 3点ゲート: result に 4状態のいずれか1状態と状態別の必須欄を含める（completed-pr は委譲内作業の commit hash・PR URL、blocked・failed・delegation-unavailable は停止理由と再開情報〔SSoT 記録先を含む〕。開始前・途中の停止結果に PR URL・commit hash を要求しない）。要約で完結した completed-pr は 3点の代替にならない。正: adapter skill「委譲結果受領の最終ゲート（3点ゲート）」節
- worktree 隔離: 引き渡された worktree root 配下でのみ作業する。メインリポジトリ・他 worktree でのファイル編集は禁止（検知時は直ちに停止し failed、詳細は Issue コメントに構造化記録）。実装開始前に worktree 内判定で自己検証する。正: adapter skill「worktree 隔離の遵守（禁止事項）」節
- PR 本文の必須セクション: Refs（Issue 番号）、実行識別情報（adf_delegation へ委譲単位識別子を転記）、検証差分（実行工程 case-run の行ごとに観測証跡を記録）、Findings / Capture候補、Design確定候補。正: adapter skill「実行担当サブエージェントの責務」節、agentdev-workflow-templates の実行識別情報・検証差分セクション規約
- SSoT チャネル: 成功（completed-pr）は PR 本文、blocked / failed は Issue コメント。一時 session 通信・ローカル変数・中間ファイルは SSoT ではない。正: adapter skill「Result 契約（最小契約）」節の SSoT 表
- 返却サマリ上限: 最終返却本文はステータス（報告用 completed / blocked / failed）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果 pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目で構成し、本文の上限目安 1,500 文字以内。上限を超過する場合も八項目と詳細参照先を欠落させず超過を明示する。長大な詳細は Case に紐づく一時ファイル、Case 外の既存作業専用一時領域または PR 本文・Issue コメント等の既存権限で参照できる場所に置き、返却本文には詳細参照先のパス/URL 参照のみを含める。報告用ステータスは result 4状態を変更しない。正: adapter skill「最終返却本文のサマリ上限（八項目・1,500 文字目安・詳細参照）」節、委譲契約 Design「親セッション向け委譲結果サマリ」節
- 禁止事項の要点: 完了条件チェックボックス更新（case-close 専任）、Issue 進行状況更新（取りまとめ専任）、raw gh CLI による GitHub 書込み（Custom Tool 経由）、配布物本文への concrete ID 直書き（対応関係は traceability/ sidecar へ）、`.agentdev/backlog/intake/` `.agentdev/backlog/learning/` の直接変更、生 gh WRITE 迂回、スイープ stage（`git add -A` 等）。正: 委譲 prompt の MUST NOT DO セクション、capture-boundaries reference
- 検証用一時資材と後片付け: 検証用remote、clone、bare repository、退避ログ、補助スクリプト、専用server・process等の検証用一時資材（worktree クリーンアップとは別の検証作業の資材）は、許可された範囲で作成・利用し、安全条件が成立する範囲で回収する。後片付けの実施結果、確認根拠、未処理事項（未回収・確認不能・引継ぎ）を報告へ含め、継続利用する資材は引継ぎ事項として報告する。許可範囲を超える必要副作用は既存の停止・判断経路を利用する。正: delegation-contracts Design「検証用一時資材の作成・報告義務」節、検証に伴う一時資材の取扱いと後片付け責任 Design「一時資材の配置・利用・回収」節
</delegation-contract-summary>
```

委譲プロンプト構築者は本ブロックを雛形に含め、委譲先の実行 command・MUST NOT DO セクションと併記する。要約の省略（雛形構造からの除外）は委譲契約の必須テンプレート違反であり、MUST NOT DO 必須化（後述「委譲プロトコルと category 設計」節）と同一の必須水準で扱う。

## 委譲指示規律（canonical 参照は節名のみ・traceability sidecar への記録）

委譲 prompt の構築者（case-run へ委譲する全場面）と委譲を受ける実行担当サブエージェントが、配布物本文・委譲 prompt・PR 本文・Issue コメントへ ID を書き込む際に従う指示規律。配布物本文への concrete ID 直書きが配布依存境界 checker の違反（consumer 環境で ID が解決不能となる設計制約）となり、既存違反の新規追加を誘発した実失敗に基づく予防規律である。「委譲プロトコルと category 設計」節の MUST NOT DO 必須化における予防観点の引き渡しを、独立した指示規律として拡充したものである。

- **canonical 参照は節名のみ**: 委譲 prompt、配布物本文（SKILL.md、references、command 本文）、およびその追記では、REQ 行 ID、Decision ID、CR 番号等の concrete ID を本文に直書きしない。正規原本への参照は、対象文書名と節名（例: case-open Design「並行 case-open の作業隔離規律」節）による節名参照で記述する。本文に具体番号を書ける ID ファミリーの範囲（STEP 番号、QG 番号等）は配布依存境界 Design の正規規定に従う
- **docs 配下パスの literal 参照禁止と抽象化参照への統一**: 委譲 prompt、配布物本文、およびその追記では、docs 配下パス（要件・設計文書等の配置パス）を literal に書かない。正規原本を参照する場合は既存本体と同一の抽象化参照（対象文書名と節名等の記述名による参照）へ統一する。適用範囲は委譲 prompt の MUST NOT DO セクション等を通じた予防観点の引き渡しを含む。既存配布物本文の全面的な文面是正を要求せず、新規追記に適用する。本規律の対象外は既知の検査器の検査内容変更（integrity ルールカタログの検査内容・整合性検査器）であり、検査器の実装を本規律で変更しない
- **検出カテゴリの区別**: 前項の docs 配下パス literal 参照禁止と既存の concrete ID 直書き禁止は、検出カテゴリが異なる別規律である。concrete ID 直書きは配布依存境界 checker の検出対象であり、docs 配下パス literal 参照は実行時未解決参照を検出する heuristic 検査の対象である。両者を同一カテゴリとして混同して記述せず、検出器の対象違いとして扱わない
- **対応関係は traceability sidecar への記録**: concrete ID を伴う対応関係（どの配布物がどの要件行・決定事項に対応するか）は、repository top-level の `traceability/` 配下 sidecar へ記録する。配布物本体は対応関係の ID を持たず、sidecar への登録と配布物本文の節名参照の両立で接合する
- **sidecar 宣言パターン**: sidecar は成果物パス単位に role キー配下へ要件行 ID を列挙する形式である。配布物（producer 側パス）に対する対応関係は implementation 役割で登録する。role の種類（decision / design / implementation / verification の4役割）と形式詳細は traceability の正規契約と配布依存境界 Design を参照する
- **sidecar 記録手順**: 委譲内で配布物本文を変更した場合、該当する対応関係の sidecar 登録要否を確認する。対応関係が新設・変更される場合は PR 作成前に sidecar へ implementation 宣言を登録し、配布物本文は ID を直書きしない状態のまま merge する。sidecar 登録が REQ 行追加等の正規成果物変更を伴う場合はスコープ外として blocked で報告する
- **適用範囲**: 新規配布物の作成を含まない委譲（既存配布物への本文追記を含む委譲）にも同一規律を適用する。委譲 prompt による作成時予防（MUST NOT DO セクションへの規律引き渡し）と配布依存境界 checker による事後検知は両立し、いずれか一方を他方の代替にしない

## 実行形式（bun ./ prefix・junction projection 挙動・checker skip の test 補完）

委譲内および worktree 上での bun スクリプト・テスト実行の実行形式。Module not found、0 件実行、skip による見かけ上の合格等の実失敗に基づく規律である。

- **bun ./ prefix 形式のみ動作**: bun による checker・テスト実行は `./` prefix 付き相対パス（例: `bun ./.opencode/skills/<integrity-detector-skill>/scripts/check_*.ts`）で起動する。`./` なし指定（`bun .opencode/...` 形式）は Module not found（checker 単独実行）または no test files matched（0 件実行）となる。bun コマンド自体は起動するため、起動の成否を合格判定と混同しない
- **junction projection 挙動**: worktree の `.opencode/skills/` 配下ジャンクションは未伝播である。checker 本体は projection 側解決（main root 実体）で動作するため host（メインリポジトリ root）起点で起動し、bun test は worktree の実ファイルを読む。起動パス（host / projection）とテストが読むツリー（worktree 実ファイル）の対応は環境ラベルへ記録する
- **check_templates 単独 skip と test 補完**: templates 系 checker（`check_templates.ts`）の worktree 単独実行はジャンクション未伝播により skip され、失敗 0 件の見かけ上の合格となる。単独実行を合格扱いにせず、対応する test（bun test）実行で補完する。skip の有無と test による補完結果を検証記録へ残す
- **probe test 事前確認**: bun test 実行の前に、テストが読むツリー（worktree 実ファイルまたは projection）を probe test（最小のテスト 1 件の事前実行）で確認する。読むツリーを確認せずに検証結果を解釈しない

## 委譲プロトコルと category 設計

adapter skill 経由の委譲は、case-run に限らず subagent 委譲する全場面（case-auto/ case-open/ case-run/ case-revise/ case-close）で共通する category 設計と MUST NOT DO 記載の要件に従う（Issue #1538 由来）。
本節は委譲プロトコルと category 設計の関係を整理し、事務的手続きで `unspecified-high` を推奨する根拠を明示する。

### `writing` category の発火スキルとの相互作用

`writing` category は執筆作業（docs 記述、記事・文章の作成、REQ/ Decision/ Design 本文執筆等）を想定した category であり、文章規範等の発火スキルと結合する設計である（文章表層品質の共通検査は textlint 基盤（`agentdev-textlint-guard`）が担う）。
事務的手続きの委譲に `writing` を使用すると、subagent が発火スキルの文書監査・校正的振る舞いに引きずられ、本来責務（Issue 作成、VERIFY、状態遷移等）から逸脱するリスクがある。

Issue #1538 では case-auto から case-open を `category=writing` で委譲した際、subagent が文書監査ファイル生成（`japanese-audit`、`replacement-dictionary` 等、case-open 責務外）と draft 作成（`.agentdev/drafts/` 配下）へ逸脱した。
`category=unspecified-high` と MUST NOT DO 強化プロンプトで解消したが、選定基準が未明文化だったため要件化した。

### 事務的手続きで `unspecified-high` を推奨する根拠

`unspecified-high` は特定の発火スキルと結合しない既定の category であり、事務的手続き（Issue 作成、VERIFY、ラベル設定、状態遷移、コメント追加等）の委譲に適する。理由は以下の通り:

- 発火スキルによる振る舞い誘導が発生しないため、subagent が委譲 prompt の指示通りに事務的手続きへ集中する
- `writing` 等の特定 category と異なり、command 名と category 名の意味的距離が大きくても subagent の振る舞いを誤誘導しない
- 事務的手続きは evidence-backed な成果物（Issue 番号、PR 番号、VERIFY 結果等）が明確であり、特定 category の文脈を必要としない

### category 選定ガイドラインと MUST NOT DO 必須化の適用

adapter skill 経由の委譲（case-run からの実行担当サブエージェント委譲を含む）は、以下を満たす:

- **category 選定**: 委譲先 command の責務と category 名の意味的距離を評価し、誤誘導しない category を選定する。事務的手続きには `unspecified-high` を推奨し、`writing` は執筆作業のみに限定する
- **MUST NOT DO 必須**: 委譲 prompt に MUST NOT DO セクションを必須で記載する。当該 command 責務外のファイル作成、REQ/ Design/ src の直接修正、文書監査の実施、capture 境界を超える `.agentdev/` 直接変更等を列挙する。新規配布物の作成を含む委譲では、配布物の本文・コメントへの producer 側トレーサビリティ metadata（inline ADF-COVERS 宣言、要件行 ID、Decision ID 等の concrete ID）の直書き禁止（対応関係は repository top-level の `traceability/` 配下 sidecar へ登録する作成先規約）を、作成時の予防観点の引き渡しとして MUST NOT DO セクションに含める。予防観点の引き渡しは配布依存境界 checker による事後検知と両立し、検知機構の代替にも検知機構の変更にもしない
- **プロンプトテンプレート**: category 選定基準と MUST NOT DO 記載要件を統合した形式とし、特定 command 名と category 名の意味的距離が大きい場合の注意事項を含む

adapter skill は本要件を宣言的に定義し、case-run からの委譲 prompt 構築時に参照される。
詳細な category 選定ガイドラインは `case-auto.md` の「Subagent 委譲プロトコル」節、MUST NOT DO 記載要件は `agentdev-workflow-orchestration/references/capture-boundaries.md` 参照。

## 委譲起動不能時の事前判定経路

委譲起動手段が制限された harness（実行担当サブエージェント型の不許可、起動 API の制限等）で実行担当の接合を起動できない場合、直ちに `delegation-unavailable` と判断せず、能力検出、接合形態の決定、記録の経路に従う（case-run Design「実行担当サブエージェント委譲フェーズ」節の起動不能時経路参照）。
本経路は委譲起動**前**の事前判定であり、後述「委譲起動失敗、異常終了時事後処理」（委譲起動**後**の異常終了に対する事後処理）とは対象段階が異なり、排他的でなく接続する。
配布 SKILL（`agentdev-case-run-execution-adapter` SKILL.md）の委譲契約自体は変更しない（起動手段は harness 責務）。

1. **起動不能の事前判定（能力検出）**: 委譲起動前に、実行担当サブエージェント型の利用可否、起動 API の状態、実行 command の起動可否等の能力を検出する。検出された制限は直ちに `delegation-unavailable` の根拠とせず、次の接合形態決定の入力とする
2. **接合形態の決定**: 能力検出の結果、委譲起動が不可能な場合は、委譲実行者によるプロセス内直接実装を接合形態として決定する。プロセス内直接実装では、result 契約（4状態）、3点ゲート（4状態 result 必須＋状態別必須欄。completed-pr は commit hash・PR URL、blocked・failed・delegation-unavailable は停止理由と再開情報〔SSoT 記録先を含む〕）、PR 本文 SSoT の委譲契約を self-apply する（Case #3086 で実証済みの履行形態）。これは配布 SKILL の委譲契約の変更ではなく、同一契約の自己適用である。プロセス内直接実装も不可能な場合に限り `delegation-unavailable` とする（実行未試行のため Issue を `pending` に戻す）
3. **記録**: 接合形態の決定事実と実行結果を SSoT に記録する。`completed-pr` の場合は PR 本文（`## Findings / Capture候補` に接合形態がプロセス内直接実装〔self-apply〕である旨を明記）、`blocked`/ `failed` の場合は Issue コメントに構造化記録する。記録方式は後述「委譲起動失敗、異常終了時事後処理」と同一の SSoT 契約に従う

接合形態がプロセス内直接実装に決定された場合の実行（実装、検証、PR 作成）は、委譲契約の通常経路と同一の品質ゲート、test strategy 項目の test-fix ループ、traceability check を適用する。

## 委譲起動失敗、異常終了時事後処理

実行担当サブエージェントの委譲起動失敗、異常終了時（エージェント型利用不可、異常終了、実行 command 内部エラー等）は即 `failed` とせず**実装完了、検証未完了**として扱い、以下の手順で事後処理する:

1. **委譲起動失敗状況確認**: 委譲 result が異常終了、空、エラー含みの場合、実行担当サブエージェントが実装をどこまで進めたかを worktree で確認する
2. **worktree git status 確認**: worktree で `git status`、`git diff --stat` を実行し、未コミット変更の有無を確認する
3. **変更残留時の分類**:
   - **未コミット変更あり**: 実装が進捗している可能性が高い。以下の検証ステップに進む
   - **未コミット変更なし**: 実装が開始されていない、または実行担当サブエージェントがクリーンアップ済み。`failed` として処理し、Issue コメントに状況を構造化記録する
4. **残留箇所の grep 検出**（未コミット変更ありの場合）:
   - Issue の完了条件、受け入れ基準から抽出したキーワードで `git diff` 内容を grep し、実装の網羅性を確認する
   - テスト実行（`bun test`、`bunx tsc` 等）を実施し、実装が検証可能な状態か確認する
5. **手動修正または PR 化**:
   - 検証が通る場合: 未コミット変更をコミットし、PR を作成して `completed-pr` として処理する。PR 本文の `## Findings / Capture候補` に「実行担当サブエージェント委譲異常終了、事後処理で PR 化」を記録する
   - 検証が通らない、実装が不完全: `blocked`（回答可能な場合）または `failed`（repository context で回答不能）として処理し、Issue コメントに状況を構造化記録する

事後処理で PR 化した場合、`completed-pr` の SSoT は PR 本文（他の completed と同じ）。
委譲異常終了事実は PR 本文の Findings セクションに明記する。



