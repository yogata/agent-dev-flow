---
name: agentdev-project-extensions
description: Resolves project-specific extensions (.agentdev/extensions/skills/**) at runtime; use for extension discovery.
---

# agentdev-project-extensions

実行時に `.agentdev/extensions/skills/**` を探索し、プロジェクト固有の拡張規則を解決するスキルである。

## 原則

- 配布スキル本体へプロジェクト固有ルールを混入させず、`.agentdev/extensions/` 配下で宣言する。
- 拡張ファイルが存在しない場合は拡張なしとして正常処理する。
- 構文不備や対象スキル不一致は fail-closed で報告する。
- `scripts/` 配下の決定的リゾルバを優先使用する。
