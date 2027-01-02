---
name: agentdev-workflow-phase-transition
description: phase-transition command workflow。利用者の遷移判断を受け、採用済み工程関係から後続工程を解決し遷移記録へ一度だけ記録する実装本体。遷移判断受領時に使用。
---

# phase-transition workflow スキル

利用者の遷移判断を受け、採用済み工程関係から後続工程を決定論的に解決し、遷移記録へ一度だけ記録する。

## 原則

- 遷移判断は必ず利用者から受領する（エージェントによる暗黙遷移を禁止）。
- 同一遷移の二重記録を防ぐ（冪等・追記専用）。
- 未決事項や前提条件は後継工程へ明示的に引き継ぐ。
- `scripts/` の決定論的処理を用いて解決・検証する。
