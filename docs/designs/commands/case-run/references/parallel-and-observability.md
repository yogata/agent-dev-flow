---
title: case-auto 並列委譲モデル・L2 タイムスタンプ計測・Phase 0 commit スコープ設計運用
status: accepted
created: "2026-11-19"
updated: "2026-11-19"
---

<!-- 親: docs/designs/commands/case-run.md から参照される詳細仕様（遅延読み込み）。 -->

# case-auto 並列委譲モデル・L2 タイムスタンプ計測・Phase 0 commit スコープ設計運用

## case-auto 並列委譲モデル（REQ-034-027、REQ-031-015）

case-run の単一 Issue 実行と case-auto orchestration の責務境界は [workflow-orchestration.md](workflow-orchestration.md) を参照する。

## L2 タイムスタンプ計測

case-run は実行担当サブエージェント委譲の起動直前、直後にタイムスタンプを記録し、実行担当サブエージェント実行時間および worktree 設定/クリーンアップ時間を result に含める（REQ-003-009、REQ-031-017）。

計測対象は以下のフェーズ前後とする。
各フェーズは Workflow Skill（`agentdev-workflow-case-run`）の L2 タイムスタンプ計測ポイントと対応する（内部手順番号によらず、下記フェーズ前後で計測する）。

- worktree 設定（設定開始、完了）
- 委譲（起動直前、直後）
- worktree クリーンアップ（開始、完了）

検証（test strategy 項目の test-fix ループ、QG-3）は委譲範囲内で実行担当サブエージェントが実行する責務分担（REQ-031-008/030）であり、case-run 本体から独立した L2 計測ポイントではない。
検証時間は委譲の起動直前、直後のタイムスタンプに含まれる。

記録された L2 タイムスタンプは case-auto の工程別壁時計時間報告（REQ-003-008）の入力として消費される。
L3（委譲先内部メトリクス）は対象外とする（REQ-003-010）。

## Phase 0 commit スコープ設計運用

Phase 0（枝PR作成フェーズ）の case-run 委譲内で実行担当サブエージェントが作成する commit に適用するスコープ設計運用を規定する。
Phase 0 全体の commit 構成（定義層で確定した REQ/Decision/Design のコミット、枝PR 作成）の正は [observability-and-commit-scope.md](../../case-auto/references/observability-and-commit-scope.md)「Phase 0 commit スコープ設計運用」節であり、本節は case-run 委譲内の commit スコープに焦点を当てる。
孫 Issue 間 Design スコープ交差時の扱い（Design 本文修正の非許容、target_area の重複判定と並列制御）と、ドメイン state 更新と成果物変更の同一コミット混在禁止（2分割運用、対象ディレクトリ、例外、commit 分割手順）の規則の正は同節であり、本節は重複定義しない。

case-run は case-open が生成した Wave 構成と depends_on を前提として受け取り、委譲内で並列制御を新たに判定しない。
