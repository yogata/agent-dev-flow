---
name: agentdev-workflow-case-run
description: "case-run workflow 本体。単一 Issue 実行の実行担当サブエージェント委譲と result 4状態処理を制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-run workflow スキル

単一 Issue の番号または URL とブランチ名を受け取り、実行担当サブエージェント 1 件へ委譲して実装・検証・PR 作成を進める。例外の verify-only closure は検証証跡を Issue コメントに保存して終了する。

## 安全境界

- **worktree 分離**: 引き渡された worktree root 配下でのみ作業し、メインリポジトリや他 worktree では編集しない。
- **HITL 承認境界**: 利用者に留保された判断の承認を代行しない。
- **QG-3 / QG-4 境界**: 差異検出時は Issue 本文を単独で書き換えず `blocked` で報告する。完了条件チェックボックスの評価と最終完了判定は `agentdev-workflow-case-close` の責務とする。
- **配布物ゼロ汚染**: 配布領域へトレーサビリティ識別子や開発側文書パスを直書きしない。対応宣言はリポジトリ直下の `traceability/` sidecar へ置く。
- **サブエージェント連打抑止**: 既知ファイルは直接読み取る。`explore` / `oracle` 等の探索サブエージェントを連続起動せず、広い未探索範囲の調査が必要な場合のみ 1 回に絞って委譲する。

## 制御平面（STEP-S1〜S5）

| STEP | 内容 | 出口条件 |
|---|---|---|
| STEP-S1 | 単一 Issue を確認し、再開点と停止条件を判定 | 対象確定または停止 |
| STEP-S2 | 要件・受入基準・作業種別を照合し、採用根拠と実行境界を適用 | 実行可能または `blocked` |
| STEP-S3 | worktree とブランチを準備し、前置 gate 群を適用 | 前置合格 |
| STEP-S4 | 前置 gate 合格後に実行担当サブエージェント 1 件へ委譲 | result 4 状態を受領 |
| STEP-S5 | 3 点ゲートと result 4 状態を受理し、PR 作成済み経路を最終 gate へ接続 | 終了または `blocked` |

## result 4 状態

| 状態 | 扱い |
|---|---|
| `completed-pr` | 実装・検証・PR 作成完了。STEP-S5-1 の配布依存境界ゲートを実行する |
| `completed-verify-only` | PR も carrier commit も無い完了。検証証跡コメント保存後に引き渡す |
| `blocked` | 未決判断・環境障害・契約不一致等で停止。理由・再開条件を Issue に記録する |
| `failed` | 回復不能な実行失敗。原因・失敗コマンド・退避先を記録して停止する |

## 配布依存境界の最終変更経路ゲート

- **STEP-S5-1:** `completed-pr` を受理した後、配布領域を含む変更では `check_distribution_boundary.ts` を `--root <repo-root> --profile source` で実行する。違反時はマージへ進まずゲート不通過として報告する（`completed-pr` の状態報告自体は `blocked` へ書き換えない）。

## 検証・記録

- 検証コマンドは `scripts/run-gate.ts` を経由し、一行サマリ（`result=pass|fail`）と退避ログを確認する。
- 記録コメント（停止・判断変更・検証証拠の 3 契機）は `scripts/record-comments.ts` で必須項目を検証してから投稿する。
