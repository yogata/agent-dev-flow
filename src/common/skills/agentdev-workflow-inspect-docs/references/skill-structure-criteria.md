# skill 構造診断の判定基準（診断観点・診断分類・判定基準詳細）

`agentdev-workflow-inspect-docs` の SKILL.md 診断単位（skill 構造診断）の詳細基準である。
診断観点の一覧、診断分類の定義、実行主体分類誤認、Custom Tool 操作契約整合、SKILL.md frontmatter `name:` バッククォート検出、意味的診断の判定基準と手順を所有する。

## 目次

- [診断観点](#診断観点)
- [診断分類](#診断分類)
- [実行主体分類誤認の判定基準](#実行主体分類誤認の判定基準)
- [Custom Tool 操作契約整合の判定基準](#custom-tool-操作契約整合の判定基準)
- [SKILL.md frontmatter `name:` バッククォート検出の判定基準](#skillmd-frontmatter-name-バッククォート検出の判定基準)
- [意味的診断の判定基準](#意味的診断の判定基準)
- [意味的診断の手順と誤認パターン](#意味的診断の手順と誤認パターン)

## 診断観点

skill 構造診断の診断観点の一覧である。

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
| 配布物 frontmatter 構文健全性 | 配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/`）の Markdown frontmatter が重複、破損していないか（docs 横断診断の判断基準「配布物統合性」の構文健全性検査パターン準拠） |
| 配布物見出し構文健全性 | 配布物の H1/H2 等の主要見出しが同一文書内で意図せず重複していないか（同上） |
| 配布物 Markdown 構文破損 | 配布物に正規表現破損、未対応フェンス、不正インラインコード等の Markdown 構文破損がないか（同上） |
| 配布物壊れた括弧、参照残骸 | 配布物に ID 除去で残った壊れた括弧（例: `（OU-XXX/）`、`（）`、`（/）`）、壊れた参照表現、主語/目的語欠落文がないか（同上文意保持検査パターン準拠） |
| command-skill 責務説明矛盾 | 同一 Command の責務説明が Command 本体と関連 Skill 間で矛盾していないか（同上責務整合検査パターン準拠） |
| 実行主体分類の誤認 | 文書内で言及される実行主体（command / skill / subagent / harness）の分類が正確か。誤認（command を skill と呼ぶ、harness を skill と呼ぶ、subagent を skill と呼ぶ、`load_skills` に command 名を指定）を検出する。判定基準は本ファイル「実行主体分類誤認の判定基準」 |
| gh 直接記述の委譲漏れ | 配布物（`.opencode/commands/agentdev/*.md`、`.agents/skills/agentdev-*/**/*.md`）で gh CLI の直接記述（issue / pr 操作等）を検出する。command/skill は GitHub I/O を Custom Tool `agentdev_gh` の操作へ委譲し、gh WRITE の直接実行を保持しない。読み取り系の gh CLI 手動実行は、Custom Tool `agentdev_gh` の読み取り操作が operation-failed（安全ページ上限到達等）で継続不能になった場合の contingency に限定して許容する。書込み系の直接実行は許容せず、解析が曖昧な gh api は書込み側に分類して拒否する。機械的なパターン検出は決定的検査（整合性ルール群）が担い、本診断は文脈判断を補完する |
| Custom Tool 操作契約整合 | Custom Tool 操作契約テーブルと `agentdev_gh` Custom Tool の操作カタログ定義が過不足なく一致することを検出する。操作集合、操作名、入力、出力の一致を確認し、不一致を検出事項として報告する。判定基準は本ファイル「Custom Tool 操作契約整合の判定基準」。単一情報源化（生成スクリプト、ビルドステップ）は導入せず、検出のみとする（検出事項の提示に限定する制約） |
| SKILL.md frontmatter `name:` バッククォート検出 | 配布物（`.agents/skills/agentdev-*/SKILL.md`）の frontmatter `name:` 行がバッククォートで囲まれている場合、YAML スカラー値として不正のため違反候補として検出する。frontmatter は構造データであり Markdown インラインコード表記の対象外である。検出基準は本ファイル「SKILL.md frontmatter `name:` バッククォート検出の判定基準」 |
| 廃止 REQ・Design 由来の記述残置 | 配布物（`.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/**`）に廃止済み REQ・Design ID（要件領域・Design 領域の廃止退避先をソースとした ID）の記述が残置していないか。廃止 REQ・Design ID をキーとした横断検索で検出する。現行 REQ・Design への言及は対象外とする |
| 意味的重複 | 同一の契約、手順、判定基準が複数の配布物で再定義されているかを検出する。同一契約再定義抑止の原則に照らして検出する。責務分担の定めが許容する重複に合致し正の情報源が明示された場合は対象外。判定基準は本ファイル「意味的診断の判定基準」 |
| 意味的矛盾 | Command と Skill 間で工程、状態、責務、停止条件の意味が矛盾していないかを検出する。正規な定義元の原則および同一契約再定義抑止の原則に照らして検出する。判定基準は本ファイル「意味的診断の判定基準」 |
| 正規な定義元からの逸脱 | 各責務が責務分担の定めに照らして正規な定義元（配布 Command / Skill / references / script / harness 側文書 / 要求・決定・仕様文書のいずれか）に置かれているかを検出する。正規な定義元の原則に照らして検出する。責務越境（Command に Skill 要素、Skill に Command 固有手順、Template/Script の責務越境等）を含む。判定基準は本ファイル「意味的診断の判定基準」 |
| セマンティクス欠落 | 疎結合化、抽象化、縮約により、意味、条件、成果物契約（入力、前提、停止条件、適用境界、出力等）が欠落していないかを検出する。同一契約再定義抑止の原則に照らして検出する。判定基準は本ファイル「意味的診断の判定基準」 |
| 文章品質（診断時） | 配布物（`.opencode/commands/agentdev/*.md`、`.agents/skills/agentdev-*/**/*.md`）に文章品質違反（メタ指示残留、未完結文、不自然な英語混在、規範宣言の濫用、名詞連結、一文への条件過剰連結）がないかを検出する。配布物の文章品質契約と同一基準で検出対象を定める |
| 決定的破損（診断時） | 配布物に決定的破損（Markdown 構造破損、制御文字混入、不正な Unicode 文字、意図しない異言語文字、既知形式の参照残骸）がないかを検出する。Markdown 構造破損の内訳（見出し階層不整合、未閉鎖コードブロック、壊れたリンク、壊れたコードスパン、強調記法の破損）を検出対象とする。配布物構文健全性系の既存観点と重複する項目は文章品質契約由来の検出対象として併せて適用する（既存観点の変更ではない） |

なお、配布物の括弧・引用符対応、パス参照実在、名前解決参照実在の機械検査は docs-check の整合性ルール群が配布対象全域で担う。本診断の構文健全性系観点は内部管理 ID 除去残骸等の意味診断を対象とし、機械検査と相互に包含しない。

## 診断分類

| ラベル | 意味 |
|--------|------|
| full-skill-needed | Command から Skill 全体への参照が妥当 |
| reference-disclosure-needed | Skill 本文から references/* への抽出が必要 |
| split-skill-candidate | Skill 分割を検討すべき責務混在がある |
| command-local-responsibility | Command 固有手順として Command 側に置くべき |
| template-local-responsibility | 固定文言、出力構造として template 側に置くべき |
| script-candidate | 決定的検査として script 化を検討すべき |
| operation-skill-reference | git、gh、worktree など operation Skill 参照が妥当 |
| wrong-skill-reference | 参照先 Skill が用途に合っていない |
| do-not-use-for-conflict | 参照用途が参照 Skill の除外条件に衝突している |
| canonical-name-violation | canonical Skill name ではない参照がある |
| skill-internal-reference-leak | Command が Skill 内部構造に依存している |
| execution-subject-misclassification | 実行主体（command / skill / subagent / harness）の分類が誤っている（command を skill と呼ぶ、`load_skills` に command 名を指定、harness を skill と呼ぶ、subagent を skill と呼ぶ等） |
| gh-direct-invocation-leak | command/skill が Custom Tool `agentdev_gh` 経由であるべき箇所に gh CLI の直接記述を保持している |
| spec-operation-contract-consistency | Custom Tool 操作契約テーブルと操作契約実体の操作集合、操作名、入力、出力が過不足なく一致していない。判定基準は本ファイル「Custom Tool 操作契約整合の判定基準」 |
| skill-frontmatter-name-backtick | SKILL.md frontmatter `name:` 行がバッククォートで囲まれており、YAML スカラー値として不正。バッククォート付き name はディレクトリ名と不一致となるため整合性ルールカタログの skill-name-dir-match ルール違反と併発する可能性が高い。判定基準は本ファイル「SKILL.md frontmatter `name:` バッククォート検出の判定基準」 |
| semantic-duplication | 同一の契約、手順、判定基準が複数の配布物で再定義されている（同一契約再定義抑止の原則違反）。責務分担の定めが許容する重複に合致し正の情報源が明示された場合は対象外。判定基準は本ファイル「意味的診断の判定基準」 |
| semantic-contradiction | Command と Skill 間で工程、状態、責務、停止条件の意味が矛盾している（正規な定義元の原則、同一契約再定義抑止の原則の違反）。判定基準は本ファイル「意味的診断の判定基準」 |
| canonical-definition-deviation | 各責務が正規な定義元（配布 Command / Skill / references / script / harness 側文書 / 要求・決定・仕様文書）に置かれておらず、責務越境が発生している（正規な定義元の原則違反）。判定基準は本ファイル「意味的診断の判定基準」 |
| semantic-contract-missing | 疎結合化、抽象化、縮約により、意味・条件・成果物契約（入力、前提、停止条件、適用境界、出力等）が欠落している（同一契約再定義抑止の原則違反）。判定基準は本ファイル「意味的診断の判定基準」 |

## 実行主体分類誤認の判定基準

### 適用範囲

Command→Skill 参照妥当性診断で、文書内で言及される実行主体（command / skill / subagent / harness）の分類が正確かを診断する。
実行主体の誤認は `load_skills` への誤指定や委譲契約不整合を引き起こすため、本診断観点で検出する。

機械的パターンマッチングによる検出（`load_skills` 誤指定、`/` 先頭識別子の skill 表記）は決定的検査（整合性ルール群）が担う。
本診断はより複雑な文脈依存の誤認（command と skill の混同等）を担う。

### 実行主体の分類

| 分類 | 説明 | 判定方法 |
|---|---|---|
| command | ユーザーまたはプロンプトから実行される命令（`/agentdev/*` 等、実行 command） | 先頭に `/` を持つ、または prompt 内で実行指示として記述される |
| skill | `load_skills` で指定される、モデルが参照する判断補助、実行知識（`agentdev-*`） | `agentdev-*` プレフィックスを持ち、`SKILL.md` を持つ |
| subagent | 委譲機構経由で起動されるエージェント型 | 委譲起動記述の型引数に指定される |
| harness | 外部実行エンジン、プラグイン（外部実行基盤等） | プラグインとして提供される実行エンジン |

### 誤認パターンと診断分類

| 誤認パターン | 例 | 診断分類 |
|---|---|---|
| command を skill と呼ぶ | 実行 command を skill と記述、`load_skills` に command 名を指定 | execution-subject-misclassification |
| harness を skill と呼ぶ | 外部実行基盤を skill と記述 | execution-subject-misclassification |
| subagent を skill と呼ぶ | 実行担当サブエージェントを skill と記述 | execution-subject-misclassification |
| skill を command と呼ぶ | `agentdev-workflow-case-define` を `/agentdev/req-define` と記述 | execution-subject-misclassification |
| skill を subagent と呼ぶ | `agentdev-workflow-case-run` を subagent_type に指定 | execution-subject-misclassification |

### 診断手順

1. **`load_skills` 引数の検査**: `load_skills=["..."]` に指定された各要素について、`/` 先頭形式（実行 command 等）が含まれる場合は誤認確定（command 名が skill 名として指定されている）。`agentdev-*` プレフィックスを持たない識別子が含まれる場合は誤認候補（command 名、harness 名、subagent 名の可能性）として文脈確認をする。`agentdev-*` プレフィックスを持つ場合は skill 名として正当。機械的検出と重複するが、本診断は文脈判断（command 名の既知性、委譲契約上の役割）を含む
2. **委譲起動記述の検査**: 委譲起動記述に指定された subagent 型が `agentdev-*` プレフィックスを持つ場合は誤認候補（skill 名が subagent 型として指定されている可能性）。外部実行基盤提供のエージェント型名は正当
3. **`/` 先頭識別子の skill 表記検査**: 文書中の `/agentdev/*` 等の command 名や実行 command が出現する文脈で、「スキル」「skill」という表記が併用されていないかを確認する。誤認例:「実行 command をスキルとして呼び出す」「実行 command skill」。正しい例:「実行 command を委譲 prompt 内で指定する」
4. **harness 名、subagent 名の skill 表記検査**: 文書中の外部実行基盤（harness）や実行担当サブエージェント（subagent）等の名前が出現する文脈で、「スキル」「skill」という表記が併用されていないかを確認する。誤認例:「外部実行基盤 スキル経由で起動する」「実行担当サブエージェント skill」。正しい例:「外部実行基盤（harness）経由で起動する」
5. **委譲契約の主語一貫性**: 委譲元、委譲先の記述で実行主体の分類が一貫しているかを確認する。例: case-run は command、実行担当サブエージェントは subagent、`agentdev-workflow-case-run` は skill、外部実行基盤は harness。これらの分類が委譲契約記述全体で一貫しているかを検査する

### 出力形式と対象外

検出した誤認は SKILL.md 診断単位節「出力形式」の Finding 形式で報告する。
Classification には `execution-subject-misclassification` を使用する。
Recommended route には `command` / `skill` / `references` のいずれかを提示する（誤認の修正先が command 定義、skill 本文、references のいずれかによる）。

対象外:

- 実行時の動的判定（委譲の実際の起動、`load_skills` の実解決）は本診断の対象外。静的記述の分類正確性のみを検証する。
- 機械的パターンマッチングによる検出は決定的検査（整合性ルール群）が担う。本診断は意味的、文脈的な誤認検出を担う。
- 作成時の確認は `agentdev-authoring` の文章品質観点が担い、診断時の誤認検出は本診断が担う。

## Custom Tool 操作契約整合の判定基準

### 適用範囲

Command/Skill 参照妥当性診断（skill 構造診断）で、Design 側に記載された Custom Tool 操作契約テーブルと、対応する操作契約実体（`agentdev_gh` Custom Tool の操作カタログ定義）のフィールド集合が過不足なく一致することを検証する。
両者は独立ファイルとして維持され（単一情報源化は導入しない）、本診断は両者の不一致を検出事項として報告するのみで、ファイル修正、自動再同期は行わない。

検出の前提: 操作契約テーブルは薄いルーティング入口として手続き名、入力、出力を要約し、操作契約実体は手続きごとに入力、出力、エラー扱い、前提、後続等を検証契約として詳細化する。
両者の手続き集合と主要フィールド（入力、出力）が一致することが整合性の要件である。

### 対象範囲

操作契約テーブル（`## 操作契約` 見出しまたは同等の操作契約テーブル）を含む Design 文書を対象とする。
現在の対象は Custom Tool 操作契約テーブル（対象操作の境界を定めるテーブル）と `agentdev_gh` Custom Tool の操作カタログ定義（GitHub 実装と Local 実装で同一の操作契約）である。
新規に操作契約テーブルを持つ Design 文書が追加された場合、本診断の対象に自動的に含まれる。
Design 領域の文書を走査し、「操作契約」見出しを確認して、対応する操作契約実体が存在するかを確かめる。

操作契約実体は単一ファイルで維持し、標準版、ローカル版の分離は存在しない。

### フィールド対応規則

操作契約テーブルの列と操作契約実体の手続きごとの契約行は、以下のように対応する。

操作契約テーブルの標準構造（薄いルーティング入口としての要約版）:

| 列 | 内容 |
|----|------|
| 手続き | 手続き名（Issue 作成、Issue 本文読込 等） |
| 入力 | 当該手続きの入力概要 |
| 出力 | 当該手続きの出力概要 |

操作契約実体の手続きごとの契約標準構造:

| 行 | 内容 |
|----|------|
| 入力 | 当該手続きの入力詳細 |
| 出力 | 当該手続きの出力詳細 |
| エラー扱い | 失敗条件とエラー分類 |
| 前提 | （任意）実行前に満たすべき条件 |
| 後続 | （任意）実行後に続行すべき手続き |
| 読替先 | （ローカル版のみ）Case ファイル対応セクション |

対応規則:

1. **手続き集合の一致**: 操作契約テーブルの手続き数と操作契約実体に定義される手続き数が一致すること。操作契約実体では I/O 手続きが操作カタログの操作定義として並び、検証等のメタ手続きは独立した検証手順として記載される場合がある。表現形式の違いは手続き集合の不一致とは扱わず、各手続きが操作契約実体内のいずれかの操作定義に存在することを確認する
2. **手続き名の一致**: 操作契約テーブルの手続き名と操作契約実体の対応操作名が 1 対 1 で一致すること（表記ゆれ、過去名の残留がないこと）
3. **入力の一致**: 操作契約テーブルの「入力」列と操作契約実体の該当操作の入力契約が、要約 vs 詳細の粒度差を許容したうえで、必須要素の集合として一致すること
4. **出力の一致**: 操作契約テーブルの「出力」列と操作契約実体の該当操作の出力契約が、同様に要約 vs 詳細の粒度差を許容したうえで、必須要素の集合として一致すること
5. **エラー扱い、前提、後続、読替先の取り扱い**: 操作契約テーブルには含まれない項目である。これらは操作契約実体側の拡張項目として扱い、テーブル側の欠落は不一致としない（要約 vs 詳細の役割分担）

### 診断手順

1. **対象の特定**: Design 領域の文書を走査し、操作契約テーブル見出しを含む Design 文書を特定する
2. **操作契約実体の特定**: Design から参照される操作契約実体（`agentdev_gh` Custom Tool の操作カタログ定義）を特定する。ファイルが存在しない場合は `spec-operation-contract-consistency` 分類で報告する（操作契約実体未配置）
3. **手続き集合の比較**: 両者の手続き名の集合を抽出して比較し、過不足を検出する。テーブル側のみに存在する手続きは操作契約実体への追記漏れ、実体側のみに存在する手続きはテーブル側への追記漏れ
4. **手続き名の表記比較**: 両者の手続き名が完全一致することを確認する。表記ゆれ、過去名の残留を検出する
5. **入力、出力の比較**: 各手続きについて、テーブルの入力列、出力列と操作契約実体の該当操作の入力契約、出力契約を比較する。要約 vs 詳細の粒度差は許容するが、必須要素の欠落、追加を検出する
6. **検出事項の報告**: 検出した不一致を `spec-operation-contract-consistency` 分類で報告する。Recommended route は操作契約実体側（Tool 実装）または操作契約テーブル側（Design 修正）のいずれか（修正先による）

報告例:

```markdown
- Finding: 操作契約テーブルと操作契約実体の操作集合が不一致
- Target: Custom Tool 操作契約テーブル（Design）、操作契約実体（Custom Tool の操作カタログ定義）
- Classification: spec-operation-contract-consistency
- Evidence: 操作契約テーブルに「Issue close」手続きがあるが、操作契約実体に該当手続きの操作定義が存在しない
- Recommended route: 操作契約実体（Custom Tool の操作カタログ定義）
```

### 単一情報源化の禁止と対象外

本診断は操作契約テーブルと操作契約実体の不一致を検出するのみとする。
両者を単一情報源へ統合する生成スクリプト、ビルドステップ、自動同期機構は導入しない。
検出事項は推奨 route として提示し、修正実行は後続処理（ユーザー判断、別 Issue、別 PR）に委ねる。

対象外:

- 操作契約テーブル見出しを持たない Design 文書（操作契約テーブルを持たない command の Design、横断 Design 等）
- 操作契約実体と無関係なスキル内部の整合性（変数名、内部アルゴリズム等）
- 操作契約実体自体の記載内容の正確性（業務要件としての正確性は別途 reviews で担保）
- 操作契約テーブル自体のフォーマット妥当性（Markdown 表の構文、列数等は文章品質診断の対象）

## SKILL.md frontmatter `name:` バッククォート検出の判定基準

### 適用範囲

Command→Skill 参照妥当性診断で、配布物の source 原本（`agentdev-*/SKILL.md`）の frontmatter `name:` 行が YAML スカラー値として不正なバッククォート囲み形式になっているかを検出する。

frontmatter は構造データであり Markdown インラインコード表記の対象外である。
バッククォート囲みの name は harness のスキル名解決を不正にし、名前空間解決の不具合を引き起こす。

### 検出パターン

SKILL.md frontmatter `name:` 行が以下の正規表現に一致する場合を違反とする。

```
^name:\s*`[a-z0-9-]+`\s*$
```

バッククォートで囲まれた name 値。
バッククォートを含む全体が name 値として解釈され、ディレクトリ名（`agentdev-xxx`）と不一致となる。

正常形式（非違反）は以下の正規表現に一致する。

```
^name:\s*[a-z0-9-]+\s*$
```

### 診断手順

1. **スキャン対象の限定**: 本検出の対象は配布物の source 原本（`agentdev-*/SKILL.md`）の frontmatter（先頭 `---` で始まる最初のブロック）のみ。対象外: ローカル版実装の別系統ディレクトリ、投影先ディレクトリ（原本修正で自動反映される）、frontmatter 以外の Markdown 本文（コードブロック内テンプレート例示等）
2. **frontmatter `name:` 行の抽出**: 各 SKILL.md の frontmatter ブロックの `name:` 行を抽出する。frontmatter の外にある `name:` 行は対象外
3. **バッククォート囲みの判定**: 抽出した `name:` 行が検出パターンの正規表現に一致するかを判定する。一致した場合を違反とする
4. **skill-name-dir-match 整合性ルールとの協調**: バッククォート付き name はディレクトリ名と不一致となるため、skill-name-dir-match 整合性ルール（name とディレクトリ名の一致検出をする決定的検査）違反を併発する。本検出はバッククォート囲みそのものを違反候補として検出し、skill-name-dir-match は name/dir 不一致を検出する。両者は同じ根本原因（frontmatter name のバッククォート誤付与）から派生する異なる観点の検出であり、併発を前提とする。検出時は両方の違反を併記し、推奨経路を一本化する

### 推奨経路と対象外

検出した違反に対し、ファイル修正は行わず以下を推奨 route として提示する（検出のみで修正は実施しない）。

- **推奨 route**: `skill`
- **推奨修正**: 該当 SKILL.md の frontmatter `name:` 行からバッククォートを除去し、ディレクトリ名と一致する YAML スカラー値形式に修正する

対象外:

- frontmatter の他フィールド（`description:` 等）へのバッククォート付与は本検出の対象外。`description:` 値は自由記述可能な文字列であり、バッククォート囲みが YAML 構文違反にならないため
- Markdown 本文のバッククォート使用は用語政策の識別子基準（識別子と散文普通名詞の区別）で扱う
- 機械的検出の実装（lint スクリプト等）は本診断の対象外。本基準は検出基準を定義し、実装は決定的検査側とする

## 意味的診断の判定基準

### 適用範囲

Command→Skill 参照妥当性診断で、Command/Skill/Template/Script 定義間の意味的整合性を横断的に検出する。
各観点は正規な定義元の原則および同一契約再定義抑止の原則に照らして検出する。

従来の構造・参照の妥当性検査（USE FOR 照合、Skill 分割候補、実行主体分類、frontmatter 整合等）と互补関係にあり、本観点は意味段階の重複、矛盾、責務越境、契約欠落を担う。

### 根拠原則

**正規な定義元の原則**: 配布物種別間で責務ごとに正規な定義元を指定する原則。
正規な定義元の候補は配布 Command / Skill / references / script / harness 側文書 / 要求・決定・仕様文書のいずれかであり、責務ごとに最も安定した最小の定義元を正規とする。
詳細な責務分担マッピングはプロデューサ側の責務分担の定めが所有する（概念名による参照。本基準はマッピングを複製しない）。
本原則は Command/Skill/Template/Script 責任分界の適用条件の精緻化である。

**同一契約再定義抑止の原則**: 同一の契約、手順、判定基準を複数の配布物で再定義しない原則。
参照元は正規な定義元の再記述ではなく、参照先への参照と差分のみを保持する。
例外として、責務分担の定めが許容する重複基準（SKILL ↔ command 同一ルール等）に該当する場合は、正の情報源を明示した上で重複を認める。

### 意味的重複

同一の契約、手順、判定基準が複数の配布物で再定義されている箇所の検出。
同一契約再定義抑止の原則に照らして検出する。

判定基準:

- 複数ファイルで同一の手続き契約（入力、出力、エラー扱い、前提、後続）が重複定義されている
- 複数ファイルで同一の判定ルール、閾値、分類基準、名前付け規則が再定義されている
- 複数ファイルで同一の操作手順（git / gh / worktree 等の安全手順）が重複している
- 参照元が正規な定義元への参照と差分を保持せず、本体を再記述している

例外: 責務分担の定めが許容する重複に該当し、正の情報源が明示されている場合は対象外（後述「重複許容例外」）。

診断分類: `semantic-duplication`

### 意味的矛盾

Command と Skill 間で工程、状態、責務、停止条件の意味が矛盾している検出。
正規な定義元の原則および同一契約再定義抑止の原則に照らして検出する。

判定基準:

- 同一の手続き名に対する入力・出力・停止条件が Command と Skill 間で異なる
- 同一の状態名（Phase、Step、Result 型等）が異なる意味で使われている
- 同一の責務に対する責任主体が複数配布物で矛盾する（例: Command が自前実装を前提とするが、Skill が委譲を前提とする）
- 委譲契約の境界（何を委譲し、何を残すか）が Command と Skill 間で食い違う
- 停止条件、失敗時の扱い、リトライ境界が Command と Skill で矛盾する

診断分類: `semantic-contradiction`

### 正規な定義元からの逸脱

各責務が責務分担の定めに照らして正規な定義元に置かれているかの検出。
正規な定義元の原則に照らして検出する。

判定基準:

- 配布 Command に Skill 側が持つべき判断基準、分類、プロトコルが記述されている（責務越境）
- Skill 本文に特定 Command の手順、Phase 名、Step 番号、局所導線が記述されている（責務越境）
- Template にロジック、分岐、判定が含まれ、Script または Skill の責務を越境している
- Script に宣言的ルール、判断基準、再利用可能なプロトコルが含まれ、Skill の責務を越境している
- 要求・決定・仕様文書で正規化されるべき内容が配布物に再定義されている
- harness 側の責務（外部実行基盤の実行制御等）が配布 Command / Skill に越境している

診断分類: `canonical-definition-deviation`

### セマンティクス欠落

疎結合化、抽象化、縮約により、意味、条件、成果物契約が欠落している検出。
同一契約再定義抑止の原則に照らして検出する。

判定基準:

- 委譲先への参照があるが、受け渡すべき入力・前提・停止条件の記述が欠落している
- Skill が `USE FOR` / `DO NOT USE FOR` を持たず、適用境界が不明確
- references への参照があるが、参照元で前提とする文脈が説明されていない
- 抽象化、共通化により、元の意味・条件・成果物契約の一部が失われている
- 委譲契約で結果状態（success / blocked / failed 等）の定義が欠落している
- 公開契約（公開目的、入力、出力、停止条件、永続成果物、委譲接続点）の一部が欠落している

診断分類: `semantic-contract-missing`

### 重複許容例外

責務分担の定めが許容する重複基準に該当する場合、正の情報源を明示した上で重複を認める（同一契約再定義抑止の原則の例外）。重複を許容できるのは次のいずれかの場合である:

- SKILL と command の両方の利用者が独立して参照する場合（実行者と参照者が異なる文脈で同じルールを必要とする）
- 片方の削除でもう片方が参照不能になる場合（参照先の記載削除で利用者がルールを見失う等）

上記に該当しない重複は重複を解消し、正の情報源への一方向参照へ切り替える。重複を許容する場合、正の情報源を一方に固定して明示し、正の情報源の変更時は同期側の更新を必須項目として扱う。

本診断では該当する場合でも以下を確認する:

- 重複が許容条件に合致すること（SKILL ↔ command 同一ルール等、責務分担の定めが許容する範囲）
- 正の情報源が明示されていること（どちらを正とし、どちらを差分として扱うかの明示）
- 差分（あるいは意図的同一である旨）が記述されていること

許容条件に合致しない重複、正の情報源が明示されていない重複は `semantic-duplication` として報告する。

### 出力形式と対象外

検出した事項は SKILL.md「出力形式」の Finding 形式で報告する（対象・観点・分類・根拠・推奨経路）。
Classification には各診断分類（`semantic-duplication` / `semantic-contradiction` / `canonical-definition-deviation` / `semantic-contract-missing`）を使用する。
Recommended route には対象配布物の種別と修正方向を提示する。

報告例:

```markdown
- Finding: Issue 作成操作の契約が操作契約実体と別 Skill で重複定義されている
- Target: 配布スキル知識の `**/*.md`
- Perspective: 意味的重複
- Classification: semantic-duplication
- Evidence: 入力（Issue 番号、本文）と出力（Issue URL）が操作契約テーブルと同一だが、正の情報源が明示されていない。同一契約再定義抑止の原則の重複許容例外に合致しない
- Recommended route: references
```

```markdown
- Finding: Skill 本文に case-open 固有の Phase 名が記述され、Command 固有手順が越境している
- Target: 配布スキル知識の SKILL.md
- Perspective: 正規な定義元からの逸脱
- Classification: canonical-definition-deviation
- Evidence: SKILL.md の手順節に case-open の特定 Phase の Command 固有記述がある。正規な定義元の原則に照らし、当該手順は case-open Command が正規な定義元
- Recommended route: command
```

対象外:

- 機械的パターンマッチングによる検出（`load_skills` 誤指定、`/` 先頭識別子表記等）は決定的検査（整合性ルール群）が担う。本観点は意味的・文脈的な検出を担う。
- Custom Tool 操作契約テーブルと操作契約実体のフィールド一致性は別観点（本ファイル「Custom Tool 操作契約整合の判定基準」）が担う。本観点は意味段階の重複・矛盾・越境・欠落に限定し、SPEC と操作契約実体間のフィールド単位の突合は含まない。
- 配布物の Markdown 構文健全性、frontmatter 構文は別観点（配布物 frontmatter 構文健全性等）が担う。
- 公開契約の維持（横断是正の前後で公開目的・入力・出力・停止条件等を維持すること）は公開契約維持原則が担う。本観点は静的記述の意味整合性に限定し、是正作業の前後比較は含まない。
- 横断評価の対象範囲の網羅（全配布 Command/Skill を対象とすること）は横断評価対象範囲網羅原則が担う。本観点は個別の検出基準を扱う。

## 意味的診断の手順と誤認パターン

### 診断手順

1. **対象配布物の特定**: `.opencode/commands/agentdev/`、`.agents/skills/agentdev-*/` 配下の配布物を対象とする。関連する template / reference / script も必要に応じて含める。ローカル版実装の Tool は別系統として扱うが、標準版との契約一致性を確認する場合は対象に含める
2. **意味的重複の検出**: 複数配布物を横断し、同一の契約・手順・判定基準の重複を探す。検出時は重複している契約・手順・判定基準の特定（入力、出力、エラー扱い、前提、後続等）、正規な定義元の候補の特定、重複許容基準への合致性と正の情報源の明示を確認する
3. **意味的矛盾の検出**: Command と参照先 Skill の対応箇所を突き合わせ、工程・状態・責務・停止条件の意味差異を検出する。委譲契約記述の一致性、結果状態の定義一致性、失敗時の扱いの一貫性を確認する
4. **正規な定義元からの逸脱の検出**: 各配布物の記述が責務分担の定めに照らして正規な定義元に置かれているかを確認する。責務越境（Command に Skill 要素、Skill に Command 固有手順、Template / Script の責務越境等）を検出する
5. **セマンティクス欠落の検出**: 参照・委譲・抽象化の箇所で、必要な契約要素（入力・前提・停止条件・適用境界・出力等）が欠落していないかを確認する。公開契約の網羅性を確認する
6. **検出事項の報告**: 検出した事項を各診断分類で報告する。Recommended route は対象配布物の種別（`command` / `skill` / `references` / `template` / `script`）と修正方向（正規な定義元への移送、差分への置換、欠落契約の補充等）による

### 誤認パターンと診断分類

| 検出パターン | 例 | 診断分類 |
|---|---|---|
| 手続き契約の重複定義 | 複数 Skill で「Issue 作成」手続きの入力・出力・エラー扱いが重複し、正の情報源が明示されていない | semantic-duplication |
| 判定基準の重複 | 複数ファイルで同一の名前付け規則、分類閾値が再定義されている | semantic-duplication |
| 操作手順の重複 | 複数 Skill で同一の git / gh 安全手順が再記述されている（operation Skill への参照で足りる） | semantic-duplication |
| 状態名の意味矛盾 | Command の `completed` 状態と Skill の `completed` 状態が異なる結果を意味する | semantic-contradiction |
| 委譲境界の食い違い | Command が委譲すると主張する処理を Skill 側が受け持っていない、あるいはその逆 | semantic-contradiction |
| 停止条件の矛盾 | Command は `failed` で即停止するが、Skill は `failed` 後のリカバリを前提とする | semantic-contradiction |
| Command に Skill 要素越境 | 配布 Command に複数 Command で再利用される判断基準・分類が埋め込まれている | canonical-definition-deviation |
| Skill に Command 固有手順越境 | Skill 本文に特定 Command の Phase 名・Step 番号が記述されている | canonical-definition-deviation |
| Template にロジック越境 | Template に分岐・判定が含まれ、Script または Skill の責務を越境している | canonical-definition-deviation |
| Script に宣言ルール越境 | Script に再利用可能な宣言的ルール・判断基準が含まれ、Skill の責務を越境している | canonical-definition-deviation |
| 要求・決定・仕様内容の配布物再定義 | 要求文書で正規化されるべき契約・分類が配布物に再定義されている | canonical-definition-deviation |
| 参照の前提欠落 | references への参照があるが参照元で前提文脈が記述されない | semantic-contract-missing |
| 適用境界不明確 | Skill が `USE FOR` / `DO NOT USE FOR` を持たず、適用境界が不明確 | semantic-contract-missing |
| 結果状態の定義欠落 | 委譲契約で success / blocked / failed 等の結果状態が定義されていない | semantic-contract-missing |
| 公開契約の一部欠落 | 公開目的、入力、出力、停止条件、永続成果物、委譲接続点のいずれかが欠落 | semantic-contract-missing |
