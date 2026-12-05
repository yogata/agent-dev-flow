# STEP-5/6: Post-merge・Issue クローズ・クリーンアップ・Capture 回収・永続化（cleanup-and-capture）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-5, STEP-6 詳細である。
> Post-merge テスト戦略検証、Issue クローズ、worktree/ローカルブランチ削除、親Epic 自動クローズ判定、実行前同期（main）、Capture 回収、学び検知、ドメイン状態永続化、完了報告を提供する。

## 目次

- STEP-5: Post-merge テスト戦略検証・Issue クローズ
- STEP-6: クリーンアップ・Capture 回収・永続化

## STEP-5: Post-merge テスト戦略検証・Issue クローズ

マージ後のみ確認可能な項目（CI 通過等）を反映して Issue 本文を更新し、完了記録コメントの投稿（記録コメント検証スクリプト `scripts/record-comments.ts` の事前検査）、本文結果セクションの更新（セクション後コンテンツ保全確認を含む）、受入評価結果の確認（issue_close 実行前、進行禁止。`evaluateFinalAcceptance` と `scripts/src/close_mechanical_steps.ts` の `isCloseOperationPermitted`、機械工程と issue_close の freshness 順序を含む）を経て issue_close する。Input Resolution、Procedure（STEP-5-1〜5-5）、Result、Evidence、Completion Verification、Resume-Idempotency の詳細は [step5-issue-close.md](step5-issue-close.md) を参照する。

## STEP-6: クリーンアップ・Capture 回収・永続化

worktree/ローカルブランチ削除（remove 前退避ファイル掃除、`--force` 不使用を含む）、親Epic 自動クローズ判定、実行前同期（重複ファイルチェック再実行、untracked 競合の同一性証明成立時限定経路、同期リスク事前検出と代替同期手順選択、`git pull --ff-only`）、学び検知・Capture 回収（intake/learning 分離、verify-only closure の N/A 適用）、`.agentdev/` 永続化（auto-close 回避の留意点を含む）、tmp/ 残存確認（STEP-6-6）、完了報告（STEP-6-7。結果状態別 template、結果状態の分離報告）を実施する。Input Resolution、Procedure（STEP-6-1〜6-7）、Result、Evidence、Completion Verification、Resume-Idempotency の詳細は [step6-sync-and-capture.md](step6-sync-and-capture.md) を参照する。

## resume point

- CI 通過状態、Issue close 状態
- worktree/ローカルブランチ削除状態
- 親Epic 自動クローズ判定結果、子Issue 状態一覧
- 実行前同期状態（重複ファイルチェック、同期リスク検出）
- Capture 回収状態（intake/learning 分離）
- 学び検知状態、`.agentdev/` commit/push 状態

## 関連 STEP

- 前: STEP-4（pr-merge-and-conflict）
- 次: なし（workflow 終了）

## 関連 Capability Skill

- Custom Tool `agentdev_gh`: Issue 本文更新、Issue close、comment_create による対応記録コメント、子Issue 状態取得
- `agentdev-git-worktree`: worktree/branch 削除、重複ファイルチェック、git 同期リスク検出、`git pull --ff-only`、並列実行安全ステージング
- `agentdev-epic-tracker`: 親Epic Issue 本文ステータステーブル更新、Epic 自動クローズ判定
- `agentdev-workflow-learning-promote` スキル「learning capture（学びの入口）」節: 学び検知・抽出（エージェント自律）
- `agentdev-workflow-learning-promote` スキル「learning pipeline 共通知識（capture → promote）」節: deferred ルール、採用済み成果物取り込み判定
- `agentdev-workflow-intake-promote` スキル「公開知識節（intake pipeline）」節: intake inbox への Capture 回収
- `agentdev-workflow-case-run`: capture 境界（intake/learning 分離）
- `agentdev-workflow-templates`: 完了報告 template
- `agentdev-workflow-lifecycle`: コミットメッセージ規約（GitHub auto-close 回避を含む）
- `agentdev-project-extensions`: project extension 読込

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（ローカルブランチ、worktree 削除は必ず実行、失敗時は警告表示して停止。remote ブランチの削除は GitHub の deleteBranchOnMerge 自動削除に委譲し case-close は実行しない）
- 不変条件（`git pull --ff-only` は必ず実行、pull 前 ローカル変更チェック、hash 検証必須）
- 不変条件（テスト戦略チェックボックスを必ず更新）
- 不変条件（コメントテンプレートの【必須】セクション確認）
- 不変条件（学びの検知はエージェント自律、ユーザーに問わない）
- 不変条件（intake と learning を混合した単一成果物にしない、learning と intake を同一 commit に含める、今回の完了条件に含まれる未対応事項を intake に逃がして完了扱いにしない）
- ガードレール（STEP-6-5 の commit は並列実行安全ステージングプロシージャに従い、明示パスでステージ、`git add` は `.agentdev/` 全体の一括スコープにしない）
- 不変条件（STEP-6-6 は当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存なしを確認、残存時は cleanup 規定に従い処理して報告）
- 不変条件（STEP-6-7 は結果状態を分離して報告、`.agentdev` push 失敗時は完了扱いにしない）
- ガードレール・不変条件（case-close の capture 責務は「回収・保存」、Design status 昇格は case-close の責務、Design 確定候補の処理は `## Design確定候補` を入力とし `## Findings / Capture候補` とは区別）
- ガードレール（`git pull --ff-only` 実行前に worktree 状態・ref lock 競合・main 以外のブランチ占有の3リスクを事前検出し代替同期手順を選択、同期対象は main）
