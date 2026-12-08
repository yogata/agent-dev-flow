---
id: 2026-12-08-bun-cwd-flag-silently-exits-0-with-usage-invalid-command
created_at: 2026-12-08T16:53:10+09:00
source: case-close capture (PR #4405 の Findings/learning。Epic #4389 Wave 2 #4395)
status: unreviewed
---

# `bun --cwd <dir> run/test` は本環境の bun 1.3.6 で無効 (usage を出して exit 0 の虚偽 pass になる)

- **問題事象**: `bun --cwd <dir> run test` 形式は bun 1.3.6 では無効で、usage を出力して exit 0 で終了する。コマンド自体は失敗しているのに終了コードだけ見ると成功 (虚偽 pass) に見える
- **発生局面**: PR #4405 (#4395) の case-run 検証 (worktree 内の scripts 配下で run-gate 経由の bun test 実行)
- **検知方法**: run-gate の stdout 退避 (usage 出力の確認) と exit コードの突合
- **根本原因**: bun の CLI 引数順序の想定違い (--cwd は bun run/test のサブコマンドオプションとして有効な位置にない)。usage 表示と exit 0 の組合せが機械受理を誤誘導する
- **自律対応内容**: 対象ディレクトリを workdir にして実行する方式へ修正。run-gate は --scratch 絶対パスで証跡を worktree root 配下へ集約
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 検証コマンドの実行は `--cwd` 形式に頼らず workdir (cwd) を明示して起動する。usage 表示 + exit 0 は「コマンドが受け付けられなかった」事例として機械受理時に疑う
- **再発条件**: bun のサブコマンドオプション位置を誤った検証コマンドを実行した場合 (bun バージョン差異で有効性が変わる)
- **予防策候補**: 検証手順の実行コマンドを workdir 指定方式に統一する。stdout に usage が出ていないかの確認を機械受理に加える
- **想定反映先**: learning-promote workflow、final-verification.md の実行要件周辺
- **関連**: #4395、PR #4405、run-gate.ts の --scratch 運用
- **タグ**: `#bun` `#false-pass` `#verification-runner`
