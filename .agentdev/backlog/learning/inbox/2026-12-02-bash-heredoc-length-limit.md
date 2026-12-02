---
id: 2026-12-02-bash-heredoc-length-limit
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 の root 25 最終報告「本 Case で新たに検出した learning 候補」。PR 本文には未記載)
status: unreviewed
---

# bash ツールのコマンド長上限で長い heredoc が途中切断され file が不完全に書かれる

- **問題事象**: bash ツールにはコマンド長の上限があり、長い heredoc が途中で切断されて file が不完全に書かれた ("here-document delimited by end-of-file")
- **発生局面**: 実行 / 委譲子による生成物の作成 (長い generator 等の file 書込み)
- **検知方法**: bash の警告文言と、書かれた file の内容確認
- **根本原因**: コマンド長上限に対して heredoc 1 本で長文を流した
- **自律対応内容**: 途中で切断された file を削除し、Write ツールで書き直した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 長いファイルは heredoc ではなく file 書込みツールで書く
- **再発条件**: bash の heredoc で長文を書く場合
- **予防策候補**: なし (運用で回避)
- **想定反映先**: 委譲プロンプトの作成手順 (長文は Write 系ツール)
- **関連**: Issue #4302
- **タグ**: `#bash` `#heredoc` `#tooling`
