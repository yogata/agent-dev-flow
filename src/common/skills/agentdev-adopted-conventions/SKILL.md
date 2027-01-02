---
name: agentdev-adopted-conventions
description: Deterministic resolver for adopted conventions (processes, relations); use when resolving adopted processes and artifacts.
---

# agentdev-adopted-conventions

採用済みの工程・成果物関係を決定論的に解決するスキルである。

## 原則

- 解決不能・未採用の工程関係は推測補完せず fail-closed で返す。
- 補助スクリプトは `scripts/` 配下に置く。
