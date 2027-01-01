---
title: case-define Design
status: accepted
created: 2027-01-01
updated: 2027-01-01
---

<!-- ADF-COVERS(design): REQ-137-001, REQ-137-002, REQ-137-006 -->

# case-define Design

## 目的

通常経路の定義工程（要件定義・Case 確立・Definition 確定）を 1 工程へ統合する公開コマンド `/agentdev/case-define` である。薄い委譲入口のみを持ち、workflow 実装本体は `agentdev-workflow-case-define` スキルが正規所有する。

## 入力

- 新規機能・設計変更の要求（自然言語）、合意済み RU、または既存 Issue

## 出力

- 実ファイル直接更新（要件・設計・意思決定・トレーサビリティ）＋ 設計 PR 1 本 ＋ GitHub Issue（マージをもって実行準備完了）
- 矛盾・未決事項・停止条件該当時は停止報告

## 副作用

- `agentdev-workflow-case-define` スキルへ委譲して実行される GitHub Issue / 設計 PR 操作、作業ブランチでの定義文書編集・機械ゲート検証

## 現在の動作

- 公開入口: `src/common/commands/agentdev/case-define.md`（コマンド一覧は `src/common/commands/agentdev/README.md` に掲載）
- 実行モード: 壁打ちモード（曖昧入力）と確定入力直行モード（合意済み入力）
- 利用 skill: `agentdev-workflow-case-define`（配布物ゼロ汚染・ホスト非依存を維持）

## 対象外

- コマンド側での業務ロジック実装
- 旧定義工程コマンド・スキルの削除（Phase 3 で扱う）
