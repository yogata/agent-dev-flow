---
title: "producer と distribution の意味モデルと依存分類の許容"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# producer と distribution の意味モデルと依存分類の許容

## producer と distribution の意味モデル

producer は配布成果物を生成・管理する AgentDevFlow 本体を指す。
distribution は consumer 環境へ配布されるテキスト成果物の集合を指す。
配布成果物は consumer 環境で自己完結して実行されるため、producer 内部の構成体、内部文書、harness 実行制御の詳細に依存して成立してはならない（REQ-029-001）。

依存分類値は次の通り。

- consumer-resolvable（許容）: consumer 環境で runtime 解決可能な参照。
- generic-or-template（許容）: producer 内部へ解決しない汎用参照または template 参照（REQ-029-004）。
- producer-internal（不許容）: consumer 環境に不在の producer 内部成果物への具体参照。
- unclassified（gate-not-passed）: 検査時点で分類不能。検査エラーと同等に gate-not-passed 扱いとする。

## generic と template 許容

REQ-029-004 が許容する generic および template 参照は、producer 内部へ解決しないことを条件に許容する。
ルールレベルで許容集合を定義し、個別承認例外（individual accepted exception）とは区別する。
