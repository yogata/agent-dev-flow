# 後方互換性と実行時パスの設計原則

Command/ skill 拡張時の後方互換性維持の設計原則と、実行時パス（Runtime Path）規約である。`command-authoring-standards.md` から分割された詳細資料であり、分岐の入口は SKILL.md および `command-authoring-standards.md` である。
## 後方互換性維持の設計原則

コマンド、スキル拡張時に後方互換性を維持するための設計原則。
既存フローを破壊する拡張を防止する。

### 原則1: 既存Step不変 + 分岐点のみ注入

既存コマンドを拡張する場合、既存の Step 内容を変更せず、分岐点のみで新規パスを注入する。

**目的**: 既存の利用者が依存しているフローを破壊しないため。

**適用パターン**:

```
# 良い例: 既存Stepの間に新規Stepを挿入し、後続Stepを再番号付け
Step 3: 既存の処理（変更なし）
Step 4: [NEW] 条件分岐：新規要件が適用される場合のみ実行
Step 5: 既存の処理（旧Step 4、内容変更なし）

# 悪い例: 既存Step内に条件を追加して内容を変更
Step 3: 既存の処理 + 新規条件の分岐 ← Step内容を変更している
```

**判定基準**: 拡張前後で、既存パスの全 Step が同一のテキスト、同一の順序で実行されること。

### 原則2: ディレクトリリネームには git mv を使用

ディレクトリのリネームには `git mv` を使用し、Write/Delete による実装を禁止する。

**目的**: git 履歴の追跡可能性を維持するため。
Write/Delete では git がファイルの移動を追跡できず、履歴が断絶する。

**適用ルール**:

| 操作 | 許可 | 理由 |
|------|------|------|
| `git mv old/ new/` | ✅ | git が移動を追跡 |
| Write新規 + Delete旧 | ❌ | 履歴断絶 |

### 原則3: 新旧パスの明示的分離

新規パスと既存パスを明示的に分離して記述する。

**目的**: レビュー時に新旧の境界を即座に識別できるようにするため。

**適用パターン**:

```markdown
## Steps

### 既存パス（変更なし）

1. Step 1: ...
2. Step 2: ...

### 新規パス（要件により追加）

3. Step 3: ...：条件Xが成立する場合のみ
4. Step 4: ...
```

**判定基準**: 拡張箇所に `[NEW]` マーカーまたは「新規パス」見出しによって新旧の境界が判別できること。

## 実行時パス（Runtime Path）規約

Command本文でパスを参照する際は実行時パス（runtime path）を使用する。
Source path は agent-dev-flow 開発リポジトリ内でのみ有効であり、個別プロジェクト（consumer repository）には投影されない。

### 実行時パスと Source path の対応

| 用途 | 実行時パス（✅ 使用する） | Source path（❌ 使用しない） |
|------|---------------------------|---------------------------|
| Command 定義 | `.opencode/commands/agentdev/` | source ツリーの `commands/agentdev/` |
| Skill 本体 | `.opencode/skills/{name}/SKILL.md` | source ツリーの `skills/{name}/SKILL.md` |
| Skill テンプレート | `.opencode/skills/{name}/templates/` | source ツリーの対応 `templates/` |
| Skill 参照 | `.opencode/skills/{name}/references/` | source ツリーの対応 `references/` |
| Skill スクリプト | `.opencode/skills/{name}/scripts/` | source ツリーの対応 `scripts/` |

### OK/ NG 具体例

**✅ OK（テンプレート参照時は実行時パスを使用する）**:
```markdown
テンプレート `.agents/skills/agentdev-workflow-templates/templates/pr_desc.md` を読み込む
```

**❌ NG（source path は実行時環境でアクセス不可）**:
```markdown
テンプレート `src/common/skills/agentdev-workflow-templates/templates/pr_desc.md` を読み込む
```

**✅ OK（Skill 参照時は実行時パス）**:
```markdown
Custom Tool `agentdev_gh` の操作を実行する（成功応答は読み戻し検証済み）
```

**❌ NG（source path で Skill を参照）**:
```markdown
Custom Tool `agentdev_gh` の操作を実行する（成功応答は読み戻し検証済み）
```

### 適用範囲

- Command 本文（Steps, Guardrails, Output 記述）
- Skill 本文内での他スキル参照
- テンプレートパス、スクリプトパスの記述

Source path は agent-dev-flow リポジトリ内の開発用文書（Decision, Design, Guide）でのみ使用する。
