# Merge Conflict・分岐ハンドリング プロシージャ

> **文脈**: 本ファイルは `agentdev-git-worktree` のコンフリクト・分岐系手順（Merge Conflict 対応パターン、Squash merge 後分岐ハンドリング手順、コンフリクト解消 rebase パス）を定義する。
> プロシージャ一覧と分岐の入口は [git-common-procedures.md](git-common-procedures.md) である。

## Merge Conflict 対応パターン

### git pull/push時のmerge conflict対応

#### 1. pull --rebase失敗時のrebase --abort手順

`git pull --rebase` 実行時にconflictが発生した場合:

1. **即座にrebaseを中止**:
 ```bash
 git rebase --abort
 ```

2. **ローカル変更を確認**:
 ```bash
 git status --short
 ```

3. **状況報告**:
 ```markdown
 ## Pull Rebase Conflict エラー

 **対象ブランチ**: {current_branch}
 **停止理由**: rebase中にmerge conflictが発生したため、rebaseを中止しました
 **ユーザーアクション**: 以下のいずれかを選択してください
 - 手動でrebaseを実行しconflictを解決: `git pull --rebase` → 手動解決 → `git rebase --continue`
 - ローカル変更をstashしてpull: `git stash && git pull --ff-only && git stash pop`
 ```

**重要**: 自動的なrebase継続は禁止。
必ずabortしてユーザーに判断を委ねる。

#### 2. pull --ff-only失敗時の対処

`git pull --ff-only` 実行時にfast-forwardマージできない場合:

1. **詳細状況の確認**:
 ```bash
 git fetch origin
 git log HEAD..origin/{branch} --oneline
 ```

2. **ローカル変更の有無を確認**:
 ```bash
 git status --porcelain
 ```

3. **状況に応じた対応**:

 - **ローカル変更なし、リモートに新規コミットあり**:
 ```markdown
 ## Pull FF-Only 失敗エラー（リモート先行）

 **対象ブランチ**: {current_branch}
 **リモートの新規コミット**: {new_commits}
 **ユーザーアクション**: 手動で `git pull --rebase` を実行してください
 ```

 - **ローカル変更あり、リモートと分岐**:
 ```markdown
 ## Pull FF-Only 失敗エラー（分岐検出）

 **対象ブランチ**: {current_branch}
 **ローカル変更**: {local_changes}
 **ユーザーアクション**: 以下のいずれかを選択してください
 - ローカル変更をコミットしてからpull
 - ローカル変更をstash: `git stash && git pull --ff-only && git stash pop`
 ```

#### 3. push拒否（remote hash不一致）時の対処

`git push` 実行時にremoteのhashが不一致の場合（非fast-forward）:

1. **詳細状況の確認**:
 ```bash
 git fetch origin
 git log HEAD..origin/{branch} --oneline
 git log origin/{branch}..HEAD --oneline
 ```

2. **状況報告**:
 ```markdown
 ## Push 拒否エラー（Remote Hash 不一致）

 **対象ブランチ**: {current_branch}
 **リモート先行コミット**: {remote_ahead_commits}
 **ローカル先行コミット**: {local_ahead_commits}
 **停止理由**: リモートとローカルで分岐しているため、安全にpushできません
 **ユーザーアクション**: 以下のいずれかを選択してください
 - リモートの変更を取り込んでからpush: `git pull --rebase` → `git push`
 - ローカルの変更をforce push（慎重に）: `git push --force-with-lease`
 ```

**重要**: `--force` ではなく `--force-with-lease` を推奨。
リモートの変更を上書きするリスクを低減するため。

3. **push失敗時の構造化エラー**（[git-commit-staging-procedures.md](git-commit-staging-procedures.md) ドメイン状態永続化プロシージャに定義済み）を適用

## Squash merge 後分岐ハンドリング手順

squash merge（`agentdev_gh` の pr_merge 操作）実行後にローカルと remote で分岐（divergent）が発生した場合のハンドリング手順。
本手順は case-close STEP-4-3 から参照される。

### 前提確認

本手順は PR squash merge 完了後に適用される。
squash merge により remote 側に1つの統合 commit が作成される一方、ローカル側には元の個別 commit が残存する場合、ローカルと remote が分岐状態となる。

### 手順

0. **remote-tracking ref 存在確認（ref 不在時の分岐）**:
 ```bash
 git rev-parse --verify origin/{branch}
 ```
 GitHub の deleteBranchOnMerge 設定（true が必須前提）によるリモートブランチ自動削除と `git fetch --prune` の組合せでは、squash merge 後に origin/{branch} の remote-tracking ref が消失し得る。
 ref が不在の場合、以降の origin/{branch} 依存の比較手順（手順1〜3）は適用外とする（比較不能）。エラーとして扱わない。
 PR が MERGED 状態であることを呼び出し元が確認した上で、reset を行わず呼び出し元 workflow の後続クリーンアップ（ローカルブランチ・worktree 削除）へ進む。

1. **ローカル先行 commit 検出**:
 ```bash
 git fetch origin
 git log origin/{branch}..HEAD --oneline
 ```
 出力が空でない場合、ローカルに remote 未 push の commit が存在する。

2. **remote 先行 commit 確認**:
 ```bash
 git log HEAD..origin/{branch} --oneline
 ```
 出力が空でない場合、remote 側に squash merge 結合 commit が存在する。

3. **内容重複確認**:
 ```bash
 git diff origin/{branch} HEAD --name-status
 ```
 ローカル先行 commit の変更ファイルと squash merge 統合 commit の変更ファイルの重複を確認する。

4. **処理分岐**:
 - **完全重複**: ローカル先行 commit の変更が squash merge に完全に含まれている場合 → `git reset --hard origin/{branch}` でローカル先行 commit を破棄し、squash merge 状態に reset する
 - **部分重複**: 一部変更が重複している場合 → ユーザーに状況を報告し、`git reset --soft origin/{branch}` での soft reset または手動解決を提案
 - **独立変更**: 重複なし、独立した変更がある場合 → ユーザーに状況を報告し、対応を委ねる

### 構造化エラー: 分岐検出時

```markdown
## Squash Merge 後分岐検出エラー

**対象ブランチ**: {current_branch}
**ローカル先行コミット**:
{git log origin/{branch}..HEAD --oneline の出力}
**remote 先行コミット**:
{git log HEAD..origin/{branch} --oneline の出力}
**重複分析**: {完全重複|部分重複|独立変更}
**ユーザーアクション**: 内容を確認し、対応を選択してください
- 完全重複: `git reset --hard origin/{branch}` で reset
- 部分重複: `git reset --soft origin/{branch}` で soft reset または手動解決
- 独立変更: 手動で状況を確認して対応
```

### 各 command の参照方法

command 側（case-close 等）には以下のように参照する:

- 「`agentdev-git-worktree` の squash merge 後分岐ハンドリング手順に従い、ローカル先行 commit 検出、内容重複確認、reset を実行」

## コンフリクト解消 rebase パス

squash merge がコンフリクトで失敗した場合（リトライ全失敗後、エラー原因がコンフリクトの場合）に実行する機械的解消パス（コンフリクト解消モデル Level 1）。
**実装変更は行わず** rebase のみ試みる。
本手順は case-close STEP-4-4 から参照される。

### rebase 実行

`git fetch origin` 後、main の remote ref を基準に `git rebase origin/main` を実行し機械的解消を試みる（rebase プロシージャは worktree-conflict-procedures.md「Merge Conflict 対応パターン（worktree 内）」参照）。
rebase 基準は PR の squash merge 先（main）と同一である。

### 分岐

- **rebase 自動解決時**: rebase が自動解決した場合は `git push --force-with-lease` で更新し、**squash merge（`agentdev_gh` の pr_merge 操作）へ戻り再マージ**する
- **rebase コンフリクト発生時**: rebase 自体がコンフリクトを発生した場合は実装変更を行わず、`git rebase --abort` で rebase を破棄し、**case-auto へエスカレーションして停止**する（コンフリクト解消モデル Level 2/3 は case-auto の責務、case-auto command Design のコンフリクト解消モデル Level 2/3 参照、extension 経由）。停止理由に「Level 1 rebase で解消不能、Level 2/3 へエスカレーション」を明記する

### 対象外

コンフリクト解消のための実装変更、ソース編集は case-close の責務外。
Level 2（コンフリクト文脈付き再委譲）、Level 3（マージ順序変更、blocked 単位の隔離）は case-auto が担う。

### 各 command の参照方法

command 側（case-close STEP-4-4 等）には以下のように参照する:

- 「`agentdev-git-worktree` のコンフリクト解消 rebase パスに従い、rebase による機械的解消を試み、失敗時は case-auto Level 2/3 へエスカレーション」
