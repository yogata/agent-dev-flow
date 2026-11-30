---
id: 2026-11-30-long-japanese-text-transcription-errors
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt 07:28:04 の記録、Issue #4251 コメント投稿時の転写リトライ観測)
status: unreviewed
---

# 長い日本語本文のツールパラメータ転写は誤字を生む (投稿後の読み戻し byte 比較で検出・修正する)

- **問題事象**: エージェントが長い日本語の本文をツールのパラメータへ転写すると誤字が入る (「と」が「与」になる、中国語字体の「语」、文の言い換え)。#4251 のコメント投稿で 2 件の転写リトライが発生した。
- **発生局面**: case-close (Issue コメント・Issue 本文・Epic 本文の更新)
- **検知方法**: GitHub への投稿後の `gh api` 読み戻しと byte 単位比較
- **根本原因**: 長文のパラメータ直接転写における字形・字句の転写エラー
- **自律対応内容**: 投稿後に gh api で読み戻して byte 単位で比較し、不一致なら修正して再送 (verify-comment.mjs 使用)。3 Issue の実装記録・検証証拠コメントと Issue 本文・Epic 本文を byte-identical で確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: GitHub への長文書込みはすべて投稿後の読み戻し検証を併設する。本文は短くまとめるほど誤差が減る
- **再発条件**: 長い日本語本文をツールパラメータへ直接転写する場合
- **予防策候補**: 本文を分割して短くする。UTF-8 ファイルから直接渡せる投稿経路 (gh api --input 等) を使う。読み戻し検証を常設化する
- **想定反映先**: agentdev-issue-management の VERIFY 手順、GitHub 書込み手順
- **関連**: 2026-11-24-large-body-transcription-readback-hash.md (同趣旨の既存学び)、launch-log.txt (07:28:04「2 transcription retries; verify-comment.mjs used」)
- **タグ**: `#GitHub書込み` `#転写誤差` `#読み戻し`
