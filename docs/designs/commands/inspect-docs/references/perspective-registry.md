---
title: inspect-docs 診断観点レジストリ
status: accepted
created: 2026-09-10
updated: 2026-10-02
---

# inspect-docs 診断観点レジストリ

`agentdev-doc-diagnostics` Design「観点レジストリ」節がスキーマと配置先の正とする、inspect-docs の診断観点の正規レジストリ実体である（REQ-036-024）。
本ファイルは観点エントリの正規の所有場所であり、レジストリの追加、変更は同節のスキーマに従う。
本ファイルは親 Design（`agentdev-doc-diagnostics` Design）と同一ディレクトリの詳細であり、`docs/designs/INDEX.md` の Design 一覧表へは独立行として登録しない。

## 観点エントリ

各観点エントリは、観点ID（一意）、診断カテゴリ、適用文書種別、正規所有者 skill、詳細参照の項目を持つ。

| 観点ID | 診断カテゴリ | 適用文書種別 | 正規所有者 skill | 詳細参照 |
|---|---|---|---|---|
| design-status-drift | DRIFT | Design | `agentdev-workflow-inspect-docs` | `agentdev-doc-diagnostics` Design「Design 状態乖離 DRIFT 診断観点」節（判定基準の原本）、[cross-diagnostic-criteria.md](../../../../../src/common/skills/agentdev-workflow-inspect-docs/references/cross-diagnostic-criteria.md)「Design 状態乖離 DRIFT」節 |
| decision-status-drift | DRIFT | Decision | `agentdev-workflow-inspect-docs` | `agentdev-doc-diagnostics` Design「Decision 状態乖離 DRIFT 診断観点」節（判定基準の原本）、[cross-diagnostic-criteria.md](../../../../../src/common/skills/agentdev-workflow-inspect-docs/references/cross-diagnostic-criteria.md)「Decision 状態乖離 DRIFT」節 |

## 運用

- 移管対応表（integrity-rule-catalog.md references/catalog-rule-notes.md の inspect-docs 移管記録）で名指しされた観点は本レジストリへ登録する
- 観点ID は本レジストリ内で一意とし、kebab-case で採番する
- エントリの追加、変更は `agentdev-doc-diagnostics` Design「観点レジストリ」節のスキーマに従い、本 Design がスキーマの正規所有者である
