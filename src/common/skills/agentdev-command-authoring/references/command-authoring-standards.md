# コマンド作成標準（Command Authoring Standards）

Command定義（`.opencode/commands/`）の行数目安、Steps数目安、書いてよい/書くべきでない内容、Content vs Reference 分割ガイドを定義する。
Review Checklist と検査観点展開基準は `references/review-checklist.md`、委譲と置換の標準は `references/delegation-standards.md`、後方互換性と実行時パスの規約は `references/compat-and-runtime-path.md` を参照する。

## 目次

- 行数目安
- Steps 数目安
- Step 表記規則
- Token 基準
- 書いてよい内容
- 書くべきでない内容
- Content vs Reference 分割ガイド

関連参照: [review-checklist.md](review-checklist.md)（Review Checklist、検査観点展開基準）、[delegation-standards.md](delegation-standards.md)（委譲定義最小構成、delegated_check、中間成果基準、verbatim 置換方針、他 Skill 参照境界）、[compat-and-runtime-path.md](compat-and-runtime-path.md)（後方互換性維持の設計原則、実行時パス規約）

## 行数目安

| 行数 | 判定 | アクション |
|------|------|-----------|
| ≤150行 | ✅ 目標 | なし |
| 151〜200行 | ⚠️ 分割検討 | Skill reference/ Script への切り出しを評価 |
| 201〜250行 | 🔶 分割推奨 | 具体的な切り出し計画を立案 |
| >250行 | ❌ 必須抽出 | orchestration skill/ reference/ script への切り出しが必須（ir-file-size による機械検査違反。YAML Frontmatter 込み総行数 250 行超過） |

### カウント対象

- frontmatter（`---`で囲まれた部分）を含む
- 空行を含む
- コードブロック内の行を含む

### 除外対象

- YAML frontmatter の `description` は必須フィールドとして扱い、行数削減のために削除しない
- dev メタデータは frontmatter に記述禁止

## Steps 数目安

| Steps数 | 判定 | アクション |
|---------|------|-----------|
| 5〜12個 | ✅ 適正 | なし |
| 13〜15個 | ⚠️ 検討 | 複数Stepを1つに統合できるか評価 |
| >15個 | ❌ 分割 | Skill参照、Script化で削減 |

### Step の粒度

1 Step = 1つの明確な操作単位。以下のいずれかに該当すること:

- ファイルの読み書き
- 外部コマンドの実行（gh, git等）
- ユーザーへの確認
- 条件分岐の境界（if/elseの分岐点）
- Skillの参照

### 統合可能なStepの例

```markdown
# Bad：細かすぎる
1. REQファイルを検索する
2. REQファイルを読み込む
3. REQファイルの内容を解析する

# Good：1 Stepに統合
1. REQファイルを読み込み、要件を抽出する（skill参照）
```

## Step 表記規則

Command の最上位 Step は整数のみで表記する。
小数 Step と英字サブステップは使用しない。

| 表記 | 判定 | 用途 |
|---|---|---|
| `Step 1` | OK | 最上位 Step |
| `Step 10` | OK | 最上位 Step |
| `Step 10-1` | OK | サブステップ |
| `Step 10-2` | OK | サブステップ |
| `Step 10.5` | NG | 小数 Step は禁止 |
| `Step 10a` | NG | 英字サブステップは禁止 |

### サブステップの使用条件

サブステップは、親 Step 内の局所的な確認、VERIFY、分岐を表す場合に限り `N-M` 形式で使用できる。
独立した進行判断、保存、Issue/ PR 更新、commit、push、ユーザー確認を伴う処理は最上位 Step へ昇格する。

### 既存 Step 追加時の扱い

既存 Step の間に処理を追加する場合も、英字や小数で差し込まない。
近接 Step の統合または後続 Step の再番号付けにより、最上位 Step を整数のみで維持する。

## Token 基準

行数目安を補完する token 概算基準。
行数目安は残置し、token 基準を補完情報として扱う。

### Token 概算ルール

- 概算式: `chars / 4`
- 日本語テキストは実際の token より過小に概算されるが、この誤差は許容する

### Command token 基準

| Token 数 | 判定 | アクション |
|----------|------|-----------|
| <3,500tk | ✅ 目標 | なし |
| 3,500〜5,000tk | ⚠️ 縮小推奨 | 理由を明示した上で維持可 |
| >5,000tk | ❌ 必須検討 | 分割、共通化による削減が必須 |

### SKILL.md token 基準

| Token 数 | 判定 | アクション |
|----------|------|-----------|
| <5,000tk | ✅ 目標 | なし |
| 5,000〜8,000tk | ⚠️ 縮小推奨 | 理由を明記した上で維持可 |
| >8,000tk | ❌ 必須検討 | references/ への分割が必須 |

### Token 削減手法

| 手法 | 説明 | 適用基準 |
|------|------|---------|
| 同型分岐の共通化 | 個別 step への重複記述ではなく、共通手順 + 差分表で表現する | 同じ構造の分岐が2箇所以上 |
| 表現の削減 | セマンティクス不変で、理由説明の過多、例の過多、強制条件表現の反復、長文表現を削減する | 同一意図の反復表現あり |
| セマンティクス維持確認 | 薄型化後にセマンティクス維持の確認メモを残す。薄型化はセマンティクスを維持して行うこと | 全 token 削減作業 |

### 本文圧縮・機械的リライト前の固定トークン確認

薄型化で本文圧縮または機械的リライトを実施する前に、当該ファイルを参照する `*.test.ts` を grep し、期待値に埋め込まれた固定トークン（原文断片）の有無を確認する。

固定トークンが存在する場合は、先に当該テストの期待値を更新してから圧縮・リライトを行う。
構造変更を伴う PR の完了条件には、当該構造を固定する契約テストの期待値更新を明示的に含める。

### before/after 報告形式

token 削減の成果は以下の3区分で報告する:

| 区分 | 対象 |
|------|------|
| command-main | command 定義ファイル（`.opencode/commands/agentdev/*.md`） |
| skill-main | SKILL.md 本体 |
| skill-support | references/、templates/、scripts/ |

## 書いてよい内容

Commandに記述してよい内容:

- **Input**: ユーザーから受け取る引数、ファイルパス、Issue番号等
- **Output**: Command完了時に生成される成果物
- **Guardrails**: 実行前の前提条件チェック、禁止事項
- **Steps**: 高レベルな実行手順（5〜12個）
- **ユーザー確認ポイント**: 実行中の確認、選択の提示
- **使用するSkill一覧**: Steps内で参照するSkill名（本文内の宣言としてのみ記載）
- **成果物の読み書き対象**: ファイルパス、Issue/PR番号
- **Command固有の制約**: 特定Commandにのみ適用される前提、制限
- **完了報告フォーマット**: 出力の構造定義（Skill参照も可）

## 書くべきでない内容

Commandから切り出すべき内容:

| 内容 | 移動先 | 理由 |
|------|--------|------|
| 詳細な判定表、分類表 | Skillの`references/` | 再利用可能な知識 |
| 状態遷移図、状態機械 | Orchestration skill | 大きな状態管理 |
| 再開ポイント検出ロジック | Orchestration skill | 複雑な制御フロー |
| CI loop、Wave scheduling | Orchestration skill | 継続的実行制御 |
| サブエージェント protocol | Orchestration skill | 通信プロトコル定義 |
| テンプレート選定ルールの詳細 | Skill | 判断基準 |
| スキーマ定義（JSON/YAML） | Skillの`references/` | 構造定義 |
| 決定的な変換、検証、生成 | Script | テスト可能な処理 |
| フォーマッティング処理 | Script | 純粋関数 |
| 共通安全手順の詳細 | Capability Skill / Custom Tool（`agentdev_gh` 等） | 再利用 |

## Content vs Reference 分割ガイド

Commandの肥大化を防ぐため、内容と参照先を適切に分割する。

### 分割の判断基準

| 観点 | Commandに残す | Skill reference に移す |
|------|---------------|----------------------|
| 再利用性 | そのCommand固有 | 複数Commandで使用 |
| 変更頻度 | Commandと同頻度 | 独立して変更される |
| 行数 | 10行以内の記述 | 10行超の詳細 |
| 性質 | 手続き的指示 | 宣言的知識 |

### 分割パターン

```
command.md                    # 薄いdispatcher（≤100行）
├── Input / Output / Steps
└── Guardrails

skill-a/
├── SKILL.md                  # 基本原則・判断基準
└── references/
    └── detail.md             # 詳細な判定表・分類表
```

## 参照

- **artifact-contracts.md**: Command/ Skill/ Template/ Script の責務境界定義
- **Command/Skill/Template/Script責任分界の正式定義**: Command/ Skill/ Template/ Script の責務境界定義
- **agentdev-skill-authoring**: Skill品質基準

