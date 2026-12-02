# 削除失敗時のフォールバック

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 削除がすべての経路で失敗した場合のフォールバック手順（ジャンクション環境・MAX_PATH・Filename too long）を定義する。通常の削除手順は [worktree-cleanup-procedures.md](worktree-cleanup-procedures.md) を参照する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。各フォールバックは通常の削除成功時は実行しない。

## Windows + ジャンクション環境の削除フォールバック

**エラーパターン**: Windows + ジャンクション環境で `git worktree remove` が `Not a directory` を含むエラーで失敗する場合。

**原因**: ジャンクションの reparse point により、git 内部の削除処理がディレクトリを正しく辿れないことがある。

**適用条件**: `git worktree remove` が上記エラーで失敗した場合のみ。
通常の削除成功時は実行しない。

**手順**:
1. worktree 管理情報を更新: `git worktree prune`
2. ジャンクションディレクトリを手動削除: `Remove-Item -LiteralPath "{worktree_path}" -Recurse -Force` または `rmdir /s /q "{worktree_path}"`（`rmdir /s /q` は cmd 専用構文で Git Bash からは転記不能。bash から実行する場合は node fs.rmSync の再帰削除 `fs.rmSync('{worktree_path}', { recursive: true, force: true })` へ置き換える）
3. ローカルブランチを削除: `git branch -d {branch_name}`（必要時のみ `-D`）

**注意**: `install.ps1` が作成するジャンクション link 経由の worktree で発生する Windows 固有の挙動。
背景: worktree ジャンクション削除フォールバック要件（関連Issue/PRは履歴参照）。

## MAX_PATH 起因の部分削除残存時のフォールバック

**エラーパターン**: `git worktree remove` が MAX_PATH（Windows のパス長上限）等により失敗し、worktree ディレクトリが部分削除されたまま残留する場合。

**適用条件**: `git worktree remove`（通常経路・Permission denied 時のリトライ含む）が失敗し、worktree ディレクトリが残留している場合のみ。通常の削除成功時は実行しない。

**手順**（順序厳守）:
1. worktree 管理情報を更新: `git worktree prune`
2. 残存ディレクトリを削除: node の `fs.rmSync('{worktree_path}', { recursive: true, force: true })`。部分削除残存のディレクトリにはパス長上限に達する深いネストが残留し得るため、削除手段は PowerShell `Remove-Item -Recurse` ではなくパス長制限の影響を受けない node の再帰削除を標準とする
3. ディレクトリの消滅を確認: `ls` 等で当該パスの消滅を確認する
4. worktree ブランチを削除: `git branch -d {branch_name}`。ブランチ削除は必ず消滅確認後の最後に行う（消滅確認前にブランチを削除しない）

**注意**: 本節は部分削除残存（MAX_PATH 等起因）のフォールバックであり、ジャンクション起因の `Not a directory` エラー（前節参照）とは適用条件が異なる。

## Filename too long 起因の部分削除残存時の robocopy /MIR フォールバック

**エラーパターン**: `git worktree remove`、node の再帰削除（`fs.rmSync`）後も、Windows のパス長制限（`Filename too long`）により深いネストのディレクトリが部分削除残存する場合。

**適用条件**: 前節（MAX_PATH 起因の部分削除残存時のフォールバック）の node `fs.rmSync` による削除後も残存ディレクトリが消滅しない場合のみ。通常の削除成功時は実行しない。

**LongPathsEnabled 有効環境では事象が再現しないこと（検証構成条件）**: 本エラー（`Filename too long`）の発生前提は、Windows の LongPathsEnabled（長いパスの有効化）が無効な環境である。LongPathsEnabled 有効環境では同一の深いネスト構成でも通常経路の削除が完結し、部分削除残存（本節の適用条件）は成立しない。適用判断の前置として `reg query "HKLM\SYSTEM\CurrentControlSet\Control\FileSystem" /v LongPathsEnabled` で設定値を確認し、有効環境（値 1）で部分削除残存が発生している場合はパス長制限起因の仮定が成立しないため、本節ではなくファイルハンドル保持等の別原因の確認へ切り替える

**手順**（順序厳守・4ステップ）:
1. mirror 元の空ディレクトリを作成し、方向を明示してミラー削除を実行する: `robocopy "{空ディレクトリ}" "{残存ディレクトリ}" /MIR`。第1引数が mirror 元（空ディレクトリ）、第2引数が mirror 先（残存ディレクトリ）であり、**空ディレクトリから残存ディレクトリへの方向**を守る。逆方向に実行すると残存内容が mirror 元へ複製される。mirror 元にはファイルを配置しない
2. robocopy の終了コードを判定する: **0 から 7 を成功と見なす**（0=変更なし、1=コピーあり、2=余分ファイル・ディレクトリの削除あり〔本手順では mirror 削除により 2 が典型的〕、4=不一致検出等のビット合成）。8 以上は失敗。失敗時は出力を確認して原因を解消してから再実行する
3. 残存ファイル 0 件検証後にディレクトリ本体を削除する: 同一引数の `robocopy` 再実行または再帰列挙で残存ファイル・ディレクトリが 0 件であることを確認してから、`rmdir "{残存ディレクトリ}"` でディレクトリを削除する（bash からは `cmd //c rmdir "{残存ディレクトリ}"`）。残存 0 件の確認前に `rmdir` を実行しない
4. 残存 worktree の git 側登録を解除する: `git worktree prune`（実体ディレクトリが消滅した worktree の管理情報〔`.git/worktrees/` 配下の登録〕を解除する）

**実測根拠（2026-10-03・LongPathsEnabled 有効環境）**: 空ディレクトリから 445 文字パスの深いネスト構成（6 ディレクトリ・1 ファイル）への `/MIR` 実行で終了コード 2、残存ファイル 0 件・ディレクトリ 0 件を検証、その後の `rmdir` は終了コード 0 で成功することを実測した。mirror 元の空ディレクトリは実行前後で空のまま維持された。

**注意**: mirror 元（第1引数）は空ディレクトリに限定する。追跡済みファイルを含む worktree ディレクトリを mirror 先に指定する場合も、削除対象の選定は「追跡済みファイル削除禁止」（[worktree-cleanup-procedures.md](worktree-cleanup-procedures.md)）の規定に従う。本節はジャンクション起因の `Not a directory` エラーおよび MAX_PATH 起因の部分削除残存（前節参照）と適用条件が異なる。
