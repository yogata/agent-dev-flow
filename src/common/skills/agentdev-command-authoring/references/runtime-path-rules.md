# 実行時パス（Runtime Path）規約

## 実行時パス（Runtime Path）規約


Command本文でパスを参照する際、実行時パス（runtime path）を使用する。
Source path は開発時のみ有効であり、個別プロジェクトでの実行時には存在しない。

| 用途 | 実行時パス（使用する） | Source path（使用しない） |
|------|-------------------------|--------------------------|
| Command | `.opencode/commands/agentdev/` | source ツリーの `commands/agentdev/` |
| Skill | `.opencode/skills/{skill-name}/` | source ツリーの `skills/{skill-name}/` |
| Template | `.opencode/skills/{skill-name}/templates/` | source ツリーの対応 `templates/` |
| Reference | `.opencode/skills/{skill-name}/references/` | source ツリーの対応 `references/` |

Commandの Steps/ Guardrails 内で template や reference のパスを記述する際は、必ず `.opencode/skills/...` で始めること。
source ツリー（`src/` 配下）のパスは実行時環境に投影されない。
