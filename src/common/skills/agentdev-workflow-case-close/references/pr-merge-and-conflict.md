# STEP-4: PR マージ・コンフリクト解消（pr-merge-and-conflict）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-4 詳細である。
> PR squash マージ、base 移動判定、mergeable UNKNOWN ポーリング、先行 commit 検出、コンフリクト Level 1 rebase パスを提供する。

## Purpose

PR を main へ squash マージし、base 移動判定、mergeable UNKNOWN ポーリング、先行 commit 検出、コンフリクト Level 1 rebase パスを処理する。

## Input Resolution

1. SSoT 再構成: PR の mergeable 状態と mergeStateStatus、ローカル/remote の commit 状態、base 移動判定結果（ローカル git 由来）
2. identifier 保持: PR番号、Issue番号
3. 最小 scalar: ポーリング試行回数（上限は gh-cli 手続き側が所有）
4. runtime artifact: なし

## Preconditions

- 単一 Issue クローズ ルート
- STEP-3 で docs 検証合格

## Result

- マージ済みPR
- HEAD commit hash 記録
- コンフリクト Level 1 解消完了、または case-auto Level 2/3 エスカレーション

## Procedure

### STEP-4-1: squash merge 先の確認

squash merge 先は main とする。

- **確認**: PR の base が main であることを前提とし、PR base と squash merge 先が一致しない場合は処理を進めず構造化エラーとして扱う

**base 移動判定**: 並行セッションが main へ push すると、PR 作成時点から base（main）が移動する。base 移動判定はローカル git で行う。

```bash
git fetch origin main
git rev-parse origin/main
```

`git fetch origin main` で remote-tracking を更新した後、`git rev-parse origin/main` で base（main）の先端 commit hash を取得する。
`git merge-base HEAD origin/main` の結果が origin/main の先端と一致しない場合、base は移動している。

> **baseRefOid 誤認注意**: baseRefOid の表示は再計算完了後も遅延し得る（並行 push 直後に旧 main を表示し続けた実測に基づく）。baseRefOid を base 移動判定の情報源に使わず、判定は上記のローカル git のみで行う。

base 移動の検出は squash merge を妨げない。squash merge 可否は STEP-4-2 の mergeStateStatus（CLEAN）基準で判断し、base 移動判定結果は Evidence に記録する。

### STEP-4-2: squash merge 前の mergeable UNKNOWN ポーリング（機械工程の script 呼び出し）

mergeable UNKNOWN ポーリングと squash merge 前のローカル状態検査は、工程別 script `scripts/src/close_mechanical_steps.ts`（phase: pre-merge）の呼び出しで実行する（mergeable 取得ポーリング〔既定 10 秒間隔・CONFLICTING 遷移時は要判断〕、worktree 検査・チェックボックス抽出・AUTOGEN 差分検出・traceability check・full integrity suite・textlint 最終検査・実行構成表解析を 1 回の呼び出しで実行し報告 JSON を返す）。報告 JSON の意味レビューと pr_merge 本体はモデルが `agentdev_gh` 経由で担当する。

squash merge 可否の判定は pr_mergeable の mergeStateStatus（CLEAN）を基準とする。ポーリング上限超過（GitHub 側の再計算遅延）と infra-transient（ツール基盤故障・4条件同時成立。判定の正規所有は case-auto Design「停止理由分類」節）は区別する。step 構成・停止報告の記載要件・ポーリング契約の維持条件は [merge-mechanics-details.md](merge-mechanics-details.md) を参照する。

### STEP-4-3: PR merge 実行

**PR タイトルの事前変更**: pr_merge 操作は squash コミットタイトルを制御できない。マージ実行前に `agentdev_gh` の issue_update で PR タイトルを Conventional Commits 形式 + (Refs #N) 形式へ変更する（squash コミットタイトル経由の auto-close キーワード解釈による意図しない Issue クローズ回避）。

**Issue タイトル不変との区別**: 本変更は PR タイトルへの操作であり対象 Case Issue のタイトル変更ではない。case-run / case-close では状態の進行・停止・完了のみでは Issue タイトルを変更しない（`<workflows/issue-title-policy>` Design「付与と更新の場面」節参照。更新理由の限定は Design を参照）。

**merge 前 branch HEAD commit message 確認（前置・常時確認）**: branch HEAD の commit message に auto-close キーワード（fixes、closes、resolves 等）と Issue 番号の近接が残存する場合も、マージ経由で意図しない Issue クローズが発生し得る。マージ実行前に確認する（疑わしい場合に限定せず常時実施を既定とし、PR タイトル変更で省略しない）。検出時の処置:

- commit message を修正（当該コミットの message 再作成）または rebase で書き換えてから、マージを再試行する
- 修正は commit message の文面変更のみとし、実装内容（コミットの tree）を変更しない

STEP-4-1 で確認した main へ `agentdev_gh` の pr_merge（squash 方式）を実行 → HEAD commit hash 記録（`agentdev-git-worktree` skill に従い）。

**Squash merge 失敗時のリトライ**: 本書が所有する「squash merge リトライ手順」に従う（待機間隔5秒、最大試行回数は初期試行 + 5回リトライ、各試行のログ記録、全試行失敗時のフォールバックは template `.opencode/commands/agentdev/templates/case-close/standard.md` 参照）。

**対応記録コメント**: テンプレート `.agents/skills/agentdev-workflow-templates/templates/issue_comment_*.md` を Read し、`agentdev_gh` の comment_create で Issue に追加する（成功応答は読み戻し検証済み）。

**対応記録コメントへの検証差分記録**: case-close が実施した各検証（QG-4 完了条件評価、docs 検証・配布依存境界 最終 gate、トレーサビリティ独立再検査等）について、対応記録コメントへ検証差分を記録する。形式は `agentdev-workflow-templates` の検証差分セクション規約（PR テンプレート形式と同一のテーブル）に従い、実行工程 case-close の行として検証種別、検証結果、finding 差分（新規、修正済み、既出、撤回、無効の5分類）を記録する。finding 差分は前段階（case-run）の PR 本文検証差分セクションの記録との差分で分類し、同種検証の工程間比較を可能にする。品質ゲート完了報告の既存の修正証跡記録を本記録で置換しない。

**`--delete-branch` 使用禁止**: PR マージ時に `--delete-branch` オプションを使用しない（マージと同時にブランチ削除を実行すると、アクティブ worktree に checkout されたブランチで local 削除が失敗する local checkout 副作用があるため）。
ブランチ削除は STEP-6 で独立実施する。

### STEP-4-4: Squash merge 後のローカル先行 commit 検出・処理

squash merge 完了後、remote 未 push のローカル先行 commit が存在する場合は `agentdev-git-worktree` の「Squash merge 後分岐ハンドリング手続き」に従い、先行 commit 検出、内容重複確認、reset を実行する。
本処理により `git pull --ff-only` 失敗を予防する。

### STEP-4-5: コンフリクト解消 rebase パス（Level 1）

squash merge がコンフリクトで失敗した場合（STEP-4-3 リトライ全失敗後、エラー原因がコンフリクト）に実行する機械的解消パス（Level 1）。

`agentdev-git-worktree` の「コンフリクト解消 rebase パス」に従い、rebase による機械的解消を試みる。

- **実装変更は行わず** rebase のみ
- **rebase 自動解決時**: squash merge（STEP-4-3）へ戻り再マージ
- **rebase コンフリクト発生時**: case-auto へエスカレーションして停止する（コンフリクト解消モデル Level 2/3 は case-auto の責務）

**rebase 解消編集の永続化確認（境界跨ぎ編集の取り込み確認）**:
- rebase 解消編集は `git rebase --continue` の前に `git add` で stage 確定し、squash merge 再実行の前に worktree が clean であることを確認する（`agentdev-git-worktree`「Merge Conflict 対応パターン」参照。stage 前の `--continue` は解消編集の squash merge 内容からの欠落を招く）
- merge 後は main 上で再検証する（該当検査を main HEAD で再実行し、rebase 解消編集の取り込みを確認する）

### STEP-4-6: merge 後重複行実検査（取り込み受理の最終確認）

直列連続マージ時、GitHub squash merge の無音畳み込みにより mergeStateStatus が CLEAN でも本文の重複行が混入し得る。CLEAN 判定単独では取り込み受理とせず、merge 後に main HEAD 上で該当行カウントを grep 等で確認し、超過時は重複解消してから再検査する。検査対象行の特定基準、STEP-4-4 との目的差、CLEAN 単独受理禁止の詳細は [merge-mechanics-details.md](merge-mechanics-details.md) を参照する。

## ローカル版 PR マージ（取り込み）の手順

ローカル版（consumer-generated 環境）では GitHub PR が存在しないため、ローカル版 case-close がローカル Git 上で取り込み（merge / squash 方式）を実行する（`agentdev_gh` は取り込みを実行せず記録 VERIFY を担う）。取り込み実行、コミットハッシュ実測、取り込み実在確認（意味突合）、commitHash 渡しと記録、blocked 更新の 5 手順と必須記録項目の正（ローカルIssue共通スキーマ Design「マージ結果の記録方針」節）は [merge-mechanics-details.md](merge-mechanics-details.md) を参照する。

## Evidence

- squash merge 先確認結果、base 移動判定結果（origin/main 先端 hash と merge-base 比較）、mergeable 状態とポーリング記録、mergeStateStatus 判定結果、merge 結果と HEAD commit hash、対応記録コメント VERIFY 結果、先行 commit 検出結果、rebase 試行結果

## Completion Verification

- squash merge 先（main）確認済み。base 移動判定をローカル git で実施し Evidence 記録済み。PR がマージ済みで HEAD commit hash 記録済み。Level 1 rebase 失敗時はエスカレーション停止していること

## Resume-Idempotency

- マージ済み PR（durable state）で再実行を判定し、再マージしない。ポーリングとリトライは gh-cli 手続きの契約に従い冪等再実行可能

## resume point

- squash merge 先確認状態（main）
- base 移動判定結果（STEP-4-1）
- mergeable 状態、ポーリング実行状態
- PR merge 実行結果、HEAD commit hash
- 先行 commit 検出・処理結果（STEP-4-4）
- コンフリクト発生時の Level 1 rebase 試行結果、Level 2/3 エスカレーション状態

## 関連 STEP

- 前: STEP-3（docs-and-spec-promotion）
- 次: STEP-5（cleanup-and-capture）

## 関連 Capability Skill

- Custom Tool `agentdev_gh`（pr_merge、pr_mergeable）+ workflow 側手順（mergeable UNKNOWN ポーリング、squash merge リトライ、対応記録コメントテンプレート）
- `agentdev-git-worktree`: HEAD commit hash 記録、squash merge 後分岐ハンドリング、コンフリクト解消 rebase パス、git 同期リスク事前検出
- `agentdev-workflow-templates`: 対応記録コメントテンプレート

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（PR の CI 通過確認、CI 失敗時は case-run に差し戻す）
- ガードレール・不変条件（GitHub Issue/PR 操作は Custom Tool `agentdev_gh` へ委譲、gh コマンド直接記述禁止、`POL-gh-io-delegation`）
- ガードレール（squash merge 実行前に mergeable 状態を事前確認し UNKNOWN の場合はポーリング待機、ポーリング省略して UNKNOWN 状態のままマージ試行禁止）
