# Git 同期プロシージャ（pull --ff-only・重複ファイルチェック）

> **文脈**: 本ファイルは `agentdev-git-worktree` の git 同期系共通プロシージャ（手順1 実行前同期、手順7 PR merge 前重複ファイルチェック）を定義する。
> プロシージャ一覧と分岐の入口は [git-common-procedures.md](git-common-procedures.md) である。

## 1. 実行前同期（git pull --ff-only）

### 前提確認

`git status --porcelain` でローカル変更の有無を確認する。
ローカル変更が検出された場合、構造化エラーで停止する。

### 手順

1. `git status --porcelain` でローカル変更確認（前述）
2. pull 前 HEAD hash 記録: `git rev-parse HEAD`
3. `git pull --ff-only` を実行
4. pull 後 HEAD hash 取得: `git rev-parse HEAD`
5. hash 一致確認（一致 = リモートに新規コミットなし）

### エラー: ローカル変更検出

```markdown
## ローカル変更検出エラー（pull 前同期不可）

**対象ファイル**:
{git status --porcelain output}
**停止理由**: pull 前にローカル変更が存在するため、安全に pull できない
**ユーザーアクション**: ローカル変更を確認し、`git stash` / `git checkout -- <file>` 等で対応後に再実行してください
```

### エラー: pull 失敗

```markdown
## Git 同期エラー

**エラー種別**: pull --ff-only 失敗
**停止理由**: リモートに未取り込みの変更があり、fast-forward マージできない
**対象ブランチ**: {current_branch}
**ユーザーアクション**: 手動で `git pull --rebase` または `git stash && git pull --ff-only && git stash pop` を実行してください
**raw git output**:
{git_error_output}
```

### エラー: hash 不一致（自マージ以外の新規コミット検出）

pull 後 hash が pull 前 hash と不一致の場合:

1. `git log --oneline {pre_hash}..{post_hash}` で取り込まれたコミットを確認
2. 取り込まれたコミットが全て自マージコミットのみ → 継続
3. 自マージ以外のコミットが含まれる → 以下の構造化エラーで停止:

```markdown
## Git 同期エラー（hash 不一致、自マージ以外の新規コミット検出）

**事前hash**: {pre_hash}
**事後hash**: {post_hash}
**取り込まれたコミット**:
{git log output}
**停止理由**: pull により自マージ以外の新規コミットが取り込まれた。評価・承認をやり直すこと
**ユーザーアクション**: 当該コマンドを最初から再実行してください
```

## 7. PR merge 前重複ファイルチェック

PR squash merge および `git pull --ff-only` の実行前に、ローカル未コミット変更ファイルと対象 PR 変更ファイルの重複を検出する。
並列作業環境、Windows + ジャンクション環境で、PR の squash commit が取り込むファイルとローカル未コミット変更が重複した場合、STEP-6-3（実行前同期）の `git pull --ff-only` が失敗する問題を早期に検出、防止する。

### 前提確認

PR 番号が解決済みであること。
`agentdev_gh` の pr_changed_files / pr_mergeable 操作が実行可能であること。

### 手順

1. ローカル未コミット変更ファイル一覧を取得:
 ```bash
 git status --short
 ```
 出力のパス部分（ステータスコード以降）をファイル一覧とする

2. 対象 PR 変更ファイル一覧を取得:
 ```bash
 `agentdev_gh` の pr_changed_files / pr_mergeable 操作で変更ファイル一覧を取得
 ```

3. 両者の重複ファイルを特定:
 - `git status --short` のパスを正規化（前後の空白、`./` 除去）し集合 A を構築
 - PR files のパスを集合 B とする
 - 集合 A ∩ 集合 B を重複ファイルとする

4. 結果に応じた分岐:
 - **重複ファイルあり**: 以下の構造化警告を提示して merge/pull を停止し、ユーザーによる対応を促す
 - **重複ファイルなし**: 後続ステップ（merge/ pull）へ進む
 - **`agentdev_gh` の pr_changed_files / pr_mergeable 操作実行不可時**: 本チェックをスキップし、後方互換性として「1. 実行前同期」プロシージャのローカル変更検出でフォールバック検出を維持する

### 警告: 重複ファイル検出

```markdown
## 重複ファイル検出警告（PR merge / pull 前停止）

**PR番号**: {pr_number}
**重複ファイル**:
{duplicated_files}
**停止理由**: ローカル未コミット変更ファイルが対象 PR の変更ファイルと重複している。このまま merge → pull すると `git pull --ff-only` が失敗する可能性がある
**ユーザーアクション**: 以下のいずれかで対応後に再実行してください
- 変更を退避: `git stash`
- 変更をコミット: 該当ファイルを commit
- 変更を破棄: `git checkout -- <file>`
- worktree を利用して別環境で作業
```

**重要**: 重複なしの場合でも、ローカル未コミット変更が存在する場合は後続の「1. 実行前同期」プロシージャが改めて検出、停止する。
本チェックは PR 対象ファイルとの重複に特化した早期警告であり、既存のローカル変更検出を置き換えない。
