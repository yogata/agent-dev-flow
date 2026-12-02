# 削除手順（クリーンアップ・ブランチ削除）

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree・設計側 worktree・ローカル設計系ブランチの削除手順とクリーンアップを定義する。削除失敗時のフォールバックは [worktree-remove-fallbacks.md](worktree-remove-fallbacks.md) を参照する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

設計側 worktree（`.worktrees/{N}-definition`）とローカル設計系ブランチ（`definition/issue-{N}`）の削除（case-ready が設計PR の merge を完結した後、draft / RU 削除と同一の lifecycle 位置で実行）も本手順に従う。削除対象はローカルに限定され、遠隔の設計系ブランチは削除せず、GitHub の deleteBranchOnMerge 自動削除に委譲する。

**追跡済みファイル削除禁止**: クリーンアップ操作中は追跡済みファイルを削除してはならない。
削除対象は未追跡ファイルのみ（実行時作業領域配下の一時ファイル、ビルド成果物等）。

**cleanup 判定の運用規律（Case #4083。実害 Case #4005・#4026 等の学習由来）**:

- **コマンド分離**: untracked ファイル削除判定は「内容確認 → 中止判断 → 削除実行」を別 bash コマンドに分離して実行する。1コマンドに確認と削除を連結すると、確認結果の目視判断を飛ばして削除が走るため行わない
- **所有 run 照合**: 並行 case-auto 環境では `.agentdev/` 配下の当日タイムスタンプ物を自 run の一時物と断定せず、観測メタデータ（workflow・subject 等）で所有 run を照合する。自 run 由来でない検出は削除対象から除外し、そのまま残す
- **具体ファイル名個別指定**: 後片付けの削除は自分が作成した具体ファイル名を個別指定する
- **wildcard 禁止**: 削除に wildcard を使用しない（連番・タイムスタンプ等の衝突し得るパターンでの共有領域 wildcard 削除は禁止）

## 1. 未追跡ファイルのクリーンアップ

worktree 内の未追跡ファイル（実行時作業領域配下の一時ファイル、ビルド成果物等）が `git worktree remove` エラーの原因になるため削除:

**Windows**: `git -C ".worktrees/{N}-{type}" clean -fd`
**POSIX**: `git -C ".worktrees/{N}-{type}" clean -fd`

**重要**: 追跡済みファイル（ドメイン状態を含む可能性あり）は削除禁止。
未追跡ファイルのみを削除対象とする。
未追跡ファイルが存在しない場合はエラーにせず続行。

## 1.5 remove 前退避ファイル掃除

`git worktree remove` の実行前に、worktree 内の退避ファイル（`.agentdev/tmp/`〔worktree root 相対〕配下の checker stdout / stderr 分離退避、検査入力 JSON 等の一時ファイル）を列挙し、削除する。あわせて、依存整備物（`node_modules`・`vendor/` 等の gitignore 対象で本検証のために作成した整備実体。整備手段は [worktree-bun-test-environment.md](worktree-bun-test-environment.md)「bun test 実行の環境前提」の依存整備〔junction 作成・bun install〕）も掃除対象へ含める（削除は明示パス指定で行う。junction は node fs.rmdirSync でエントリのみを削除し、参照先の main 側 `node_modules` は破壊しない）。

1. **列挙**: `ls .agentdev/tmp/`（worktree root 相対）で退避ファイルを列挙し、件数を記録する
2. **削除**: 列挙した退避ファイルを削除する。ドメイン状態（`.agentdev/` 配下の tmp/ 以外）は削除対象外とする
3. **--force 不使用の維持**: worktree remove は `--force` を付けずに実行する（現行運用の維持）。未コミット変更・未掃除の退避ファイルが残っている場合は remove が失敗するため、失敗時に退避ファイルの残存を再確認して掃除してから再試行する

## 2. worktreeの削除

```bash
git worktree remove ".worktrees/{N}-{type}"
```

**削除前のシェル cwd ハンドル解放**: 永続シェルセッションの `workdir` が削除対象 worktree パス（またはその配下）を指している場合、cwd ハンドルがディレクトリを掴んだままとなり、`git worktree remove` の成功後も空ディレクトリが残留する（Windows 環境で顕著）。
削除を実行する前に、削除操作に使用するセッションの `workdir` をリポジトリルート（`.worktrees/` を含まないパス）へ変更し、当該 worktree パスに対する cwd ハンドルを解放してから削除を実行する。

**解放不能時の削除完了判定**: 削除実行セッション以外のシェルセッションが worktree パスを `workdir` に使用しており解放できない場合、ディレクトリの物理削除を断念し、git 管理状態のみで削除完了を判定する。
削除完了の判定基準は次の2点である。

1. `git worktree list` の出力から当該 worktree が消滅していること
2. 当該 worktree のローカルブランチ（`{type}/issue-{N}`）が削除されていること

上記を満たす場合は削除完了として扱う。
worktree パスの空ディレクトリが残留している場合は、残留ディレクトリの警告を記録する（例: `WARN: worktree directory remains at {path}: cwd handle held by another session. Git-managed state is clean.`）。
残留ディレクトリの実削除は、当該セッション終了後またはハンドル解放後の手動削除に委ねる。
本完了判定は `git worktree remove` 自体の失敗リトライ（後述の Permission denied 時のリトライ）を代替するものではなく、コマンド成功後にディレクトリが残留した場合の完了判定にのみ適用する。

**Permission denied 時のリトライ**: ファイルハンドル解放待ちのため短い待機を挟んでリトライ。
最大3回。
リトライ条件は "Permission denied" を含む場合のみ。
上限到達時は警告表示して停止。

**リトライ前の復元**: リトライ時、worktree 内に変更された追跡済みファイルがある場合は `git checkout .` を実行して追跡済みファイルをクリーンな状態に復元してから再試行する。

## 3. クリーンアップ

```bash
git worktree prune
```

成功時: `git worktree remove` 正常終了後の管理情報のクリーンアップ。

失敗時: `git worktree remove` がすべてのリトライ後に失敗した場合のフォールバッククリーンアップ。
`prune` は無効な worktree 管理情報のみを削除し、worktree ディレクトリ自体は削除しない。
削除がすべての経路で失敗した場合のフォールバック手順は [worktree-remove-fallbacks.md](worktree-remove-fallbacks.md) を参照する。

## 4. ローカルブランチの削除

削除対象はローカルブランチに限定される。
PR マージ後のリモートブランチは GitHub の deleteBranchOnMerge 設定による自動削除に委譲され、本手順では実行しない。

```bash
git branch -d "{type}/issue-{N}"
```

**squash merge 後の条件付き `-D` 許可**:
1. PR が `state: MERGED` と確認できること
2. 呼び出し元が squash merge 済みを明示的に判定していること。判定手順は branch 構成で使い分ける（再判断不可。単一の手順に寄せない）:
   - **単一コミット構成**（branch が main から 1 コミット先行する構成）: `git cherry` を一次判定に使う。`git cherry origin/main {branch}` の出力が空（branch 側コミットの変更がすべて main 側に取り込み済み）であれば squash merge 済みと判定する
   - **複数コミット構成**（branch が main から複数コミット先行する構成）: squash merge はコミットハッシュを作り替えるため `git cherry` では検出できない。まず `git log --oneline origin/main..{branch}` で branch 側変更範囲が当該 PR の対象範囲に限定されていることを確認し（限定確認）、次に `git diff origin/main {branch}` が空であること（branch 先端の内容が main 先端と変更ファイル単位で一致）をもって squash merge 済みと判定する
3. 条件を満たさない場合は `-D` 実行せず警告表示して停止
