# 委譲と置換の標準

Command からサブエージェントへの委譲定義、検証委譲（delegated_check）、中間成果の扱い、出力置換の方針、他 Skill 参照境界の標準である。`command-authoring-standards.md` から分割された詳細資料であり、分岐の入口は SKILL.md および `command-authoring-standards.md` である。
## 委譲定義最小構成

Command に委譲を定義する際の最小構成:

```yaml
inputs:
  scope:
    - {対象ファイル、Issue、PR、ログ、成果物パスなど}
  constraints:
    - {参照してよい基準、読んでよい範囲、除外対象}
side_effect_boundary:
  allowed:
    - read_files
    - inspect_content
    - classify_candidates
    - return_summary
    - return_evidence
    - return_artifact_body_when_requested
  forbidden:
    - file_write
    - issue_pr_update
    - commit
    - push
    - user_confirmation
output_contract:
  status: pass | warn | fail | partial
  summary: {判定結果の要約}
  evidence:
    - {根拠ファイル、行、ログ、観測事実}
  artifact_body: {成果物本文がある場合のみverbatimで返す}
  parent_decision_required:
    - {親エージェントが判断・保存・確認すべき事項}
  side_effects: none
capture_handoff:
  intake_candidates:
    - {具体的な修正候補。保存は親エージェントが判断する}
  learning_candidates:
    - {再発防止知見候補。保存は親エージェントが判断する}
```

### 各フィールドの説明

| フィールド | 必須 | 説明 |
|---|---|---|
| `inputs` | ✅ | 委譲先に渡す限定された入力範囲 |
| `side_effect_boundary` | ✅ | 委譲先の副作用境界。許可操作は `read_files`/ `inspect_content`/ `return_evidence` 等の具体名で列挙し、包括値 `read_only` は使用しない |
| `output_contract` | ✅ | `pass`/ `warn`/ `fail`/ `partial` を基本とする返却形式 |
| `capture_handoff` | ✅ | intake/ learning 候補を保存せず親へ返す形式 |

### 任意フィールド

| フィールド | 説明 |
|---|---|
| `delegation_type` | gate_check/ semantic_review/ log_analysis/ classification/ extraction/ draft_generation/ controlled_case_execution の参考分類。必須ではない |
| `skill` | 委譲先 skill 名。Command 本文で接続点を明示する場合に記述する |
| `reference` | 委譲先が参照する skill reference/ Design section の実行時パス |
| `on_result` | 親側の扱いを短く示す場合に記述する。最終判断は親コマンドが保持する |

### 禁止事項

- Command に委譲先の判定ロジックを記述しない
- `inputs` に自由記述のプロンプトを含めない（構造化フィールドのみ）
- `delegation_type`/ `on_result` を必須項目として扱わない
- サブエージェントに保存、Issue/ PR 更新、commit、push、ユーザー確認を委譲しない

## delegated_check

検証をサブエージェントに委譲する際の記述標準。

### 定義

delegated_check は工程表（前出出力検証表）の行として記述する。
公開 command の手順セクションの正規形は表形式であり、`### Step N` 見出しの逐次列挙は使用しない。

```markdown
| 工程 | 前提条件 | 出力契約 | 検証基準 |
|---|---|---|---|
| STEP-N {検査名}（delegated_check、委譲先: skill `{skill-name}`） | {検査対象、参照基準、除外対象の確定} | `pass` / `warn` / `fail` / `partial`、要約、根拠、親判断事項、intake / learning 候補（保存せず親へ返す） | 副作用なし（許可操作は `read_files` / `inspect_content` / `return_evidence` 等。保存、Issue / PR 更新、commit、push、ユーザー確認は委譲しない）。検証結果の最終判断は本コマンドが保持すること |
```

委譲先の記述は skill 名と責務名までとし、他 skill の内部 reference path（`references/*.md`）は直接指定しない（「他 Skill 参照境界」参照）。

### 制約

| 制約 | 説明 |
|---|---|
| 親コマンド判断保持 | delegated_check の結果は「入力」であり、最終決定は親が行う |
| 結果の中間成果扱い | サブエージェント出力は中間成果。全体採用、部分採用、却下が可能 |
| 禁止: 結果の自動承認 | delegated_check の出力を自動的に最終結果として扱わない |
| 禁止: 副作用の委譲 | 検証結果に基づくファイル変更、git操作は親コマンドが実行 |

## 中間成果基準

サブエージェント出力を中間成果として扱う基準。

### 基準

| 基準 | 説明 |
|---|---|
| 親判断事項の明示 | `output_contract.parent_decision_required` で親が判断、保存、確認すべき事項を返す |
| 部分採用の許可 | 親コマンドは出力の一部を採用し、残りを却下できる |
| 修正の許可 | 親コマンドは出力を修正してから採用できる |
| 却下の許可 | 親コマンドは出力全体を却下できる |
| 却下理由の記録 | 却下時は理由を完了報告に記載 |

### Command への記述方法

```markdown
- **親判断事項**:
  - 採用候補: {採用する部分の説明}
  - 修正候補: {修正する部分の説明}
  - 却下候補: {却下する部分の説明}
```

### 禁止事項

- 判定結果、調査過程、中間ログ、読解メモを verbatim でそのまま最終成果として扱わない
- 採否判断なしに出力をファイルに書き込まない
- 中間成果の品質評価をサブエージェントに委譲しない（親コマンドの責務）

## verbatim 置換方針

サブエージェント出力によるファイル置換の方針。

### 方針

| 対象文書種別 | 置換方式 | 理由 |
|---|---|---|
| Design/REQ/Decision 文書 | verbatim 置換 | 文書構造、frontmatter、相互参照の保全 |
| Issue/PR 本文 | semantic rewrite | テンプレート構造内での意味保持 |
| レポート、診断結果 | semantic rewrite | フォーマット自由度高 |
| コード、Script | verbatim 置換 | 構文整合性の保全 |

### verbatim 置換の適用ルール

1. **置換対象セクションの明示**: 置換対象をセクション単位で指定（ファイル全体の置換は避ける）
2. **frontmatter の保持**: 置換対象に frontmatter が含まれる場合、置換後も保持
3. **相互参照の整合確認**: 置換後に参照先の存在確認を行う
4. **id/ ファイル名の不変**: Decision番号、REQ番号は変更しない

### semantic rewrite の適用ルール

1. **テンプレート構造の遵守**: テンプレートのセクション構造を維持
2. **意味の保持**: 元の意図を変えない範囲での表現調整
3. **必須セクションの欠落防止**: テンプレートの必須セクションが欠落しないことを確認

## 他 Skill 参照境界

command は他 skill の内部 reference path（`references/*.md`）を直接指定しない。
他 skill の詳細手順、判定表を参照する場合、skill 名と責務名までを記述し、必要な references 読込判断は対象 skill に委ねる。
skill 自身が自分の references/ を案内する progressive disclosure は維持する（制限対象外とする）。
