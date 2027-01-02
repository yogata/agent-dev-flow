---
name: agentdev-artifact-semantics
description: Deterministically classifies artifact roles and assesses phase formalization; use when judging artifact semantics.
---

# agentdev-artifact-semantics

成果物の役割分類と工程の形式化状態評価を決定論的に行うスキルである。

## 原則

- 推測で役割や完了状態を補完せず、`scripts/` の決定的ルールで分類する。
- 判定不能・契約不一致は fail-closed で報告する。
- 工程駆動経路・変更駆動経路のいずれからも利用可能。
