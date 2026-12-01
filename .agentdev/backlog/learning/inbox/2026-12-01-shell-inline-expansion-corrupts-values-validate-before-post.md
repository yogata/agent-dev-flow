---
id: 2026-12-01-shell-inline-expansion-corrupts-values-validate-before-post
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。launch-log.txt 08:46〜08:49「values 作成時に一度シェルの inline node コードで ${...} が bash 展開されて壊れた値」の記録)
status: unreviewed
---

# 長いコメント本文の values をシェルの inline node コードで作ると ${...} が bash 展開されて破壊され得る。スクリプトファイルで作り、投稿前に validate と読み戻しで検出する

- **問題事象**: #4262 の実装記録コメント (7295518659) と完了記録コメント (7295539124) の投稿用 values を作成したとき、シェルの inline node コードで作った値の ${...} が bash 展開されて壊れ、コメント本文が 2.7 MB に膨張した壊れた値ができた。GitHub への投稿前に検出されたため影響はなかった
- **発生局面**: case-close (STEP-5 実装・完了記録コメントの投稿、投稿値の作成)
- **検知方法**: validate-comments と read による投稿前の検証
- **根本原因**: inline node コードは bash の文字列リテラル内で評価されるため、テンプレート変数の ${...} が node の評価前に bash に展開された
- **自律対応内容**: 壊れた値は投稿せず破棄し、スクリプトファイル (make-values-4262.mjs) で values を作り直した。投稿は byte 一致 (実装記録 7487 B・完了記録 12142 B) で完了した。GitHub 側への影響はなし
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01 08:46〜08:49 +0900、対象はコメント本文 2 件 (膨張値 2.7 MB に対し正味は約 7.5 KB / 12.1 KB)。投稿前検証 (validate-comments) が破壊値の GitHub 到達を実際に防いだ事例
- **再発条件**: テンプレート変数 (${...} 等) を含む長文の投稿値を、シェルの inline コード (node -e や here-doc) で組み立てるとき
- **予防策候補**: 長い本文の values はシェルの inline コードでなくスクリプトファイルで作成する。投稿前に validate (件数・byte 数・変数の未展開の検査) と読み戻しを行う
- **想定反映先**: case-close workflow (コメント投稿手順・投稿値の作成方法)、委譲書の投稿手順の指示
- **関連**: learning: 2026-11-30-gh-json-comma-separated-single-arg.md、2026-12-01-epic-body-post-from-created-file-not-memory.md (.agentdev/backlog/learning/inbox/、投稿値の出所の学び)、intake: 2026-11-28-issue-update-long-body-transcription-errors.md (.agentdev/backlog/intake/inbox/、長文本文の転記問題)
- **タグ**: `#bash展開` `#投稿値` `#投稿前検証` `#コメント投稿`
