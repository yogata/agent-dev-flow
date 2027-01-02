---
name: agentdev-workflow-phase-tasks-update
description: phase-tasks-update command workflow。テーマの追加・具体化・分割・統合・廃止をテーマ原本へ独立して実行する実装本体。未決は後継テーマへ引き継ぐ。同コマンド実行時に使用。
---

# phase-tasks-update workflow スキル

テーマ原本に対して、テーマの追加・具体化・分割・統合・廃止を独立して実行する。

## 原則

- 分割・統合・廃止時は未決事項を失わず、必ず後継テーマへ引き継ぐ。
- 変更は `agentdev-phase-theme-collaboration` の原本管理手順に従う。
- 候補を正式な要求へ自動昇格させない。
