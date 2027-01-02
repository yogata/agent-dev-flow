---
name: agentdev-workflow-lifecycle
description: Owns workflow phases, SSoT transitions, work_type classification, command mappings, review rejection routing and typing.
---

# AgentDevFlow ライフサイクルスキル

AgentDevFlow の公開コマンド体系、状態遷移、作業種別分類、コミット規約の基準を提供する。

## 公開コマンド体系

| コマンド | 用途 |
|---|---|
| `/agentdev/case-fast` | 設計判断を伴わない小規模変更・バグ修正（1 Issue / 1 PR） |
| `/agentdev/case-define` | 新規要件・設計変更を伴う通常変更（実ファイル更新＋設計 PR＋Issue） |
| `/agentdev/backlog-auto` | 滞留項目の診断・昇格・レビュー・実行接続 |
| `/agentdev/migrate` | `.agentdev/` 構成の推論移行と決定論的検証 |
| `/agentdev/phase-*` | 工程駆動経路（`tasks-create` / `tasks-update` / `artifacts-update` / `review` / `transition`） |

## SSoT 状態（Root Case 7 値）

`open` → `ready` → `running` → `review` → `closed`（例外・停止: `blocked` / `cancelled`）。
Child Issue の進行状況には正規状態行を持たせず、開始・終了日時のみを保持する。

## 作業種別（work_type）と経路

- 設計判断なし・局所修正・バグ修正 → `/agentdev/case-fast`
- 新規要件・設計判断・複数領域変更 → `/agentdev/case-define`

## 原本の優先度

現行 REQ ＞ 承認済み Decision ＞ Design ＞ guides。Decision の更新・採否は `agentdev-decision-file-manager` と `agentdev-workflow-inspect-docs` に従う。

## promote 系操作の自律確定と HITL 境界

正規契約から一意に導出できる項目は自律確定し、人間に留保された判断・トレードオフがある項目のみ HITL 対象とする。保留・未処理の対象を自動削除しない。
