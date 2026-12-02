# 設計原則

本ファイルは `agentdev-skill-authoring` SKILL.md の補助資料であり、SKILL.md 本文に圧縮して記載するとエントリポイントとしての役割を損なう設計原則の詳細（簡潔さ、自由度、トークン予算管理、行数ガバナンス、抽出ルール、命名規則、参照記述ルール）を扱う。
description 記述、トリガー設計、複雑度分類、段階的開示の詳細は `references/triggers-and-disclosure.md`、配置判断フローとスキル粒度の詳細は `references/placement-and-granularity.md` を参照する。

## 目次

- [簡潔さを優先する](#簡潔さを優先する)
- [自由度](#自由度)
- [トークン予算管理](#トークン予算管理)
- [行数ガバナンス](#行数ガバナンス)
- [命名規則](#命名規則)
- [参照記述ルール](#参照記述ルール)

関連参照: [triggers-and-disclosure.md](triggers-and-disclosure.md)（description 記述、トリガー設計、複雑度分類、段階的開示）、[placement-and-granularity.md](placement-and-granularity.md)（配置判断フロー、スキル粒度と参照妥当性）

## 簡潔さを優先する

コンテキストウィンドウは共有リソース。LLMが既に知っていることの説明は省く:

**Good**（不要な説明を省略）:
````markdown
## Git Commit

Analyze staged changes and generate a commit message:

```bash
git diff --cached --stat
```

Follow Conventional Commits format.
````

**Bad**（既知の概念を説明）:
```markdown
Git is a version control system that tracks changes in source code.
Commits are snapshots of your repository at a point in time...
```

## 自由度

タスクの脆さと変動性に合わせて指示の具体的レベルを調整する:

| 自由度 | いつ使う | 例 |
|---|---|---|
| **High** | 複数の有効なアプローチが存在、文脈依存の判断 | コードレビュー、分析タスク |
| **Medium** | 推奨パターンはあるが変動OK | 設定可能なテンプレート |
| **Low** | 操作が脆くエラーが出やすい、一貫性が重要 | DB マイグレーション、デプロイ手順 |

## トークン予算管理

コンテキストウィンドウは有限リソース。定量的な予算管理で品質を担保:

| 指標 | 上限 | 根拠 |
|---|---|---|
| **SKILL.md 行数** | ≤250行 | トリガー時に全文がコンテキストに読み込まれる。機械検査（ir-file-size・YAML Frontmatter 込み総行数・references/ 除外）の上限と同一の値 |
| **指示トークン数** | <5,000 tokens | 1スキルが占めるコンテキストの適正規模 |
| **参照ファイル** | 無制限（漸進的読み込み） | 必要時のみ読み込まれるため影響は限定的 |

トークン数の見積もり: 英語は約4文字≈1 token、日本語は約1.5文字≈1 token。
実測推奨。
予算超過の兆候: 200行超で分割検討、同セクション反復参照は統合、未アクセスファイルは削除検討。

## 行数ガバナンス

SKILL.md の行数が **250行を超過** した場合、`references/` サブディレクトリへの抽出が **必須** となる。
行数は形式基準であり、知識の局所集中の緩和を本旨とする。
機械検査（ir-file-size）が YAML Frontmatter 込みの総行数で 250 行超過を違反として検出し、`references/**/*.md` は判定対象から除外する。骨格（制御フロー本体）の目標は 150〜200 行である。

| 行数 | 判定 | アクション |
|---|---|---|
| ≤200行 | 適正 | なし（骨格目標内） |
| 201〜250行 | 抽出検討 | 独立した関心事を `references/` に移動する計画を立案 |
| >250行 | 必須抽出 | SKILL.md を概要、ナビゲーションに絞り、詳細を `references/` に切り出し（ir-file-size 違反） |

**抽出ルール**:

1. SKILL.md は概要、判断基準、ナビゲーションのみを保持する
2. 詳細な手順、判定表、具体例は `references/` に移動する
3. SKILL.md から `references/` への参照深度は **1階層** まで
4. 抽出後の SKILL.md は 150〜200行を目標とする
5. `references/` に抽出したファイルが 100行を超える場合は目次を付ける

**抽出対象の優先順位**:

1. 大きなコード例、テンプレート例 → `references/{topic}-examples.md`
2. 詳細な判定表、分類表 → `references/{topic}-standards.md`
3. ワークフローの詳細手順 → `references/{topic}-workflow.md`
4. 開発プロセスの詳細 → `references/{topic}-process.md`

## 命名規則

**動名詞形（gerund form）** を推奨。実行する活動を明確に示す:

- ✓ `processing-pdfs`, `analyzing-spreadsheets`, `testing-code`
- ✓ `pdf-processing`, `spreadsheet-analysis`（名詞句も可）
- ✗ `helper`, `utils`, `tools`（曖昧すぎる）
- ✗ `anthropic-helper`, `claude-tools`（予約語を含む）

ルール: 小文字、数字、ハイフンのみ。
最大64文字。

## 参照記述ルール

### command → skill 参照の原則

1. **実在パス明記**: command から template/ reference/ script を参照する場合、実在するリポジトリルート相対パスを明記すること
2. **自然言語ラベル参照禁止**: `workflow classification`、`Issue 生成プロトコル` 等の自然言語ラベルだけでファイルを推測させる参照を禁止する。参照先が必要な場合は skill 名、`SKILL.md`、または実在する path を明記すること
3. **skill 内部構造参照禁止**: command は他 skill 内部の protocol 名、Step 名、Section 名、見出し名を参照しないこと。skill を参照する場合は skill 名（`agentdev-*`）までとすること
4. **command 固有 Step 番号の skill 側保持禁止**: skill は command 固有の Step 番号、Phase 名を一次情報として保持しないこと。概念名を使用すること

### skill → command 参照の原則

1. **概念名使用**: skill は command の Step 番号、Phase 名を参照せず、概念名（処理名）を使用すること
2. **例**: `case-run Step 10` → `Design 更新時`、`case-close Step 8` → `完了時`

### 配布物 reference の規範参照原則

配布物（skill 本文、references）から REQ、Decision、Design 等の正規成果物を参照するときの記述原則である。
正規成果物の ID は恒久契約側（docs/ 配下）で解決される識別子であり、配布物の runtime では解決されない。
ID を配布物本文へ直書きすると、配布依存境界検査（配布物本文の具体参照禁止）や runtime 未解決参照検出の違反として検出される。

1. **実 ID 直書き禁止**: 正規成果物の発番済み ID を配布物本文に直書きしない。恒久契約側（docs/ 配下）での ID 参照は正規の用途であり、この制約の対象外である
2. **宣言フィールド名・概念名で参照する**: 参照先は、frontmatter 等の宣言フィールド名（例: `related_reqs`）または概念名（処理名、契約名、責務名）で示す
3. **例示は fence + プレースホルダ**: 概念名だけでは位置を示せない契約の委任参照は、プレースホルダ形式（REQ-{NNNN}-{NNN} 等）で書く。ID の表記形式自体を例示するときは、fenced code block 内に置く。テンプレートラッパ形式は機械検査の具体 ID 検出対象外である

   ```text
   REQ-{NNNN}-{NNN}
   ```

4. **背景明記**: 指針を記述する節には、直書きが違反検出される仕組みの背景を付記する。執筆者が指針と検出機構の関係を本文から追跡できるようにするためである

### See Also 記述規約

`See Also` セクションは関連 skill の**補助的な発見導線**として機能する。

**配置場所**: SKILL.md 末尾。

**記述ルール**:
- 関連 skill 名と簡潔な説明（発見導線としての文脈）を記述
- **実行判断材料を含めない**: 委譲先の条件、責務境界、禁止条件、停止条件は See Also ではなく本文（`USE FOR`、`DO NOT USE FOR`、責務境界セクション、該当ルール本文）に記述する
- **DO NOT USE FOR との重複を避ける**: DO NOT USE FOR に既に記載されている委譲先、禁止条件を See Also に重複して記述しない
- **別 SSoT 管理対象を含めない**: 全コマンド一覧等は skill 内に保持せず、該当する README 等を参照する

**OK**: `- **agentdev-req-analysis**: 要件分析手法`（発見導線）
**NG**: `- **agentdev-gh**: gh オプションの運用詳細`（実行判断材料）
