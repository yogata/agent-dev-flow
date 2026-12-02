# 委譲プロンプト構築（delegation-prompt-construction）

> 本 reference は references/harness-delegation.md「委譲プロンプト構築例」「委譲識別情報ブロック」「委譲プロンプト雛形（委譲契約必須テンプレート）」「Findings / Capture候補」「委譲契約必須要約（雛形埋め込み）」の詳細実装である。
> 契約の正（返却サマリ契約・八項目）は references/harness-delegation.md「返却サマリ雛形（委譲契約必須テンプレート）」節を参照する。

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
- 検証用一時資材と後片付け: 検証用remote、clone、bare repository、退避ログ、補助スクリプト、専用server・process等の検証用一時資材（worktree クリーンアップとは別の検証作業の資材）は、許可された範囲で作成・利用し、安全条件が成立する範囲で回収する。後片付けの実施結果、確認根拠、未処理事項（未回収・確認不能・引継ぎ）を報告へ含め、継続利用する資材は引継ぎ事項として報告する。許可範囲を超える必要副作用は既存の停止・判断経路を利用する。正: delegation-contracts Design references/minimal-delegation-contract.md「検証用一時資材の作成・報告義務」節、検証に伴う一時資材の取扱いと後片付け責任 Design「一時資材の配置・利用・回収」節
</delegation-contract-summary>
```

委譲プロンプト構築者は本ブロックを雛形に含め、委譲先の実行 command・MUST NOT DO セクションと併記する。要約の省略（雛形構造からの除外）は委譲契約の必須テンプレート違反であり、MUST NOT DO 必須化（後述「委譲プロトコルと category 設計」節）と同一の必須水準で扱う。
