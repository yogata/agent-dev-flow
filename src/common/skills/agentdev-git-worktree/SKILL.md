---
name: agentdev-git-worktree
description: Manages git worktree creation, switching, and cleanup based on Issue numbers. USE FOR: creating worktrees, switching between branches, cleaning up completed worktrees (branch cleanup included). DO NOT USE FOR: basic git operations like commit/push/pull, branch management without worktrees, merge conflict resolution.
---

# `agentdev-git-worktree`

GitHub Issue 番号に基づいて、安全かつ一貫性のある方法で git worktree を作成、管理、削除する。

## 命名規則

| 項目 | 命名パターン | 例 |
|------|-------------|-----|
| worktreeディレクトリ | `.worktrees/{N}-{type}` | `.worktrees/516-fix` |
| ブランチ名 | `{type}/issue-{N}` | `fix/issue-516` |

### `{type}` の定義

| 値 | 使用条件 |
|----|----------|
| `feature` | 機能追加、enhancement |
| `fix` | バグ修正、bug |
| `refactor` | リファクタリング、保守作業 |
| `chore` | ドキュメント、雑務 |
| `definition` | case-open の設計PR 用（worktree: `.worktrees/{N}-definition`、branch: `definition/issue-{N}`） |
| `definition-amend` | case-revise の設計修正PR 用 |

work_type判定は `agentdev-workflow-lifecycle` を参照。
`definition`・`definition-amend` の作成元は origin/main（既存と同一）であり、作成・削除の詳細手順は `references/worktree-operations.md` を参照する。設計系ブランチの遠隔削除は行わず、GitHub の deleteBranchOnMerge 自動削除に委譲する。

## main 基準の worktree 操作

worktree の作成元は main を参照する。
worktree の作成元、PR の base、rebase・同期基準、鮮度確認、squash merge 先、Epic 後続 Wave の作業起点は main を参照する。

## main の鮮度確認

並列 Wave 実行時、PR merge 後再開時は、worktree 作成前に `git fetch origin` を実行し main の鮮度を確認する。
これは古い commit 基準の worktree による DIRTY/CONFLICTING を防止するためである。
確認対象は `origin/main` である。

- **Wave 2 以降**: Wave 1 の PR merge 後に `git fetch origin` → main の最新 commit を確認してから worktree 作成
- **case-run 再開時**: 前回ケースの PR merge 後に再開する場合も同様
- **確認手順**: `git fetch origin` 後、`git log --oneline origin/main -1` で最新 commit hash を確認。`git rev-parse HEAD` と比較し、差分がある場合は worktree を最新の main から再作成（既存 worktree がある場合は削除して再作成）

## stash 運用（worktree 検証時の一時退避）

worktree 検証での一時退避に `git stash` を使わない。
detached worktree による baseline 比較を標準手順とする。
やむ得ない stash 利用時の規則（`@{}` 引数の引用符必須、`-u` 使用時の除外 pathspec）と複数 worktree 環境での stash 往復前確認は `references/worktree-stash-procedures.md`「git stash 運用手順（一時退避）」を参照。

## 参照先

| トピック | 参照先 |
|----------|--------|
| 作成、削除、ブランチ操作の詳細 | `references/worktree-operations.md`（入口・分岐表） |
| worktree 検証時の一時退避（stash 運用） | `references/worktree-stash-procedures.md` |
| bun test 実行の環境前提（worktree 構造的制約、node_modules 未伝播） | `references/worktree-bun-test-environment.md` |
| git pull/push/hash検証の共通手順 | `references/git-common-procedures.md` |
| Windows git 出力のエンコーディング処理 | `references/windows-git-procedures.md` |

## 禁止事項

- worktreeプレフィクスを含まないパスでのファイル操作禁止
- `--force` によるダーティworktreeの強制削除禁止
- メインリポジトリ内でのファイル編集禁止（case-run中）
- worktree ライフサイクルに伴うブランチクリーンアップは禁止事項の対象外
