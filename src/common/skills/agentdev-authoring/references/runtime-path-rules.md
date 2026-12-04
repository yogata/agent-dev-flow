# 実行時パス（Runtime Path）規約

本ファイルは `agentdev-authoring` SKILL.md の補助資料であり、実行時パスと source path の対応を扱う。

## 実行時パスと Source path の対応

Command本文でパスを参照する際、実行時パス（runtime path）を使用する。
Source path は開発リポジトリ内でのみ有効であり、個別プロジェクト（consumer repository）には投影されない。

| 用途 | 実行時パス（使用する） | Source path（使用しない） |
|------|-------------------------|--------------------------|
| Command 定義 | `.opencode/commands/agentdev/` | source ツリーの `commands/agentdev/` |
| Skill 本体 | `.opencode/skills/{name}/SKILL.md` | source ツリーの `skills/{name}/SKILL.md` |
| Skill テンプレート | `.opencode/skills/{name}/templates/` | source ツリーの対応 `templates/` |
| Skill 参照 | `.opencode/skills/{name}/references/` | source ツリーの対応 `references/` |
| Skill スクリプト | `.opencode/skills/{name}/scripts/` | source ツリーの対応 `scripts/` |

## OK/ NG 具体例

**OK（テンプレート参照時は実行時パスを使用する）**:

```markdown
テンプレート `.agents/skills/agentdev-workflow-templates/templates/pr_desc.md` を読み込む
```

**NG（source path は実行時環境でアクセス不可）**:

```markdown
テンプレート `src/common/skills/agentdev-workflow-templates/templates/pr_desc.md` を読み込む
```

## 適用範囲

- Command 本文（Steps, Guardrails, Output 記述）
- Skill 本文内での他スキル参照
- テンプレートパス、スクリプトパスの記述

Source path は開発リポジトリ内の開発用文書（Decision, Design, Guide）でのみ使用する。
Commandの Steps/ Guardrails 内で template や reference のパスを記述する際は、必ず `.opencode/skills/...` で始めること。
