---
name: agentdev-workflow-case-close
description: "case-close workflow 本体。PR merge、QG-4、docs 検証、Design 確定、Wave クローズを制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-close workflow スキル

case-auto の内部段階として単一 Issue または Epic Issue と PR 番号（省略時は検出）を受け取り、最終受入判定、main への squash merge、Issue 終了と作業領域の回収を所有する。マージや Issue 終了だけを要求充足の証拠としない。

## 制御平面（STEP 一覧）

| STEP | 実行と出口条件 | 詳細 |
|---|---|---|
| STEP-1 | Issue・PR を解決し、単一 Issue と Epic Wave を分岐 | [Issue 解決と QG-4](references/issue-resolution-and-qg4.md) |
| STEP-2 | 正規完了条件を再読込し、独立検証サブエージェントの証拠照合結果を受領してチェックボックスを評価・更新。未達・証拠不足は停止 | [Issue 解決と QG-4](references/issue-resolution-and-qg4.md) |
| STEP-3 | QG-4 合格後に docs 検証・最終 gate・最終試験を実施し、整合する draft Design のみ昇格 | [references/docs-and-design-promotion.md](references/docs-and-design-promotion.md) |
| STEP-4 | gate 合格後、HEAD を記録して main へ squash merge。Level 1 rebase 失敗は case-auto の Level 2/3 へ | 本文 STEP-4 節 |
| STEP-5 | CI を確認し、完了記録と本文結果を反映して Issue を閉じる | 本文 STEP-5 節 |
| STEP-6 | worktree・ブランチ削除、同期・Capture・永続化・一時ファイル回収後に報告 | 本文 STEP-6 節 |
| STEP-E1〜E6 | Epic 実行構成表から現在 Wave を処理（最終 gate を含む）。最終 Wave なら終了、それ以外は残 Wave を通知 | [references/epic-wave-close.md](references/epic-wave-close.md) |

- **PR なし**: verify-only closure の QG-4 合否は agentdev-quality-gates に従い、case-run の SSoT コメントを判定根拠として評価する。検証証拠のコメントが複数ある場合は作成日時が最も新しいものを参照する。コメント・検証結果が欠ける場合は完了しない。docs_chore は既存 commit で評価する。
- **配布依存境界**: STEP-3-1 と STEP-E4-1 の双方で `check_distribution_boundary.ts` の同一 detector をマージ前に実行する。違反はマージ停止、Wave では当該子 Issue を `blocked` とする。
- **試験義務**: 試験義務の完了阻止条件は QG-4 の合否判断（agentdev-quality-gates に従う）で判定する。full integrity suite は機械受理される形で実行し、選択範囲では対象・結果・除外根拠を記録する。実施手順の注意（bun の件数差 +1 の判別〔afterAll hook タイムアウトの計上〕、typecheck の正規形と対象 package の導出、ID 除去残存確認の語形クラス）は `agentdev-quality-gates` references `qg-4-final-acceptance.md` を参照する。
- **終了判定**: 契約状態記録の残存、一時資材の回収、終了判定記録の扱いは [終了前の機械検査と後片付け](references/close-acceptance-evidence.md) を適用する。`.agentdev/tmp/` の一時ファイルは回収の対象を削除し、削除できなかったものと対象外のものを完了報告の未処理事項として一覧で含め、一時ファイルの残存と削除失敗（終了判定記録の回収失敗を含む）を完了扱いの拒否の理由にしない。（Wave では）Wave スコープの一時成果物（ドメイン状態）の残留がないことを終了条件にする。squash merge 後確認（6 項目）の不合格時は「squash merge 後確認不合格時の扱い」（references/close-acceptance-evidence.md）に従い、revert・クローズ・完了扱いをせず停止記録する。
- **QG-4 独立再検査と実作業委譲**: 完了阻止条件、検査不能時の扱い、判断主体の保持は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md) を参照。

### 再開と書込み境界

未完了 STEP は Issue 本文・正規記録・PR・HEAD・worktree・Capture ファイルから復元する。マージ済み PR を再マージせず、確定済み判定を再実行しない。終了は取り込みコミット・Issue 状態・記録反映・資源回収の読み戻しを前置し、closed や resolved のみを受入証拠にせず、retained・reclamation-failed を reclaimed と報告しない。停止報告には Root Case 指定の再開入口を残し、Local の残件は `## 残課題` に記録する。

機械工程は `scripts/src/close_mechanical_steps.ts` の pre-merge / post-merge を利用し、観点評価と意味判断はモデルが行う。post-merge 報告の終了判定では、main worktree close の場合は branchGone を前提とせず（null）、それ以外の構成では作業ブランチの残存を要判断の警告として扱う。Issue 更新と PR マージ・Issue 終了は Custom Tool `agentdev_gh` を用いる。定型状態確認は case-open 配下の単一実装（collect_status_summary.ts）を利用し複製実装を持たない。

### STEP-4: main への squash merge

- mergeable UNKNOWN ポーリングとマージ前のローカル状態検査は機械工程 `scripts/src/close_mechanical_steps.ts`（phase: pre-merge）で実行し、報告 JSON の意味レビューと pr_merge 本体は `agentdev_gh` 経由でモデルが担当する。可否判定は mergeStateStatus（CLEAN）基準。
- squash merge 先は main。base が main でない PR は構造化エラーで停止する。
- マージ前に PR タイトルを Conventional Commits 形式 + (Refs #N) へ issue_update で変更し、branch HEAD の commit message の auto-close キーワード近接も常時確認する（意図しない Issue クローズ回避）。
- main へ pr_merge（squash）を実行し HEAD commit hash を記録する。merge 後は main HEAD 上で重複行実検査を前置し、CLEAN 判定単独で取り込みを受理しない。merge 後の確認は「squash merge 後確認（6 項目）」を単一の確認手順として [終了前の機械検査と後片付け](references/close-acceptance-evidence.md) の手順で適用する。不合格時は「squash merge 後確認不合格時の扱い」（references/close-acceptance-evidence.md）に従い、revert・クローズ・完了扱いをせず停止記録する。`--delete-branch` は使用しない。
- コンフリクト時は `agentdev-git-worktree` references `git-common-procedures.md` の「コンフリクト解消 rebase パス」で Level 1（実装変更なし）のみ行い、残存時は case-auto へエスカレーション停止する。
- ローカル版では取り込み実在確認後に pr_merge へ commitHash 渡しで記録し、実在確認不能時は Local Issue を `blocked` 更新する。

### STEP-5: Issue クローズ

- マージ後のみ確認可能な項目（CI 通過等）を `agentdev_gh` の issue_update で本文へ反映する（更新手順は `agentdev-issue-management` の Issue 更新手順〔更新前の本文を issue_read の body_out_file で取得し、機械的に編集して body_file へ渡す〕に従う）。
- 完了記録コメント（判定根拠必須）は `.agents/skills/agentdev-workflow-case-run/scripts/record-comments.ts` で検査してから投稿し、結果セクション更新後はセクション後コンテンツ保全を確認する（欠落時は採用せず、編集をやり直して編集前の本文へ復元する）。
- **受入評価結果の確認（issue_close 実行前、進行禁止）**: `evaluateFinalAcceptance` と `scripts/src/close_mechanical_steps.ts` の `isCloseOperationPermitted` を確認する。拒否・未確定・機械工程失敗時は issue_close を実行せず、拒否理由と未成立条件を記録して修正・再検証へ戻す。Issue 書込み完了後に fresh revision で機械工程を冪等再実行して終了判定記録を再生成し、Issue 書込みを挟まず直後に issue_close（理由: completed）を実行する。

### STEP-6: クリーンアップ・同期・Capture・永続化

- worktree・ローカルブランチは `agentdev-git-worktree` の手順で削除する。**remove 前退避ファイル掃除**: remove 前に確定済みの設計の回収の対象（3 種類: 作業ツリーのルートがメイン repo root と異なる場合の作業ツリーの `.agentdev/tmp/` 配下の資材と依存整備物、メイン repo root の `.agentdev/tmp/` 配下の当該 Case の Issue 番号に基づく名前のディレクトリ、終了判定記録）を列挙・削除する（手順は `agentdev-git-worktree` references `worktree-operations.md`「remove 前退避ファイル掃除」節）。明示パス指定、tmp/ 以外のドメイン状態は対象外、`--force` 不使用、worktree remove と branch 削除の失敗時は停止、リモート削除は GitHub 委譲。削除できなかった一時ファイルは未処理事項として完了報告の一覧へ含める。
- `git pull --ff-only` 直前に `agentdev-git-worktree` references `git-common-procedures.md` の「PR merge 前重複ファイルチェック」と「git 同期リスク事前検出」を再実行する。重複検出時は構造化エラーで停止。親Epic 更新は `agentdev-epic-tracker` に従い、全子Issue CLOSED の場合のみ自動クローズ。
- Capture 回収は PR 本文 `## Findings / Capture候補` のみを入力に intake / learning を分離する。学び検知は `agentdev-workflow-learning-promote` スキルに従いエージェント自律で行い、ユーザーに問わない。verify-only closure では capture 回収は N/A。
- `.agentdev/` 配下を commit/push する（learning と intake を同一 commit、明示パスでステージ）。コミットメッセージは `agentdev-workflow-lifecycle` の「コミットメッセージ規約」節に従い、コマンド名と Issue 番号の `#` 近接を避ける。
- 当該実行で `.agentdev/tmp/` に作成した一時ファイルは回収の対象を削除し、削除できなかったものと対象外のものを完了報告の未処理事項として一覧で含める（一覧のパスは Issue/PR の本文とコメントへ転記しない）。完了報告は結果状態別 template（`.opencode/commands/agentdev/templates/case-close/` 配下。push 失敗時は standard を使用しない）を選択し、GitHub 完了・`.agentdev` 永続化・ブランチ削除の各状態を分離して報告する。資源回収は実在の読み戻しで判断し、retained と回収失敗を区別して reclaimed と混同しない。

## 不可逆な安全境界

- HITL 承認境界: QG-4 合格後のみ squash merge、Issue close、Capture 回収を自動実行する。QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める
- mergeable UNKNOWN ポーリングの停止条件: 上限超過時はマージへ進まず、機械工程 Script は warn と終了コード 2 で報告する
- ファイル編集は対象 worktree に限定する（メインリポジトリ・他 worktree への変更禁止）
- 配布物ゼロ汚染: 配布物の本文に REQ-ID・Decision ID・docs/ 参照・トレーサビリティ metadata を直書きしない（対応関係は traceability sidecar）
- QG-1〜QG-4 の合否契約を弱めない。QG-4 の合否は agentdev-quality-gates に従う

## 統合・クローズ工程の実作業委譲と判断主体保持

読取り・検証の実作業委譲と判断主体保持の区分は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md) を正とする。

## トレーサビリティ能力の利用（QG-4 独立再検査）

必須検査が検査不能の場合は合格として扱わず、検査不能の旨を報告して完了判定とマージへ進まない。

## 重要変更の通知と結果説明（完了報告接続）

QG-4 と完了記録は case-run の Issue 記録と PR 本文に照らして重要変更の実際の成立状況を反映する。未実施変更を実施済みと記録せず、証拠照合を通知で代替しない。

## 記録とクローズ

- 完了条件チェックボックスは case-close のみが更新する（判断主体の区分は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md)）。完了記録は判定根拠を含め、結果セクションに成果物・最終判定・残件の扱いを記録する。
- 委譲実行（case-run）の結果は `agentdev-workflow-case-run` スキルの「実行担当委譲契約（外部実行アダプター）」節の構造化サマリで受け取りうる。完了判定（QG-4）はサマリ本文を根拠とせず、詳細参照先（PR 本文の検証差分・Issue コメント SSoT・検証記録）の原文・証拠を参照して行う。
- 各検証を対応記録コメントへ検証差分セクション規約で記録し、case-run の PR 本文を比較元に新規、修正済み、既出、撤回、無効を区別する。
- Epic 本文は case-close の単一書込みとし、closing 書込みと取りまとめを同一の per-Epic 排他制御・局所直列化の下で最新取得・マージ・更新する。

## 局所読取と checkpoint 引き継ぎ

大型の設計・決定文書と一時証跡は見出し・行番号で検索し、範囲指定で必要な箇所だけを参照する。長大な工程の境界では `.agentdev/tmp/<case>/checkpoint.md` に引き継ぎ情報を 2〜3 KB 以内で保存する（`<case>` は当該 Case の Issue 番号に基づく名前〔`N`、`N-` で始まる名前、`case-N`、`case-N-` で始まる名前のいずれか〕のディレクトリ）。正規状態を権威とし、checkpoint を第二の原本にしない。例外手順は [Issue 解決と QG-4](references/issue-resolution-and-qg4.md) を参照。
