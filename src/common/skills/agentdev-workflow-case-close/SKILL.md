---
name: agentdev-workflow-case-close
description: "case-close workflow 本体。PR merge、QG-4、docs 検証、Design 確定、Wave クローズを制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-close workflow スキル

単一 Issue または Epic Issue と PR 番号（省略時は検出）を受け取り、最終受入判定（QG-4）、`main` への squash merge、Issue 終了、および worktree・ブランチ・一時資材の回収を所有する。マージや Issue 終了だけを要求充足の証拠としない。

## 制御平面（STEP 一覧）

| STEP | 内容と出口条件 |
|---|---|
| STEP-1 | Issue・PR を解決し、単一 Issue 経路と Epic Wave 経路へ分岐 |
| STEP-2 | 正規完了条件を再読込し、独立検証の証拠照合結果でチェックボックスを更新。未達・証拠不足は停止 |
| STEP-3 | QG-4 合格後に docs 検証・最終 gate・最終試験を実施（STEP-3-1 を含む） |
| STEP-4 | gate 合格後、HEAD を記録して `main` へ squash merge |
| STEP-5 | CI を確認し、完了記録と結果セクションを反映して Issue を閉じる |
| STEP-6 | worktree・ブランチ・一時資材を回収し、同期確認後に報告 |
| STEP-E1〜E6 | Epic 実行構成表から現在 Wave を処理（STEP-E4-1 の最終 gate を含む） |

## 単一 Issue 経路（配布依存境界ゲート）

### STEP-3-1: 配布依存境界ゲート
`main` へのマージ前に `check_distribution_boundary.ts` を `--root <repo-root> --profile source` で実行する。違反がある場合は `gate-not-passed` としてマージを停止する。

## Epic Wave 経路（配布依存境界ゲート）

#### E4-1: 配布依存境界ゲート
Wave 内の各子 PR について、STEP-3-1 と同じ `check_distribution_boundary.ts`（`--profile source`）を実行する。違反した子 Issue は `blocked` とし、E4-2 のマージ列から除外する。

#### E4-2: マージ実行
E4-1 を通過した子 PR のみを順次 squash merge し、検証結果と子状態を親 Epic の実行構成表へ反映する。

## verify-only closure・試験義務

- **PR なし**: 最新の検証証拠コメントを判定根拠として QG-4 を評価する。コメントや検証結果が欠ける場合は完了しない。
- **試験義務**: `scripts/src/close_mechanical_steps.ts`・`scripts/src/final-acceptance.ts` による fail-closed 判定を通過しない限り、終了状態へ遷移しない。
- **証跡保存**: `scripts/src/verification-evidence-record.ts` の 7 要素（入力・対象版・操作・実結果・失敗・訂正・判定理由）を Issue コメントへ残し、一時資材を回収後も読み戻し可能にする。
