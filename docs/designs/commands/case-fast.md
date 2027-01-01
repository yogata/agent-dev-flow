---
title: case-fast Design
status: accepted
created: 2027-01-01
updated: 2027-01-01
---

<!-- ADF-COVERS(design): REQ-136-001, REQ-136-002, REQ-136-006 -->

# case-fast Design

## 目的

設計判断を伴わない小規模変更・バグ修正を 1 Issue / 1 PR と決定論的機械ゲートで完結させる公開コマンド `/agentdev/case-fast` である。薄い委譲入口のみを持ち、workflow 実装本体は `agentdev-workflow-case-fast` スキルが正規所有する。

## 入力

- 設計判断を伴わない小規模変更・バグ修正の指示（自然言語）、Issue 番号/URL、または合意済み RU

## 出力

- 1 Issue / 1 PR による実装・回帰テスト・必要最小の既存文書追記・決定論的機械ゲート結果・マージおよび検証証跡コメント付きクローズ
- エスカレーション条件該当時は停止報告（通常経路へ昇格）

## 副作用

- `agentdev-workflow-case-fast` スキルへ委譲して実行される GitHub Issue / PR 操作、作業フォルダでの編集・テスト・検証

## 現在の動作

- 公開入口: `src/common/commands/agentdev/case-fast.md`（コマンド一覧は `src/common/commands/agentdev/README.md` に掲載）
- 入口条件: 設計判断・新規 Decision・新規 REQ ファイル作成を伴わない局所変更・単一関心事（既存 REQ・Design への最小追記は同一 PR 同梱可）
- 利用 skill: `agentdev-workflow-case-fast`（配布物ゼロ汚染・ホスト非依存を維持）

## 対象外

- コマンド側での業務ロジック実装
- 通常経路（`req-define` / `case-auto`）の変更
