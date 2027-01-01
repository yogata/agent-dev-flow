---
title: agentdev-workflow-case-fast Design
status: accepted
created: 2027-01-01
updated: 2027-01-01
---

<!-- ADF-COVERS(design): REQ-136-001, REQ-136-002, REQ-136-003, REQ-136-004, REQ-136-005, REQ-136-006 -->

# agentdev-workflow-case-fast Design

## 目的

`/agentdev/case-fast` の workflow 実装本体である。設計判断を伴わない小規模変更・バグ修正を、中間ドラフト・2 PR 分離・対論レビュー・強制 capture なしに、1 Issue / 1 PR と決定論的機械ゲートで完結させる。

## 適用対象

- USE FOR: 設計判断・新規 Decision・新規 REQ ファイル作成を伴わない局所変更・バグ修正（既存 REQ・Design への数行追記は同一 PR 同梱可）。
- DO NOT USE FOR: 新規機能・新規アーキテクチャ決定・破壊変更・子 Issue 分割を伴う変更（通常経路へ昇格する）。

## 構造とサイズ制約

- 本体: `src/common/skills/agentdev-workflow-case-fast/SKILL.md` 単体で完結する。
- `references/` ディレクトリを持たず、UTF-8 10,000 bytes 以下に収める。
- 間接ポインタ連鎖を置かず、必須節（適用条件・禁止/エスカレーション条件・手順・不変条件・完了報告）を 1 ファイルに含める。
- 配布物ゼロ汚染（`REQ-ID`・`docs/` 参照なし）およびホスト非依存を満たす。

## 現在の動作

1. 入口確認: 適用条件を満たすことを確認し、対象コード・既存テスト・関連文書を把握する。
2. Issue 確立: GitHub Issue を確認または起票し、目的・変更対象・受入条件を簡潔に記載する。
3. 実装・テスト・最小追記: 作業フォルダで修正、回帰テスト、必要な既存要件・設計・トレーサビリティの最小追記を行う。
4. 決定論的機械ゲート一括実行: 対象/関連テスト、全量整合性検査、トレーサビリティ検査、配布境界検査（source / link）を実行して全通過を確認する。
5. 1 PR 作成: 変更要約・検証結果・Issue 参照を記載した PR を 1 本作成する。
6. マージと後片付け: PR マージ後、Issue へ検証証跡コメントを記録してクローズし、作業フォルダを削除する。

## 不変条件とエスカレーション

- 不変条件: GitHub Issue 記録・1 PR 差分・回帰テスト・決定論的機械ゲート全通過・検証証跡コメントを省略しない。機械ゲート不合格を無視・緩和・先送りしない。
- エスカレーション: 仕様判断・トレードオフ・新規 Decision・破壊変更・影響拡大・レート制限/課金エラーが判明した時点で停止し、通常経路へ昇格する。

## 検証

- 契約テスト: `src/common/skills/agentdev-workflow-case-fast/scripts/tests/case-fast-contract.test.ts`（コマンド登録・SKILL.md サイズ・`references/` 不在・必須節・ゼロ汚染・ホスト非依存を検証）。
