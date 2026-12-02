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

### 2. conflict markersの確認手順

conflict markers（`<<<<<<<`, `=======`, `>>>>>>>`）が含まれるファイルを確認:

```bash
git diff --name-only --diff-filter=U
```

または

```bash
git status --short | grep '^UU'
```

### 3. 手動解決またはabort手順

**オプションA: 手動解決**
1. conflictファイルを手動で編集し、conflict markersを削除
2. 解決したファイルをstage: `git add {resolved_file}`
3. commit: `git commit -m "Resolve merge conflicts"`
4. 解決確認: `git status` でclean状態を確認

**オプションB: 操作の中止（abort）**
- mergeの場合: `git merge --abort`
- rebaseの場合: `git rebase --abort`

abort後、worktreeを元の状態に復元し、ユーザーに対応を依頼する。

### 4. 解決後のcommit手順

conflictを手動解決した場合:
1. 変更をstage: `git add -u`
2. commit: `git commit -m "Resolve merge conflicts"`
3. 必要に応じてpush: `git push`

rebase中にconflictを解決した場合:
1. 変更をstage: `git add -u`
2. rebase継続: `git rebase --continue`
3. rebase完了後push: `git push --force-with-lease`（必要に応じて）

**rebase 解消編集の永続化確認（境界跨ぎ編集の取り込み確認）**:
- rebase の解消編集は `git rebase --continue` の前に `git add` で stage 確定する。stage 前に `--continue` を実行すると解消編集が rebase 完了後の状態に取り込まれず、squash merge 内容から欠落する事故（main 破壊と fix コミットの誘発）の原因となる
- squash merge の実行前に worktree が clean であることを確認する（`git status` で変更・stage 残存なしを確認）

**重要**: force pushは慎重に実行すること。
リモートの変更を上書きするリスクがあるため、事前に確認が必要。
