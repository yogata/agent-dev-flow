---
title: agentdev-workflow-case-define Design
status: accepted
created: 2027-01-01
updated: 2027-01-01
---

<!-- ADF-COVERS(design): REQ-137-001, REQ-137-002, REQ-137-003, REQ-137-004, REQ-137-005, REQ-137-006 -->

# agentdev-workflow-case-define Design

## 目的

`/agentdev/case-define` の workflow 実装本体である。中間ドラフト・生成補助スクリプト・別工程での契約再構築を排し、要件・設計・意思決定の実ファイル直接編集と 1 本の設計 PR・Issue 作成を 1 工程で完結させる。

## 適用対象

- USE FOR: 新規要件ファイル作成、設計変更、Decision 新設、Epic 構成を伴う通常変更。
- DO NOT USE FOR: 設計判断・新規要件ファイル作成を伴わない局所修正・バグ修正（`/agentdev/case-fast` を案内する）。

## 構造とサイズ制約

- 本体: `src/common/skills/agentdev-workflow-case-define/SKILL.md` 単体で完結する。
- `references/` ディレクトリを持たず、UTF-8 10,000 bytes 以下に収める。
- 最小テンプレート（Issue 本文・設計 PR 本文）を本ファイル内に自己完結させる。
- 配布物ゼロ汚染（`REQ-ID`・`docs/` 参照なし）およびホスト非依存を満たす。

## 現在の動作

1. モード判定と現状把握: 壁打ちモード / 確定入力直行モードを選択し、関連する現行要件・設計・実装を把握する。
2. 合意形成（必要な場合のみ）: 未決事項があれば対話で確定する。確定済みならスキップする。
3. Issue 確立: GitHub Issue（Root Case。大規模時は実行構成表付き）を作成または更新する。
4. 実ファイル直接編集: `definition/issue-<N>` ブランチで要件・設計・意思決定・トレーサビリティの実ファイルを直接編集する（中間ドラフトおよび生成補助スクリプトは不使用）。
5. 決定論的機械ゲート一括実行: 全量整合性検査・トレーサビリティ検査・配布境界検査・関連テストを実行して全通過を確認する。
6. 設計 PR 作成: 最小テンプレートに従い設計 PR を 1 本作成する。
7. 実行準備完了: 設計 PR のマージをもって実行準備完了（ready）とする。

## 検証

- 契約テスト: `src/common/skills/agentdev-workflow-case-define/scripts/tests/case-define-contract.test.ts`（コマンド登録・SKILL.md サイズ・`references/` 不在・必須節・2 モード・最小テンプレート・ゼロ汚染・ホスト非依存を検証）。
