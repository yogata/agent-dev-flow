---
id: 2026-12-20-case-close-4477-gh-body-readback-trailing-newline-normalize
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

## 2026-12-20: GitHub 本文の読戻し比対は末尾改行を正規化してから行う

- **問題事象**: `gh issue view --json body -q .body` の出力には末尾に改行が付くため、末尾改行なしで保存していた本文との byte 比較が 1 文字差（4176 字対 4177 字）で不一致と表示された（Issue #4477 の本文）。updatedAt が同一で、末尾改行を除くと一致した。baseline: 2026-12-20、Issue #4477 updatedAt 2026-12-19T20:21:34Z
- **発生局面**: case-close の正規状態の再構成（Issue 本文の保存版との照合）
- **検知方法**: byte 比較の不一致と文字数差 1
- **根本原因**: 取得経路が異なる本文を比対する前に、末尾改行の有無を正規化していなかったこと
- **自律対応内容**: 両者を CRLF→LF・末尾改行の除去で正規化してから比較する手順に統一した（Issue・PR 本文の読戻し比対で同一の正規化を使用）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: GitHub から取得した本文の byte 比較は、CRLF→LF と末尾改行の除去を先に行う
- **再発条件**: 取得経路（gh -q / --jq / Tool）が異なる本文を比対する場合
- **予防策候補**: 比対手順に正規化（CRLF→LF・末尾改行除去）を明記する
- **想定反映先**: agentdev-issue-management（本文更新の前後内容比較）
- **関連**: learning: 2026-11-24-large-body-transcription-readback-hash.md、learning: 2026-12-07-pr-issue-body-update-via-adapter-utf8-json-byte-compare.md（.agentdev/backlog/learning/inbox/）
- **タグ**: `#読戻し` `#byte比較` `#改行`

---
