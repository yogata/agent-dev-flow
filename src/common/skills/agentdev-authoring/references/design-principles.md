# 参照記述規則と See Also 記述規約

本ファイルは `agentdev-authoring` SKILL.md の補助資料であり、配布成果物の参照記述規則（command→skill、skill→command、規範参照）と See Also 記述規約の詳細を扱う。

## command → skill 参照の原則

1. **実在パス明記**: command から template/ reference/ script を参照する場合、実在するリポジトリルート相対パスを明記すること
2. **自然言語ラベル参照禁止**: `workflow classification`、`Issue 生成プロトコル` 等の自然言語ラベルだけでファイルを推測させる参照を禁止する。参照先が必要な場合は skill 名、`SKILL.md`、または実在する path を明記すること
3. **skill 内部構造参照禁止**: command は他 skill 内部の protocol 名、Step 名、Section 名、見出し名を参照しないこと。skill を参照する場合は skill 名（`agentdev-*`）までとすること
4. **command 固有 Step 番号の skill 側保持禁止**: skill は command 固有の Step 番号、Phase 名を一次情報として保持しないこと。概念名を使用すること

## skill → command 参照の原則

1. **概念名使用**: skill は command の Step 番号、Phase 名を参照せず、概念名（処理名）を使用すること
2. **例**: `case-run Step 10` → `Design 更新時`、`case-close Step 8` → `完了時`

## 配布物 reference の規範参照原則

配布物（skill 本文、references）から REQ、Decision、Design 等の正規成果物を参照するときの記述原則である。
正規成果物の ID は恒久契約側の正規成果物で解決される識別子であり、配布物の runtime では解決されない。
ID を配布物本文へ直書きすると、配布依存境界検査（配布物本文の具体参照禁止）や runtime 未解決参照検出の違反として検出される。

1. **実 ID 直書き禁止**: 正規成果物の発番済み ID を配布物本文に直書きしない。恒久契約側の正規成果物での ID 参照は正規の用途であり、この制約の対象外である
2. **宣言フィールド名・概念名で参照する**: 参照先は、frontmatter 等の宣言フィールド名（例: `related_reqs`）または概念名（処理名、契約名、責務名）で示す
3. **例示は fence + プレースホルダ**: 概念名だけでは位置を示せない契約の委任参照は、プレースホルダ形式で書く。ID の表記形式自体を例示するときは、fenced code block 内に置く。テンプレートラッパ形式は機械検査の具体 ID 検出対象外である

   ```text
   REQ-{NNNN}-{NNN}
   ```

4. **背景明記**: 指針を記述する節には、直書きが違反検出される仕組みの背景を付記する。執筆者が指針と検出機構の関係を本文から追跡できるようにするためである
5. **他 skill の references/ 内部へのパスは書かない**: SKILL.md や references から他の skill を参照するときは、skill 名と責務名で示し、必要な references の読込判断は参照先の skill に委ねる。skill 自身が自分の `references/` を案内する形式は制限対象外とする

## See Also 記述規約

`See Also` セクションは関連 skill の**補助的な発見導線**として機能する。

**配置場所**: SKILL.md 末尾。

**記述ルール**:
- 関連 skill 名と簡潔な説明（発見導線としての文脈）を記述
- **実行判断材料を含めない**: 委譲先の条件、責務境界、禁止条件、停止条件は See Also ではなく本文（責務境界セクション、該当ルール本文、description の使用条件）に記述する
- **description 使用条件との重複を避ける**: description に既に記載されている委譲先、除外条件を See Also に重複して記述しない
- **別 SSoT 管理対象を含めない**: 全コマンド一覧等は skill 内に保持せず、該当する README 等を参照する

**OK**: `- **agentdev-workflow-case-define**: 要件分析手法`（発見導線）
**NG**: `- **agentdev-gh**: gh オプションの運用詳細`（実行判断材料）
