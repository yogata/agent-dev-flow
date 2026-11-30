---
id: 2026-11-30-long-jp-transcription-readback-w3
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。launch-log.txt 14:20:10「2 transcription fixes via comment_update」、Issue #4254 検証証拠コメント 7269532468)
status: unreviewed
---

# 長い日本語本文の転写誤差は Wave-3 でも再発 (2 件の comment_update 修正)。読み戻し byte 比較の運用が検出手段として機能した

- **問題事象**: #4254 の完了記録コメント投稿で誤字が発生し、投稿後の読み戻し byte 単位比較で 2 回検出して comment_update で修正した (launch-log.txt 14:20:10「2 transcription fixes via comment_update」)。Wave-2 と同種の再発であるが、読み戻し検証の運用が検出手段として機能した
- **発生局面**: case-close (Issue 完了記録コメントの投稿)
- **検知方法**: 投稿後の gh api 読み戻しと byte 単位比較
- **根本原因**: 長文のパラメータ直接転写における字形・字句の転写エラー (再発)
- **自律対応内容**: 読み戻し byte 比較で不一致を検出し、comment_update で修正した。6 コメントすべて byte-identical を確認のうえ投稿を完了した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: GitHub への書込みは投稿後の読み戻し byte 比較を常設する (Wave-3 でも有効だった)。本文は短くまとめるほど誤差が減る。pr_update の初回送信で検出された末尾改行 1 byte の差異 (GitHub 側 trim) も読み戻し比較が捕捉した
- **再発条件**: 長い日本語本文をツールパラメータへ直接転写する場合
- **予防策候補**: 本文の分割・短縮、UTF-8 ファイルからの直接投稿 (gh api --input 等)、読み戻し検証の常設化
- **想定反映先**: agentdev-issue-management の VERIFY 手順、GitHub 書込み手順
- **関連**: 2026-11-30-long-japanese-text-transcription-errors.md (同趣旨の Wave-2 学び)、2026-11-24-large-body-transcription-readback-hash.md、2026-11-28-comment-body-trailing-newline-dropped.md (intake)、launch-log.txt 14:20:10
- **タグ**: `#GitHub書込み` `#転写誤差` `#読み戻し`
