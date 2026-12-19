---
id: 2026-12-19-case-close-4476-epic-body-same-length-kanji-substitution
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close での Epic #4474 本文の更新)
status: unreviewed
---

## 2026-12-19: agentdev_gh への本文転記での同字数の漢字置換は文字数の比較では検出できず、投稿後のバイト比較のみが検出する

- **問題事象**: Epic #4474 本文（8799 字・86 行）を agentdev_gh issue_update で更新した際、31 行目の「依存順序」を「依頼順序」と転記した。文字数と行数は完全に同一で、読み戻しのバイト比較のみが検出した。baseline: 2026-12-19、Epic #4474 本文 8799 字・86 行（修正の再投稿後の updatedAt 2026-12-19T14:13:38Z）
- **発生局面**: case-close（Epic 実行構成表の反映）
- **検知方法**: 投稿後の読み戻しと意図した本文とのバイト比較。文字数（8799 対 8799）と行数（86 対 86）の比較では差分なし
- **根本原因**: LLM が長い日本語本文をツールパラメータへ転記する際の 1 文字級の字句の誤り（W2〜W7 に続き再発）。同字数の置換は文字数・行数による突合をすり抜ける
- **自律対応内容**: 最新本文を再取得して差分が該当の 1 行のみであることを確認し、意図した本文で再投稿してバイト一致を確認した。同じ case-close の他の書き込み（完了の記録コメント 7981 字・Issue #4476 本文 5637 字・転記コメント 2550 字）は初回でバイト一致だった（Issue 本文は末尾改行のみ GitHub 側で消失）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（Epic 本文の 1 語の転記の誤り）
- **横展開観点**: 文字数・行数などの長さ系の一致は転記の正しさの証拠にならない。投稿後のバイト比較（またはハッシュ比較）だけを検出手段とする
- **再発条件**: 日本語本文をツールパラメータへ直接転写する場合（本観測は 8.8 KB）
- **予防策候補**: 投稿ごとのバイト一致確認の常設（実効実績あり）。UTF-8 ファイルからの直接投稿（恒久対策は既存 intake 2026-11-28-issue-update-long-body-transcription-errors.md の対象）
- **想定反映先**: agentdev-issue-management の VERIFY 手順、GitHub 書込み手順
- **関連**: learning: 2026-12-01-long-jp-transcription-byte-verify-w7.md・2026-12-01-long-jp-transcription-byte-verify-w5.md・2026-11-30-long-jp-transcription-readback-w3.md（同種の再発観測。.agentdev/backlog/learning/inbox/）、intake: 2026-11-28-issue-update-long-body-transcription-errors.md（.agentdev/backlog/intake/inbox/）。Issue #4476、Epic #4474、Issue #4476 の転記コメント 7868708556
- **タグ**: `#GitHub書込み` `#転写誤差` `#読み戻し`

---
