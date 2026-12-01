---
id: 2026-12-01-long-jp-transcription-byte-verify-w7
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。launch-log.txt 10:59:30・13:24:49、Issue #4269 完了記録コメント 7300679850、PR #4296 本文)
status: unreviewed
---

# agentdev_gh への長い日本語本文の LLM 転記は 29KB 級でも 1 文字級の誤記を毎回混入し、投稿後の byte 一致確認が 4 回連続で機械検出した (再投稿と誤記分の comment_delete で回復)

- **問題事象**: PR #4296 本文への「Design 確定 (case-close STEP-3)」節の追記 (29483 B、agentdev_gh pr_update で本文全体を手渡し) で 3 回投稿しなおした (1 回目「旧構成痕跡」→「旧構造痕跡」の 1 文字、2 回目 検証差分の表に余分なセル 1 つ、3 回目「変更」の字体 1 文字)。完了記録コメント (12095 B) も 1 回誤記 (「実行テスト」→「実行テ験」) を投稿後の byte 一致確認で検出したため再投稿し、誤記分のコメント (7300667463) は comment_delete で削除した
- **発生局面**: case-close (PR 本文の追記・実装記録/完了記録コメントの投稿)
- **検知方法**: 投稿後の byte 一致確認 (verify-body.mjs / verify-comment.mjs)
- **根本原因**: LLM が長い日本語本文をツールパラメータへ転記する際の字形・字句の 1 文字級エラーは、W2〜W5 に続き W7 でも再発した (29KB 級の本文で 4 回中 4 回の投稿機会で検出された)
- **自律対応内容**: 各回とも byte 一致確認で検出し、PR 本文は 4 回目で末尾改行 (GitHub の正規化) 以外 byte 一致。コメントは再投稿して byte 一致を確認したうえで誤記分を comment_delete で削除した (誤記分の残置を防ぐ新しい対処)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: LLM 転記を前提とする限り、投稿後の byte 一致確認による機械検出に頼る以外に手段がないことの追認 (4 波連続で検出手段として機能)。末尾改行の 1 バイト差は GitHub の正規化として内容一致と扱う (前工程と同じ)
- **再発条件**: 29KB 級の長い日本語本文をツールパラメータへ直接転写する場合
- **予防策候補**: 投稿ごとの byte 一致確認を常設する (実効実績あり)、UTF-8 ファイルからの直接投稿 (恒久対策は既存 intake 2026-11-28-issue-update-long-body-transcription-errors.md の対象)
- **想定反映先**: agentdev-issue-management の VERIFY 手順、GitHub 書込み手順
- **関連**: learning: 2026-12-01-long-jp-transcription-byte-verify-w5.md・2026-11-30-long-jp-transcription-readback-w3.md・2026-11-30-long-japanese-text-transcription-errors.md・2026-11-24-large-body-transcription-readback-hash.md・2026-12-01-epic-body-post-from-created-file-not-memory.md (.agentdev/backlog/learning/inbox/、同種の再発観測)、intake: 2026-11-28-comment-body-trailing-newline-dropped.md (.agentdev/backlog/intake/inbox/)
- **タグ**: `#GitHub書込み` `#転写誤差` `#読み戻し` `#comment_delete`
