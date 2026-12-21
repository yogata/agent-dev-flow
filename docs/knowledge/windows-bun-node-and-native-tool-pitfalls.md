---
title: Windows の Bun・node・ネイティブツール固有の落とし穴
created: 2026-12-22
updated: 2026-12-22
---

# Windows の Bun・node・ネイティブツール固有の落とし穴

## 知識内容

Windows 環境で Bun・node・ネイティブツールを扱う場合、次の環境固有の落とし穴がある。

1. **Bun.spawnSync の input 無効**: Windows 環境の bun 1.3.6 では Bun.spawnSync の input オプションが子プロセスの stdin に渡らない。stdin 送信が必要な子プロセス実行は node:child_process を使う（PR #4472）。
2. **rmSync の junction EFAULT**: bun 1.3.6 の rmSync は Windows の junction に対して EFAULT を返す。junction 削除は node fs.rmdirSync または cmd /c rmdir を使う（Case #4476）。
3. **GNU tar のドライブ文字誤認**: Windows 環境の GNU tar は C:/... 形式のパスをホスト名と誤認して失敗する。--force-local の付与、zip 等への代替、git worktree add --detach の使用で回避する。
4. **.cmd shim の引数喪失**: Windows 環境で ProcessStartInfo から .cmd shim を起動すると ArgumentList が失われる。NTFS ハードリンクで回避する。
5. **git grep -E のマルチバイト誤検出**: Windows Git Bash の git grep -E はマルチバイト文字クラスを byte-level に解釈して誤検出する。node 正規表現で代替する。

## 適用条件

- Windows 環境で bun の子プロセス実行・ファイル削除を行う場合（Bun.spawnSync input、rmSync junction）。
- Windows 環境の GNU tar にドライブ文字を含むパスを渡す場合。
- Windows 環境で ProcessStartInfo から .cmd shim を起動する場合。
- Windows Git Bash の git grep -E でマルチバイト文字を含むパターンを検索する場合。

## 適用対象

- Windows 環境で動作するスクリプト・テスト fixture・検証補助処理の実装。
- bun / node / ネイティブツールの選択・回避手順の判断。
- 本知識は bun・node・ネイティブツールの挙動に限定する。PowerShell cmdlet・リダイレクト系の破壊リスクは関連知識を参照する。

## 根拠

- learning entry `2026-12-18-pr-4472-bun-spawnsync-input-option-broken-windows`（PR #4472）: Windows 環境の bun 1.3.6 で Bun.spawnSync の input オプションが子プロセス stdin に渡らない観測と node:child_process への回避。
- learning entry `2026-12-19-case-close-4476-bun-rmsync-junction-eFAULT`（Case #4476）: bun 1.3.6 の rmSync が Windows の junction に対して EFAULT を返す観測と、node fs.rmdirSync・cmd /c rmdir の利用指針。
- learning entry `2026-12-13-windows-gnu-tar-drive-letter-in-spawnsync-git-archive` と `2026-12-21-case-close-4483-gnu-tar-windows-drive-letter`（Case #4483）: Windows の GNU tar がドライブ文字をホスト名と誤認して失敗する観測と回避策。
- learning entry `2026-11-30-cmd-shim-args-lost-processstartinfo`: ProcessStartInfo から .cmd shim を起動すると ArgumentList が失われる観測と NTFS ハードリンク回避策。
- learning entry `2026-12-08-git-grep-multibyte-byte-level-misdetection`: Windows Git Bash の git grep -E がマルチバイト文字クラスを byte-level 解釈して誤検出する観測と node 正規表現への代替。

## 関連知識

- [Windows PowerShell の一括読み書きによる UTF-8 ファイル破壊リスク](windows-powershell-bulk-io-corruption.md)（PowerShell 系の破壊リスク。本知識の bun/node/ネイティブツール系と対になる Windows 環境知見）。
- [Windows の Node.js Dirent 種別判定は junction を symlink として報告しない](windows-junction-detection-not-symlink-in-dirent.md)（junction 判定の隣接知見）。
- [Windows 環境の bash・Windows バイナリ間パス形式解釈差と checker --root 指定破損](windows-checker-msys-path-argument.md)（パス形式解釈差の隣接知見）。
- [Windows Git Bash 経由 checker 観測の規律（終了コード・出力分離・パス形式・0件合格の区別）](windows-checker-observation-discipline.md)（Windows Git Bash 経由観測の隣接規律）。
