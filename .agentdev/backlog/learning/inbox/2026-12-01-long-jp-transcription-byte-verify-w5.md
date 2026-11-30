---
id: 2026-12-01-long-jp-transcription-byte-verify-w5
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。launch-log.txt 03:13:18・03:14:59・03:17:05・03:18:22・03:20:24、Issue #4259/#4264 完了記録コメント 7287549816/7287634563、Issue #4264 本文)
status: unreviewed
---

# GitHub への長い日本語本文の投稿の読み戻し byte 一致確認は Wave-5 でも機能した (コメント 4 件と Issue 本文 2 件は byte 一致、Epic 本文 2 件は末尾改行正規化のみ、#4264 本文の転写誤字 2 文字を検出し issue_update で修正)

- **問題事象**: Wave-5 の GitHub 投稿で、Issue #4264 の本文更新の投稿後確認で転写の誤字 2 文字を検出した (「要求的一意」→「要求の一意」、「自動導入」→「自動導出」)。Epic #4244 本文 2 件の更新は差分が GitHub による末尾改行の正規化のみで内容は一致だった
- **発生局面**: case-close (完了記録コメント・実装記録コメント・Issue 本文・Epic 本文の投稿)
- **検知方法**: 投稿後の読み戻し byte 単位比較
- **根本原因**: 長文のパラメータ直接転写における字形・字句の転写エラー (Wave-2・Wave-3 に続き Wave-5 でも発生)
- **自律対応内容**: 誤字 2 文字を issue_update で修正して byte 一致を確認した。コメント 4 件 (完了記録 9594 / 13445 バイト、実装記録 4774 / 5719 バイト) と Issue 本文 2 件 (2895 / 3242 バイト) は byte 一致。Epic 本文 2 件は末尾改行の正規化のみで内容は一致と判断した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: GitHub への書込みは投稿後の読み戻し byte 比較を常設する (3 波連続で検出手段として機能)。末尾改行の正規化 (GitHub 側 trim) は内容一致として扱ってよい既知の差異である
- **再発条件**: 長い日本語本文をツールパラメータへ直接転写する場合
- **予防策候補**: 本文の分割・短縮、UTF-8 ファイルからの直接投稿、読み戻し検証の常設化 (既存予防策の継続)
- **想定反映先**: agentdev-issue-management の VERIFY 手順、GitHub 書込み手順
- **関連**: learning: 2026-11-30-long-jp-transcription-readback-w3.md、2026-11-30-long-japanese-text-transcription-errors.md、2026-11-24-large-body-transcription-readback-hash.md (.agentdev/backlog/learning/inbox/、同種の再発観測)、intake: 2026-11-28-comment-body-trailing-newline-dropped.md (.agentdev/backlog/intake/inbox/)
- **タグ**: `#GitHub書込み` `#転写誤差` `#読み戻し`
