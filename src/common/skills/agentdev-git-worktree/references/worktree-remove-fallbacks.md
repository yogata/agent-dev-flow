# 削除失敗時のフォールバック

## Windows + ジャンクション環境の削除フォールバック

**適用条件**: Windows + ジャンクション環境で `git worktree remove` が `Not a directory` を含むエラーで失敗した場合のみ（reparse point 起因）。通常の削除成功時は実行しない。

**手順**:
1. worktree 管理情報を更新: `git worktree prune`
2. ジャンクションディレクトリを手動削除: `Remove-Item -LiteralPath "{worktree_path}" -Recurse -Force` または `rmdir /s /q "{worktree_path}"`（`rmdir /s /q` は cmd 専用構文で Git Bash からは転記不能。bash から実行する場合は node fs.rmSync `fs.rmSync('{worktree_path}', { recursive: true, force: true })` へ置き換える）
3. ローカルブランチを削除: `git branch -d {branch_name}`（必要時のみ `-D`）

## MAX_PATH 起因の部分削除残存時のフォールバック

**適用条件**: `git worktree remove`（通常経路・Permission denied リトライ含む）が MAX_PATH 等で失敗し、worktree ディレクトリが部分削除されたまま残留する場合のみ。通常の削除成功時は実行しない。

**手順**（順序厳守）:
1. worktree 管理情報を更新: `git worktree prune`
2. 残存ディレクトリを削除: node の `fs.rmSync('{worktree_path}', { recursive: true, force: true })`（パス長制限の影響を受けない node の再帰削除を標準とする）
3. ディレクトリの消滅を確認: `ls` 等で当該パスの消滅を確認する
4. worktree ブランチを削除: `git branch -d {branch_name}`。ブランチ削除は必ず消滅確認後の最後に行う（消滅確認前にブランチを削除しない）

## Filename too long 起因の部分削除残存時の robocopy /MIR フォールバック

**適用条件**: 前節の node `fs.rmSync` 削除後も、パス長制限（`Filename too long`）により深いネストのディレクトリが部分削除残存する場合のみ。通常の削除成功時は実行しない。

**LongPathsEnabled 有効環境では事象が再現しない（検証構成条件）**: 本エラーの発生前提は LongPathsEnabled 無効環境である。`reg query "HKLM\SYSTEM\CurrentControlSet\Control\FileSystem" /v LongPathsEnabled` で設定値を確認し、有効環境（値 1）で部分削除残存が発生している場合はパス長制限起因の仮定が成立しないため、別原因（ファイルハンドル保持等）の確認へ切り替える

**手順**（順序厳守・4ステップ）:
1. mirror 元の空ディレクトリを作成し、方向を明示してミラー削除を実行する: `robocopy "{空ディレクトリ}" "{残存ディレクトリ}" /MIR`。第1引数が mirror 元（空ディレクトリ）、第2引数が mirror 先（残存ディレクトリ）であり、**空ディレクトリから残存ディレクトリへの方向**を守る（逆方向は残存内容が mirror 元へ複製される。mirror 元にはファイルを配置しない）
2. robocopy の終了コードを判定する: **0 から 7 を成功と見なす**（0=変更なし、1=コピーあり、2=余分削除あり〔mirror 削除により 2 が典型的〕、4=不一致検出等のビット合成）。8 以上は失敗。失敗時は出力を確認して原因を解消してから再実行する
3. 残存 0 件検証後にディレクトリ本体を削除する: 同一引数の `robocopy` 再実行または再帰列挙で残存が 0 件であることを確認してから、`rmdir "{残存ディレクトリ}"` で削除する（bash からは `cmd //c rmdir "{残存ディレクトリ}"`）。残存 0 件の確認前に `rmdir` を実行しない
4. 残存 worktree の git 側登録を解除する: `git worktree prune`（`.git/worktrees/` 配下の管理情報を解除する）

**注意**: mirror 元（第1引数）は空ディレクトリに限定する。削除対象の選定は「追跡済みファイル削除禁止」（[worktree-operations.md](worktree-operations.md)「削除手順（クリーンアップ・ブランチ削除）」）に従う。
