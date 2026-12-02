# Review Checklist と検査観点展開基準

Command定義の作成・改定時に確認する詳細チェックリストと、検査観点の Skill reference への展開基準である。`command-authoring-standards.md` から分割された詳細資料であり、分岐の入口は SKILL.md の Review Checklist および `command-authoring-standards.md` である。
## Review Checklist

Command作成、改定時に確認する項目:

### サイズ確認

- [ ] 総行数が250行以内か（機械検査上限。超過する場合は抽出必須。150〜200行目標の分割計画が存在するか）
- [ ] Stepsが5〜12個か
- [ ] frontmatterが description 単一か（dev メタデータ禁止: agent/ pattern/ workflow_route/ branch_type/ labels）

### Token 確認

- [ ] Token 概算を chars/4 で算出したか
- [ ] Command token が 3,500tk 未満か（超過時は理由明示）
- [ ] SKILL.md token が 5,000tk 未満か（超過時は理由明記）
- [ ] 同型分岐が共通手順 + 差分表で表現されているか（個別 step 重複がないか）
- [ ] セマンティクス不変で削減可能な反復表現（理由説明、例、強制条件表現の反復、長文）がないか
- [ ] before/after を command-main/ skill-main/ skill-support の3区分で報告したか
- [ ] セマンティクス維持の確認メモを残したか

### 責務確認

- [ ] 詳細な判定表、分類表がSkillに移されているか
- [ ] 大きな状態機械がOrchestration skillに移されているか
- [ ] 決定的処理がScriptに移されているか
- [ ] テンプレート選定ルールの詳細がSkillに移されているか

### Skill 参照整合確認

- [ ] command 本文で参照している Skill が `<workflows/workflow-skill-model>` Design の責務分担と整合しているか

### Frontmatter 禁止フィールド確認

- [ ] `pattern`/ `workflow_route`/ `branch_type`/ `labels` が frontmatter に混入していないか（禁止）

### 共通処理重複確認

- [ ] 複数 command で使う共通処理（git 同期、push、hash 照合等）が共通 skill reference/ script に集約されているか
- [ ] command 側には共通処理名、入出力、停止条件のみが保持されているか
- [ ] 同種の重複記述が複数箇所に現れていないか（現れた場合は共通化または検査ルール追加を検討）

### 正規パス（Canonical Path）確認

- [ ] skill reference パスに `reference/`（単数形）が残っていないか（`references/` が正規パス）
- [ ] 削除した過検出が再発しないよう regression test が追加されているか

### 実行時パス（Runtime Path）確認

Command本文でテンプレート、スキル参照のパスを記述する際の OK/NG:

| 判定 | 記述例 | 理由 |
|------|--------|------|
| ✅ OK | `.opencode/skills/{name}/templates/pr_desc.md` | 実行時パス（投影先でアクセス可能） |
| ✅ OK | `.opencode/commands/agentdev/case-auto.md` | 実行時パス（commandの実際の配置場所） |
| ❌ NG | source ツリーの `skills/{name}/templates/pr_desc.md` | source path（実行時環境に存在しない） |
| ❌ NG | source ツリーの `commands/agentdev/case-auto.md` | source path（開発リポジトリ内のみ有効） |

- [ ] Command本文内のパス参照が実行時パス（`.opencode/...`）を使用しているか
- [ ] source path（`src/` 配下）で始まるパス参照が Command 本文に含まれていないか
- [ ] テンプレート参照先が `.opencode/skills/{skill-name}/templates/` で記述されているか

### 完了報告の種別確認

- [ ] command 定義に完了報告本文、追加ブロック、次コマンド文面が直接保持されていないか
- [ ] 完了報告の種別ファイルパス、選択条件、置換変数のみが保持されているか
- [ ] 各種別に共通必須フィールド（完了コマンド、対象、結果、検証結果、git永続化、次のコマンド）が含まれているか

### 品質確認

- [ ] 各Stepが1つの明確な操作単位か
- [ ] 最上位 Step が整数のみで表記されているか
- [ ] サブステップが必要な場合、`N-M` 形式（例: `10-1`, `10-2`）で表記されているか
- [ ] 小数 Step（例: `10.5`）や英字サブステップ（例: `10a`）が残っていないか
- [ ] ユーザー確認ポイントが適切に配置されているか
- [ ] Guardrailsに実行前の前提条件が記載されているか
- [ ] 完了報告フォーマットが指定されているか（Skill参照も可）
- [ ] 既存の良い分離（`agentdev-req-analysis`/`agentdev-req-file-manager`等）を維持しているか

### 語彙、境界確認（#586 予防ゲート）

- [ ] 旧コマンド名（`issue-*`, `tips-*`, bare slash form）を使用していないか（語彙レジストリ参照）
- [ ] 廃止済み概念（`req-backlog`, `reference/` 単数形, Pattern A/B/C/D）を参照していないか
- [ ] 旧スキル名（`issue-lifecycle`, `issue-template-manager` 等）を使用していないか
- [ ] 廃止済みスキル（integrity check の abolished-skill 検出で網羅）を参照していないか
- [ ] 完了報告フィールド名が正規名称（完了コマンド、対象、結果、検証結果、git永続化、次のコマンド）と一致しているか
- [ ] REQ範囲表記が実際のactive REQファイル数と一致しているか

### 追加時の判定

- [ ] 新しい command/ skill/ reference を追加する場合、既存 artifact への APPEND/ UPDATE で足りるかを確認したか
- [ ] 長い説明を追加する場合、command/ SKILL.md へ直接追加する前に reference/ template/ script のいずれに置くべきかを判定したか

### 委譲定義確認

- [ ] Command に検査観点の詳細を展開していないか（Skill reference への分離を検討したか）
- [ ] 委譲定義を追加する場合、最小契約（inputs, side_effect_boundary, output_contract, capture_handoff）を満たしているか
- [ ] delegated_check を使用する場合、親コマンドが検証結果の最終判断を保持しているか
- [ ] サブエージェントの成果物本文は verbatim、判定結果、調査過程、中間ログ、読解メモは圧縮返却として記述しているか
- [ ] Design/REQ/Decision 文書への置換は verbatim 置換方針に従っているか

## 検査観点展開基準

Command に検査観点の詳細を展開すべきでない基準。
検査観点は Skill reference に分離し、Command は委譲定義のみを持つ。

### 展開すべきでない内容

| 内容 | 配置先 | 理由 |
|------|--------|------|
| 判定基準の詳細（閾値、条件式） | Skill `references/` | 再利用可能な知識 |
| 検査手順のステップバイステップ | Skill `references/` | 手続き的詳細 |
| エラー分類と対応表 | Skill `references/` | 宣言的知識 |
| レビュー観点の網羅リスト | Skill `references/` | 長大化しやすい |
| フォーマット検証ルール | Script | 決定的処理 |

### Command に残す内容

- 委譲先 Skill 名と reference path（必要な場合）
- 委譲種別（delegation_type、必要な場合のみ）
- 入力、副作用境界、返却形式、capture handoff の定義
- 親コマンドが最終判断を保持すること

### トリガー条件

以下のいずれかに該当する場合、検査観点の展開（Skill reference への分離）が必要:

1. Command 内の Step 記述が判定基準を含む（「X の場合 Y とする」が3箇所以上）
2. 検査処理が他のコマンドでも再利用可能
3. 検査観点の記述が 10 行を超える
