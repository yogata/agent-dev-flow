# STEP-1: Issue 番号解決・ルーティング（issue-resolution-routing）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-1 詳細である。
> Issue 番号解決・ルーティング（単一 vs Epic Wave）の詳細手順を提供する。STEP-2 以降の判定は [issue-resolution-and-qg4.md](issue-resolution-and-qg4.md) を参照する。

## Purpose

Issue 番号を解決し、単一 Issue クローズと Epic Wave クローズの処理ルートを確定する。

## Input Resolution

1. SSoT 再構成: Issue 本文（実行構成表有無、`agentdev_gh` の issue_read 操作）
2. identifier 保持: Issue番号（ユーザー入力またはセッション内会話）
3. 最小 scalar: なし
4. runtime artifact: なし

## Preconditions

- case-close command から Issue 番号が渡されている

## Procedure

ユーザー入力またはセッション内会話から番号を取得。
複数候補時は直近を優先して確認。
検出不可時はユーザーに指定を求めて停止。

**Epic Issue 判定**: 解決した Issue 番号の本文を `agentdev_gh` の issue_read 操作で取得し、実行構成表（`agentdev-epic-tracker` の `| Wave | Issue | 前提 | 状態 |`）が存在するか確認。

- **テーブル存在時**: **Epic Wave クローズ**（STEP-E1〜E6、[epic-wave-close.md](epic-wave-close.md)）へ分岐
- **テーブル不存在時**: **単一 Issue クローズ**（STEP-1-1〜）へ進む（後方互換）

## STEP-1-1: 重複ファイルチェック（merge/pull 実行前、単一 Issue クローズ時）

`agentdev-git-worktree` の「PR merge 前重複ファイルチェック」プロシージャに従い、ローカル未コミット変更ファイルと対象 PR 変更ファイルの重複を検出し停止条件を判定する。
`agentdev_gh` の pr_changed_files / pr_mergeable 操作実行不可時は後方互換性として STEP-6（実行前同期）でフォールバック検出を維持する。

## Result

- 処理ルート確定（単一 Issue クローズ または Epic Wave クローズ）
- 単一 Issue クローズ時: 重複ファイルチェック結果

## Evidence

- Issue 番号の入手経路、Issue 本文読取結果、実行構成表有無の判定根拠、重複ファイルチェック結果

## Completion Verification

- 処理ルートが決定的処理として確定していること

## Resume-Idempotency

- 読取と判定のみで副作用を持たない。再実行時は同一 Issue 本文から同一ルート判定に到達する
