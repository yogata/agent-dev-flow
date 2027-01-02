---
name: agentdev-git-worktree
description: Manages git worktree creation, switching, and cleanup based on Issue numbers; use when managing worktrees.
---

# agentdev-git-worktree

GitHub Issue 番号に基づき、git worktree の作成・切替・検証・削除を安全に行う。

## 命名・分離規約

- 配置先はリポジトリ直下の `.worktrees/<issue>-<type>` を基本とする。
- 作業は割り当てられた worktree root 配下でのみ行い、メインリポジトリや他 worktree を編集しない。
- ブランチ削除・worktree 削除は、マージ完了と未コミット変更ゼロを確認してから行う。

## 依存整備・検証注意

- worktree で `node_modules` が不足する場合は `bun install` または既存依存への junction で整備し、整備後に再実行する。
- worktree 側の `.opencode/` では plugins やリポジトリローカル実体が伝播しない場合がある。構造系テストが実行できないときはメインリポジトリからの読取専用実行（`--root <worktree>`）で補完し、実行環境を明記する。

## クリーンアップ

- PR マージ・Issue クローズ後に `git worktree remove` と不要ローカルブランチ削除を行い、`git worktree prune` で参照を整理する。
