# git stash 運用手順（一時退避）

stash スタックはリポジトリ全体で共有され、複数 worktree 並列環境では他セッションの退避と混在する。

## 1. detached worktree による baseline 比較（標準手順）

worktree 検証で一時退避が必要な場合 `git stash` を使わない。検証対象 worktree の working tree を変更せず、baseline commit 上の detached worktree で検証して結果を比較する。手順: baseline commit 確定（`HEAD`、PR 差分の検証では `origin/main`）→ `git worktree add --detach ".worktrees/baseline-verify" {baseline_commit}` → detached worktree 内で検証 → 結果比較で由来判定 → `git worktree remove ".worktrees/baseline-verify"`。

baseline 用 worktree は命名規則の対象外の一時領域であり、検証完了時に必ず削除する（削除時のエラーハンドリングは「削除手順」に従う）。並列セッションで同時実行する場合はパス衝突を避ける一意な接尾辞を付ける。detached worktree は検証対象の working tree と stash スタックを変更しない。

## 2. やむ得ない stash 利用時の規則

detached worktree による代替が成立しない場合に限り `git stash` の利用を認める。利用時は以下の2規則を守る。

**規則1: `@{}` 引数の引用符必須**

`stash@{N}` 形式の引数はシェルの解釈により意図しない引数へ変わる（bash のブレース展開、PowerShell のハッシュリテラル解析等）。`stash@{N}` を含む引数は必ず引用符で囲む。

**規則2: `-u` 使用時の除外 pathspec**

`git stash push -u` は未追跡ファイルを退避対象に巻き込むため、ドメイン状態（`.agentdev/` 配下）等を除外 pathspec で除外する。

```bash
git stash push -u -- . ':(exclude).agentdev/**'
```

除外対象は実行環境に応じて追加する（ビルド成果物等）。共有作業ツリー（main worktree）では、`git stash` を含むスイープ操作は並列実行安全ステージングプロシージャ（[git-common-procedures.md](git-common-procedures.md)「3. 並列実行安全ステージング」）の禁止対象である。

## 3. 複数 worktree 環境での stash 往復前確認

stash の退避（push）と復元（pop、apply）を往復する前に `git stash list` で既存エントリを確認し、`git stash show --name-only 'stash@{0}'` 等で復元対象が自セッションのものか確認する。他セッションのエントリが混在する場合、スタック先頭を暗黙復元する `pop` を使わず `git stash apply 'stash@{N}'` で明示復元する。

他セッションの stash エントリの削除（`git stash drop`）、スタック全体のクリア（`git stash clear`）は行わない。
