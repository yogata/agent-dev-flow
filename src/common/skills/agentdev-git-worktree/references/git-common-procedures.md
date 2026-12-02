# Git 共通処理プロシージャ

複数 command で使う git 操作の共通手順、構造化エラーメッセージを定義する。
各 command は詳細本文ではなく、ここで定義する手順名、入出力、停止条件を参照する。

## 分岐表（プロシージャの参照先）

| 手順 | 参照先 |
|---|---|
| 1. 実行前同期（git pull --ff-only）、7. PR merge 前重複ファイルチェック | [git-sync-procedures.md](git-sync-procedures.md) |
| 2. ドメイン状態永続化（git add + commit + push）、3. 並列実行安全ステージング | [git-commit-staging-procedures.md](git-commit-staging-procedures.md) |
| 4. PR merge 前 HEAD hash 記録、5. 未コミット変更検出、6. ブランチ、worktree削除 | 本ファイル |
| 8. Windows + worktree 環境の git 操作フォールバック、10. Windows git 出力のエンコーディング処理 | [windows-git-procedures.md](windows-git-procedures.md) |
| 9. git 同期リスク事前検出 | [git-sync-risk-procedures.md](git-sync-risk-procedures.md) |
| Merge Conflict 対応パターン、Squash merge 後分岐ハンドリング手順、コンフリクト解消 rebase パス | [git-conflict-procedures.md](git-conflict-procedures.md) |

---

## 4. PR merge 前 HEAD hash 記録

`agentdev_gh` の pr_merge 操作実行前に `git rev-parse HEAD` で現在の HEAD commit hash を記録する。
自マージ検出で使用する。

---

## 5. 未コミット変更検出

worktree 内で `git status --short` を実行し、未コミット変更の有無を確認する。

- **未コミット変更あり**: 検出内容を報告し、ユーザーの指示に従う。自動的な破棄、コミットは行わない
- **未コミット変更なし**: そのまま次の手順へ進む

---

## 6. ブランチ、worktree削除

→ `agentdev-git-worktree` SKILL.md の「worktree削除手順」セクションに準拠。
ローカルブランチ削除、squash merge 後の条件付き `-D` 許可を含む。削除対象はローカルブランチと worktree に限定され、リモートブランチは GitHub の deleteBranchOnMerge 設定による自動削除に委譲される。

---

## 各 command の参照方法

command 側には共通処理の詳細本文ではなく、使用するプロシージャ名と停止条件のみを記述する:

- 「`agentdev-git-worktree` の実行前同期プロシージャに従い `git pull --ff-only` を実行」
- 「`agentdev-git-worktree` のドメイン状態永続化プロシージャに従い commit/push を実行」
- 「push 失敗時は構造化エラーで停止（ドメイン状態永続化プロシージャのエラー形式）」
- 「`agentdev-git-worktree` の並列実行安全ステージングプロシージャに従い、明示パス（`git add <path>`/ `git rm <path>`）でステージし、`git commit -- <paths>`（--only pathspec 形式）でコミットする。スイープ操作（`git add -A`/ `git add .`/ `git checkout .` 等）は禁止。`.agentdev/` 全体の一括 `git add` は禁止し当該 command の専用サブディレクトリ、明示パスに限定する。削除、変更は同一ステップで即時ステージ、コミットする（Form Zero）」
