---
title: テンプレート配置契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# テンプレート配置契約

> 本ファイルは ../artifact-contracts.md（アーティファクト契約）から分離したテンプレート配置契約の詳細である。契約の位置づけと適用範囲は親 Design を正とする。


Template の配置先は以下の 2 種類を定義する（REQ-002-040）。

### Skill-local templates

- **配置先**: `.opencode/skills/{skill-name}/templates/`
- **用途**: Skill 内部で利用するテンプレート（Git worktree 操作、整合性検査等）
- **参照元**: 当該 Skill または Command から Skill 経由で利用

### Command-local templates

- **配置先**: `.opencode/commands/agentdev/templates/{command}/{variant}.md`
- **用途**: コマンド完了報告テンプレート等、コマンドに固有の出力構造
- **参照元**: 当該 Command が直接参照
- **命名規則**: `{command}` はコマンド名（`case-close`, `case-run` 等）、`{variant}` は種別名（`standard`, `epic` 等）

### テンプレート種別別参照先

| テンプレート種別 | 参照先（実行時パス） | 参照元 |
|---|---|---|
| Issue 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/issue_desc_*.md` | case-open |
| Issue コメント | `.opencode/skills/agentdev-workflow-templates/templates/issue_comment_*.md` | case-close, case-run, case-ready, case-revise |
| PR 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/pr_desc.md` | case-run |
| 完了報告 | `.opencode/commands/agentdev/templates/{command}/{variant}.md` | 各コマンド |

- 実行時コマンドは上記実行時パス（`.opencode/...`）からテンプレートを参照すること
- `src/opencode/...` はホスト接続領域の投影配置、self-sync.ps1 入力、執筆コンテキストに限定し、実行時の参照先として使用しない（共通原本の正は src/common/ 原本〔DEC-049〕）
