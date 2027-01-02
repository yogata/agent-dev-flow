---
name: agentdev-workflow-phase-tasks-create
description: phase-tasks-create command workflow。工程初回にテーマ原本へ参考テーマを帰納的に形成する実装本体。候補を正式な要求へ自動昇格しない。同コマンド実行時に使用。
---

# phase-tasks-create workflow スキル

工程初回に目的・制約・既知入力からテーマ原本へ参考テーマを帰納的に形成する。

## 原則

- 形成した参考テーマを正式な要求へ自動昇格させない。
- 既知の必須事項と参考候補を明確に区別する。
- テーマ原本の機械的操作は `agentdev-phase-theme-collaboration` に従う。
