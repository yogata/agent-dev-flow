---
id: 2026-12-28-case-close-4562-jst-wall-clock-double-shift-when-using-local-components-of-shifted-date
created_at: 2026-12-28T15:06:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕Wave 1 の子 Issue #4562 の case-close。終了日時の一度の誤記と訂正)
status: inbox
---

## 2026-12-28: JST 壁時計は `new Date(Date.now() + 9h).toISOString()` の UTC 成分で得る。シフト済み Date にローカル TZ 成分を使うと +9h が二重に掛かる

- **問題事象**: マシンのローカルタイムゾーンが JST の環境で、`new Date(Date.now() + 9*3600*1000)` に対して `getFullYear()` / `getHours()` 等のローカル TZ 成分を使うと +9h が二重に掛かり、日時が 9 時間進む（日付が 1 日ずれる）。Issue 本文の終了日時を一度誤記した。
- **発生局面**: case-close の Issue 本文最終更新（終了日時の記録）。
- **検知方法**: 記録値が工程の実際の時刻（作業開始・終了の壁時計）より未来になること、および GitHub のサーバ Date ヘッダとの照合。
- **根本原因**: シフト済み Date の意味（UTC 成分で読む）とローカル TZ 成分の読み方の混同。
- **自律対応内容**: サーバ時刻と照合のうえ本文を訂正し、sha256 の読み戻し検証を実施した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: `agentdev_gh` の読み戻し検証は本文 sha256 のため、時刻の誤りは検出されない。時刻系の値は sha 照合ではなくサーバ時刻（updatedAt 等）との突合で検証する。
- **再発条件**: シフト済み Date を生成してローカル TZ 成分で表示するとき。
- **予防策候補**: JST 表示は `toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })` または toISOString の UTC 成分で統一する。
- **想定反映先**: `agentdev-git-worktree` references `windows-git-procedures.md`（Windows 環境の時刻取得）、case-close の記録手順
- **関連**: Root Case #4558、子 Issue #4562 の本文（終了日時）
- **タグ**: `#case-close` `#jst` `#timestamp`
