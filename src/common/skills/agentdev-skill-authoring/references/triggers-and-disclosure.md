# description とトリガー、複雑度、段階的開示

本ファイルは `agentdev-skill-authoring` SKILL.md の補助資料であり、design-principles.md から分割された description 記述、トリガー設計、複雑度分類、段階的開示の詳細を扱う。
設計原則と参照記述ルールは `references/design-principles.md`、配置判断と粒度の詳細は `references/placement-and-granularity.md` を参照する。
## 効果的な description の記述

description は **3人称** で書く（システムプロンプトに注入されるため）。
何をするか + いつ使うかの両方を含める。
100+のスキルから正しいものを選ぶために十分な詳細が必要。
descriptionはスキル選択の要。

### トリガー表記規約（USE FOR/ DO NOT USE FOR）

`USE FOR:`/ `DO NOT USE FOR:` は skill description 内に **必須** で記述する。

**配置場所**: frontmatter の `description` フィールド内。

**フォーマット**:
- `USE FOR:` の後にカンマ区切りで適用場面を列挙（インライン）
- `DO NOT USE FOR:` の後にカンマ区切りで除外場面を列挙
- 両方とも記述することが推奨。`WHEN:` 形式も可
- description 全体は3人称、事実ベースで記述する

**スコープ境界の明確化**:
- Positive trigger は **具体的な操作、場面** を示す（抽象概念は避ける）
- Negative trigger は **隣接スキルの領域** を除外する
- trigger 数は 3〜7個が適正

## トリガー設計

description内に `USE FOR:`/ `DO NOT USE FOR:` を埋め込む。
agentskills.ioのde facto標準。
`WHEN:` も可（Microsoft sensei形式）。

```yaml
# Good：トリガー明示付き
description: Manages git worktree creation, switching, and cleanup based on branch names. USE FOR: creating worktrees, switching between branches, cleaning up completed worktrees. DO NOT USE FOR: basic git operations like commit/push/pull.

# Bad：曖昧で選択精度が低い
description: Helps with documents
```

トリガー設計のポイント:
- **Positive triggers** (`USE FOR:`): エージェントがこのスキルを選ぶべき場面を列挙
- **Negative triggers** (`DO NOT USE FOR:`): 誤選択を防ぐ除外条件を明記
- トリガーはdescriptionテキスト内に記述（frontmatterの別フィールドにはしない）

## 複雑度分類

3段階の複雑度に応じて構造とトークン予算を調整する:

| 複雑度 | 基準 | SKILL.md行数 | 構造 | トークン予算 |
|---|---|---|---|---|
| **simple** | 単一関心、<200行 | <200行 | SKILL.mdのみ | <2,000 tokens |
| **moderate** | 複数関心、参照ファイル必要 | 200-250行 | SKILL.md + 1-2参照ファイル | 2,000-4,000 tokens |
| **detailed** | 複雑なワークフロー、ドメイン別モジュール | 250行上限（機械検査値。骨格は 150〜200 行目標で references/ 抽出） | SKILL.md + references/ ディレクトリ | 4,000-5,000 tokens |

デフォルトは **simple**（200行以内が最善）。
複数の独立した関心事があれば **moderate**。
ドメイン横断で複数モジュールが必要な場合のみ **detailed**。
250 行超過は機械検査（ir-file-size）で違反となるため、detailed でも SKILL.md 本体は 250 行以内に収め references/ へ抽出する。

## 段階的開示

SKILL.md は目次として機能し、詳細は必要に応じて読み込む:

```
skill/
├── SKILL.md              # メイン指示（トリガー時に読み込み）
├── reference.md          # APIリファレンス（必要時に読み込み）
├── examples.md           # 使用例（必要時に読み込み）
└── scripts/
    └── validate.py       # ユーティリティスクリプト
```

3パターンの構造:
- **High-level Guide + References**: 基本はSKILL.md内、高度な内容は別ファイル
- **Domain-specific Organization**: ドメイン別ファイル、質問に応じて該当ドメインのみ読み込み
- **Conditional Details**: 基本はSKILL.md内、高度な内容は別ファイル

### 深いネストの回避

参照は **SKILL.mdから1階層まで**。
深いネストは部分的な読み込みを引き起こす。

### 長い参照ファイルの構造化

100行を超える参照ファイルには目次を付ける。
