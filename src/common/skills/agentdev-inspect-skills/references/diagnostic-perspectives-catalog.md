# 診断観点と診断分類の一覧

agentdev-inspect-skills SKILL.md の診断観点テーブルの分割先である。


## 診断観点

| 観点 | 確認内容 |
|------|----------|
| USE FOR 照合 | Command の用途が参照 Skill の `USE FOR` に含まれるか |
| DO NOT USE FOR 回避 | Command の用途が参照 Skill の `DO NOT USE FOR` に衝突していないか |
| Skill 全体参照妥当性 | Command が Skill 全体の再利用可能な判断基準を参照しているか |
| references/* 段階的開示妥当性 | 詳細手順、長い表、具体例が必要時参照に分離されているか |
| Skill 分割候補 | 複数の独立責務が単一 Skill に混在していないか |
| Command 固有手順の Skill 流入 | 特定 Command の Step 番号、Phase、局所手順が Skill に入っていないか |
| 出力本文の Command/Skill 混入 | 固定文言や出力テンプレートが Command/ Skill 本文に混在していないか |
| 決定的検査の Script 化可否 | 同じ入力で同じ結果になる検査が script に分離可能か |
| 操作安全手順の配置 | git、gh、worktree などの安全手順が適切な operation Skill に置かれているか |
| canonical Skill name 使用 | Skill 参照が正式な `agentdev-*` 名で記述されているか |
| Skill 内部構造依存 | Command が Skill 内の見出し、Step、protocol 名に依存していないか |
| 配布物 frontmatter 構文健全性 | 配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/`）の Markdown frontmatter が重複、破損していないか（docs-spec-rebuild-integrity Design 構文健全性検査パターン準拠） |
| 配布物見出し構文健全性 | 配布物の H1/H2 等の主要見出しが同一文書内で意図せず重複していないか（同上） |
| 配布物 Markdown 構文破損 | 配布物に正規表現破損、未対応フェンス、不正インラインコード等の Markdown 構文破損がないか（同上） |
| 配布物壊れた括弧、参照残骸 | 配布物に ID 除去で残った壊れた括弧（例: `（OU-XXX/）`、`（）`、`（/）`）、壊れた参照表現、主語/目的語欠落文がないか（同上文意保持検査パターン準拠） |
| command-skill 責務説明矛盾 | 同一 Command の責務説明が Command 本体と関連 Skill 間で矛盾していないか（同上責務整合検査パターン準拠） |
| 実行主体分類の誤認 | 文書内で言及される実行主体（command / skill / subagent / harness）の分類が正確か。誤認（command を skill と呼ぶ、harness を skill と呼ぶ、subagent を skill と呼ぶ、`load_skills` に command 名を指定）を検出する（REQ）。判定基準の詳細は [execution-subject-misclassification.md](references/execution-subject-misclassification.md) |
| gh 直接記述の委譲漏れ | 配布物（`.opencode/commands/agentdev/*.md`、`.agents/skills/agentdev-*/**/*.md`）で `gh (issue|pr) (create|edit|view|comment|merge|close|list|status)` の直接記述を検出する（REQ）。command/skill は GitHub I/O を Custom Tool `agentdev_gh` の操作へ委譲する（gh WRITE 直接実行の保持は禁止。読み取り系は Design custom-tool-contracts「迂回防止」の許容範囲に従う）。スキャン対象、除外対象の詳細は整合性ルールカタログの gh 直接記述検出ルールの定義参照 |
| Custom Tool 操作契約整合 | Design `custom-tool-contracts.md` の対象操作（初期セット10操作）と `agentdev_gh` Custom Tool の操作カタログ定義が過不足なく一致することを検出する（REQ / inspect-skills 診断観点の Design 操作契約テーブル整合要件）。操作集合、操作名、入力、出力の一致を確認し、不一致を検出事項として報告する。判定基準の詳細、対象 Design 範囲、フィールド対応規則は [spec-operation-contract-consistency.md](references/spec-operation-contract-consistency.md) 参照（REQ 準拠）。単一情報源化（生成スクリプト、ビルドステップ）は導入せず、検出のみとする（検出事項の提示に限定する制約） |
| SKILL.md frontmatter `name:` バッククォート検出 | 配布物（`.agents/skills/agentdev-*/SKILL.md`）の frontmatter `name:` 行がバッククォートで囲まれている場合、YAML スカラー値として不正のため strict 違反候補として検出する（REQ 準拠、PR #1334 事例）。frontmatter は構造データであり Markdown インラインコード表記の対象外（document-type-responsibilities.md 用語政策「バッククォート付与の適用対象外（構造データ）」条項準拠）。検出基準の詳細、整合性ルールカタログの skill-name-dir-match ルール（Skill frontmatter name とディレクトリ名の一致検出）との協調は [skill-frontmatter-name-backtick.md](references/skill-frontmatter-name-backtick.md) 参照 |
| 廃止 REQ/Design 由来の記述残置 | 配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/**`）に retired REQ/Design ID（docs 配下の retired ディレクトリをソースとした記述が残置していないか。retired REQ/Design ID をキーとした横断検索で検出する。活性 REQ/Design（現行セット）への言及は対象外とする |
| 意味的重複 | 同一の契約、手順、判定基準が複数の配布物で再定義されているかを検出する。同一契約再定義抑止の原則に照らして検出する。artifact-responsibilities Design が定める重複許容基準に合致し正の情報源が明示された場合は対象外。判定基準の詳細、検出手順、報告例は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| 意味的矛盾 | Command と Skill 間で工程、状態、責務、停止条件の意味が矛盾していないかを検出する。正規な定義元の原則および同一契約再定義抑止の原則に照らして検出する。判定基準の詳細、検出手順、報告例は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| 正規な定義元からの逸脱 | 各責務が artifact-responsibilities Design のマッピングに照らして正規な定義元（配布 Command / Skill / references / script / harness 側文書 / REQ-Decision-SPEC のいずれか）に置かれているかを検出する。正規な定義元の原則に照らして検出する。責務越境（Command に Skill 要素、Skill に Command 固有手順、Template/Script の責務越境等）を含む。判定基準の詳細、検出手順、報告例は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| セマンティクス欠落 | 疎結合化、抽象化、縮約により、意味、条件、成果物契約（入力、前提、停止条件、適用境界、出力等）が欠落していないかを検出する。同一契約再定義抑止の原則に照らして検出する。判定基準の詳細、検出手順、報告例は [semantic-diagnostic-perspectives.md](references/semantic-diagnostic-perspectives.md) 参照 |
| 文章品質（診断時） | 配布物（`.opencode/commands/agentdev/*.md`、`.agents/skills/agentdev-*/**/*.md`）に文章品質違反（メタ指示残留、未完結文、不自然な英語混在、規範宣言の濫用、名詞連結、一文への条件過剰連結）がないかを検出する（配布物の文章品質契約 REQ）。判定基準は doc-writing 査読観点と同一基準。検出対象の定義は Design agentdev-inspect-skills「文章品質観点（診断時）」参照 |
| 決定的破損（診断時） | 配布物に決定的破損（Markdown 構造破損、制御文字混入、不正な Unicode 文字、意図しない異言語文字、既知形式の参照残骸）がないかを検出する（配布物の文章品質契約 REQ）。Markdown 構造破損の内訳（見出し階層不整合、未閉鎖コードブロック、壊れたリンク、壊れたコードスパン、強調記法の破損）を検出対象とする。検出対象の定義は Design agentdev-inspect-skills「文章品質観点（診断時）」参照。配布物構文健全性系の既存観点と重複する項目は文章品質契約由来の検出対象として併せて適用する（既存観点の変更ではない） |
