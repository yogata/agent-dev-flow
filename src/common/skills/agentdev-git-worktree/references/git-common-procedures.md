# Git 共通処理プロシージャ

複数 command で使う git 操作の共通手順を定義する。各 command は手順名・入出力・停止条件を参照する。

## 分岐表（プロシージャの参照先）

本ファイル: 1. 実行前同期、2. ドメイン状態永続化、3. 並列実行安全ステージング、4. HEAD hash 記録、5. 未コミット変更検出、6. ブランチ・worktree削除、7. merge 前重複ファイルチェック、9. git 同期リスク事前検出、Conflict 対応パターン、squash merge 後分岐ハンドリング、解消 rebase パス、worktree 内 conflict 対応。[windows-git-procedures.md](windows-git-procedures.md): 8. Windows + worktree の git 操作フォールバック、10. Windows git 出力のエンコーディング処理。

## 1. 実行前同期（git pull --ff-only）

`git status --porcelain` でローカル変更を確認し検出時は構造化エラーで停止（自動破棄・stash は行わない）。手順: pull 前 HEAD hash 記録 → `git pull --ff-only` → pull 後 hash 取得 → hash 一致確認。pull 失敗は構造化エラーで停止。hash 不一致（自マージ以外の新規コミット取り込み）は `git log --oneline {pre_hash}..{post_hash}` で確認し、自マージ以外を含む場合は評価・承認をやり直すため停止する。

## 2. ドメイン状態永続化（git add + commit + push）

`.agentdev/` 配下の変更を commit / push する共通手順。

1. `git diff --name-only` で変更ファイルを確認する（変更なし時は「変更なし」と報告）
2. 「3. 並列実行安全ステージング」に従い明示パスでステージ・コミットする（Conventional Commits 形式の message）
3. `git push` を実行する。失敗時は構造化エラーで停止

push 失敗の認証起因分類（認証失敗〔`Authentication failed`、`403` / `401` 等の認証拒否出力〕、対話要求、タイムアウト。判定不能時は「非認証起因」）: 認証起因時は待機の継続で復帰を試みず、必要な処置と再開条件を報告して停止する。同一条件での長時間待機の無条件再試行をしない。認証の設定・選定規律の所有は実行環境側、本プロシージャは分類と報告までを扱う。資格情報の値を証跡・ログへ出力しない。

## 3. 並列実行安全ステージング（concurrent-safe staging）

共有作業ツリー（main worktree）で複数セッションが並行実行される環境のステージ・コミット規律。`case-run` の隔離 worktree は index が独立のため対象外。

1. **スイープ操作禁止**（共有作業ツリーで実行しない）: `git add -A` / `git add .` / `git commit -a` / `git checkout .` / `git reset --hard` / `git stash` / 非所有パスへの `git checkout -- <path>` / `git restore <path>`
2. **明示パス義務付け**: ステージは `git add <path>` / `git rm <path>` の明示パス指定のみ許可（親ディレクトリ一括スコープ禁止）。コミットは `git commit -- <paths>`（`--only` pathspec 形式）
3. **Form Zero**: 変更を未ステージ状態で残さず、同一ステップ内で明示パスによりステージ・コミットを完結する

停止条件: スイープ操作要求検出時、明示パス指定なしの一括 `git add` 検出時は当該操作を行わず停止する。未ステージの変更残存時は即時ステージ・コミットするか停止する。全 command は本プロシージャに従い、command 側にはプロシージャ名と停止条件のみを記述する。

## 4. PR merge 前 HEAD hash 記録

`agentdev_gh` の pr_merge 操作実行前に `git rev-parse HEAD` で HEAD commit hash を記録（自マージ検出で使用）。

## 5. 未コミット変更検出

worktree 内で `git status --short` を実行し、未コミット変更あり時は検出内容を報告してユーザーの指示に従う（自動破棄・コミットは行わない）。

## 6. ブランチ、worktree削除

`references/worktree-operations.md`「削除手順（クリーンアップ・ブランチ削除）」に準拠する（ローカルブランチ削除と条件付き `-D` 許可を含む）。削除対象はローカル限定、リモートは deleteBranchOnMerge に委譲される。

## 7. PR merge 前重複ファイルチェック

PR squash merge と `git pull --ff-only` の実行前に、ローカル未コミット変更ファイル（`git status --short` 正規化集合 A）と対象 PR 変更ファイル（`agentdev_gh` の pr_changed_files / pr_mergeable で取得。集合 B）の重複を検出する。重複時は構造化警告で merge / pull を停止しユーザー対応を促す。`agentdev_gh` 操作実行不可時は本チェックをスキップし「1. 実行前同期」のローカル変更検出へフォールバックする（早期警告であり既存検出を置き換えない）。

## 9. git 同期リスク事前検出

`git pull --ff-only` 実行前に 3 リスクを事前検出し、安全な代替同期手順を選択する（case-close STEP-6-3 から参照。pull を伴わない PR base 移動判定は対象外）。同期対象ブランチは `main`。

リスク1（dirty tree: `git status --porcelain` が空でない）は構造化エラーで停止。リスク2（ref lock 競合: `.git/index.lock` 存在または並列実行コンテキスト）は直列化待機し解放後に再試行する（上限超過時は停止）。リスク3（main 以外のブランチ占有: `git rev-parse --abbrev-ref HEAD` が main 以外）は `git fetch origin main:main` による非チェックアウト同期。リスク1 と 2/3 の併存時はリスク1 優先で構造化エラー停止。

`git fetch origin main:main` はブランチを切替えずにローカル main ref を更新する。ローカル main がリモートから分岐している場合は non-fast-forward エラーのため構造化エラーで停止しユーザー判断を仰ぐ。

## Merge Conflict 対応パターン

- pull --rebase 失敗時: 即座に `git rebase --abort` し、構造化エラーで報告してユーザー判断に委ねる（自動的な rebase 継続は禁止）
- pull --ff-only 失敗時: `git fetch origin` 後の `git log`・`git status --porcelain` で状況確認し構造化エラーで停止
- push 拒否時: 双方の `git log` で分岐状況を確認し、`--force` ではなく `--force-with-lease` を含む構造化エラーで報告する（push 失敗の構造化エラーは「2. ドメイン状態永続化」に定義）

## Squash merge 後分岐ハンドリング手順

squash merge（`agentdev_gh` の pr_merge 操作）後にローカルと remote で分岐が発生した場合のハンドリング（case-close STEP-4-3 から参照）。

0. `git rev-parse --verify origin/{branch}` で remote-tracking ref 存在を確認。ref 不在時は比較手順を適用外とし（エラー扱いにしない）、PR が MERGED であることを確認して reset せず後続クリーンアップへ進む
1. ローカル先行 commit 検出（`git log origin/{branch}..HEAD --oneline`）、remote 先行確認（`git log HEAD..origin/{branch} --oneline`）、内容重複確認（`git diff origin/{branch} HEAD --name-status`）を実行する
2. 完全重複は `git reset --hard origin/{branch}` で破棄、部分重複は `git reset --soft origin/{branch}` または手動解決を提案、独立変更はユーザーに報告し対応を委ねる

## コンフリクト解消 rebase パス

squash merge がコンフリクトで失敗した場合の機械的解消パス（Level 1）。**実装変更は行わず** rebase のみ試みる（case-close STEP-4-4 から参照）。

- rebase 実行前に事前競合検出を行う: `git fetch origin` 後 `git merge-tree --write-tree HEAD origin/main` を実行し、競合検出時（終了コード 1）は rebase を開始せず case-auto へエスカレーションして停止する（停止理由に「Level 1 rebase で解消不能、Level 2/3 へエスカレーション」を明記）
- `git fetch origin` 後 `git rebase origin/main` を実行する（rebase 基準は squash merge 先と同一）
- rebase 自動解決時は `git push --force-with-lease` で更新し、squash merge へ戻り再マージする
- `--force-with-lease` を使用する場合は push 前に `git rev-parse origin/{branch}` で旧 tip を記録し、`--force-with-lease=<branch>:<旧tip>` 形式で期待値を明示する（bare の `--force-with-lease` は remote-tracking ref を暗黙の期待値とするため、旧 tip の記録と期待値の明示を省略しない）
- rebase がコンフリクトを発生した場合は `git rebase --abort` で破棄し、**case-auto へエスカレーションして停止**する（停止理由に「Level 1 rebase で解消不能、Level 2/3 へエスカレーション」を明記。Level 2/3 は case-auto 責務）

## worktree 内 merge conflict 対応

- conflict 検出（pull・merge・rebase 時）は即座に停止し、発生した操作・conflict ファイル一覧・worktree パスを構造化エラーで報告する（確認: `git diff --name-only --diff-filter=U`）
- 手動解消は競合行の所在ではなく pin が検査する存在集合の正を基準に行う（conflict marker の前後の採否ではなく、解消後の内容が pin の存在集合検査を満たすことを基準に編集する。Level 2/3 の解消実行は case-auto 責務）
- 手動解決編集は継続操作の前に `git add` で stage 確定する（stage 前の `git rebase --continue` は解消編集の欠落事故を誘発）
- 中止は `git merge --abort` / `git rebase --abort` で行い、worktree を復元してユーザー対応を依頼する
- squash merge 前に worktree が clean であることを確認する。push は `--force` でなく `--force-with-lease` を使用する
