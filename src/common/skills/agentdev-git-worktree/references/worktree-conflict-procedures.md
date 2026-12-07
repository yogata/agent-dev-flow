# Merge Conflict 対応パターン（worktree 内）

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 内で merge conflict が発生した場合の対応手順を定義する。git pull/push 時の conflict 対応は [git-conflict-procedures.md](git-conflict-procedures.md) を参照する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

## worktree内でmerge conflictが発生した場合の対応手順

### 1. conflict検出時の即座停止ルール

worktree内で以下のいずれかの操作でconflictが検出された場合、即座に処理を停止しユーザーに報告する:
- `git pull --ff-only` 実行時
- `git merge` 実行時
- `git rebase` 実行時

停止時は以下の情報を報告:
- 発生した操作（例: `git pull --ff-only`）
- conflictが発生したファイル一覧
- worktreeパス

```markdown
## Merge Conflict 検出エラー

**操作**: {operation}
**worktree**: {worktree_path}
**停止理由**: merge conflictが発生したため、安全に操作を継続できません
**対象ファイル**: {conflicted_files}
**ユーザーアクション**: 手動でconflictを解決してください
```

### 2. conflictの確認

conflictが発生したファイルを確認:

```bash
git diff --name-only --diff-filter=U
```

### 3. 手動解決またはabort

**手動解決**: conflictファイルを手動で解決した場合、解決編集は継続操作の前に `git add` で stage 確定する。
stage 前に `git rebase --continue` を実行すると解消編集が rebase 完了後の状態に取り込まれず、squash merge 内容から欠落する事故（main 破壊と fix コミットの誘発）の原因となる。

**abort**: mergeの場合は `git merge --abort`、rebaseの場合は `git rebase --abort` で操作を中止する。
abort後、worktreeを元の状態に復元し、ユーザーに対応を依頼する。

### 4. squash merge 前の確認と push

squash merge の実行前に worktree が clean であることを確認する（`git status` で変更・stage 残存なしを確認）。

**重要**: push が必要な場合は `--force` ではなく `--force-with-lease` を使用する。
リモートの変更を上書きするリスクを低減するため、事前に確認が必要。
