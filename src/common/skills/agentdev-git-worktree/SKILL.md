---
name: agentdev-git-worktree
description: Manages git worktree creation, switching, and cleanup based on Issue numbers; use when managing worktrees.
---

# `agentdev-git-worktree`

GitHub Issue 番号に基づき安全かつ一貫性のある方法で git worktree を作成・管理・削除する。

## 命名規則

| 項目 | 命名パターン |
|------|-------------|
| worktreeディレクトリ | `.worktrees/{N}-{type}` |
| ブランチ名 | `{type}/issue-{N}` |

### `{type}` の定義

| 値 | 使用条件 |
|----|----------|
| `feature` | 機能追加、enhancement |
| `fix` | バグ修正、bug |
| `refactor` | リファクタリング、保守作業 |
| `chore` | ドキュメント、雑務 |
| `definition` | case-open の設計PR 用 |
| `definition-amend` | case-revise の設計修正PR 用 |

work_type判定は `agentdev-workflow-lifecycle` を参照。設計系ブランチの遠隔削除は行わず GitHub の deleteBranchOnMerge に委譲する。

作成元、PR の base、rebase・同期基準、squash merge 先、後続 Wave の作業起点は main（`origin/main`）。並列 Wave 実行時と PR merge 後再開時は worktree 作成前に `git fetch origin` を実行し、`origin/main` 最新 commit hash と `git rev-parse HEAD` を比較し差分があれば既存 worktree を削除し再作成する。

worktree 検証での一時退避に `git stash` を使わない（detached worktree による baseline 比較を標準とする。やむ得ない stash 利用時の規則は `references/worktree-stash-procedures.md` を参照）。

## 安全境界

- HITL 承認境界: commit、push、merge、ユーザー確認を自判断で代行しない
- worktree 分離: ファイル編集と git 操作は引き渡された worktree root 配下に限定する
- QG-1〜QG-4 の合否契約: 品質ゲートの合否判定を省略・再解釈せず、判定材料と承認を代替しない
- 配布物ゼロ汚染: 配布物（`src/` 配下）の本文・コメントに発番済み識別子、`docs/` 参照、開発用トレーサビリティ情報を混入させない

## 返却と確認の規律

親への返却は 8 項目の構造化サマリ（上限目安 1,500 文字）とする。単一ファイルの限定的確認を超える調査・検査・修正はサブエージェントへ委譲し、親は子の生ログを読み戻さずサマリと参照だけを確認する。

## 参照先

| トピック | 参照先 |
|----------|--------|
| 作成、削除、write guard、検証環境、標準運用、checker 実行 | `references/worktree-operations.md`（入口・分岐表） |
| commit・sync・conflict の共通 git 手順 | `references/git-common-procedures.md`（入口・分岐表） |
| worktree 検証時の一時退避（stash 運用） | `references/worktree-stash-procedures.md` |
| bun test 実行の環境前提・依存整備 | `references/worktree-bun-test-environment.md` |
| 削除失敗時のフォールバック | `references/worktree-remove-fallbacks.md` |
| Windows git 出力のエンコーディング処理 | `references/windows-git-procedures.md` |

## 禁止事項

- worktreeプレフィクスを含まないパスでのファイル操作禁止
- `--force` によるダーティworktreeの強制削除禁止
- メインリポジトリ内でのファイル編集禁止（case-run中）
- worktree ライフサイクルに伴うブランチクリーンアップは禁止事項の対象外

## Script と Custom Tool の呼び出し

- GitHub Issue/PR 操作は Custom Tool `agentdev_gh` を標準とし、`gh` CLI 直接実行時のみ `references/windows-git-procedures.md`「Windows git 出力のエンコーディング処理」を適用する
- 決定的な待機・再試行は本文に数値を置かず、操作を所有する Script または Custom Tool のコードが担う
