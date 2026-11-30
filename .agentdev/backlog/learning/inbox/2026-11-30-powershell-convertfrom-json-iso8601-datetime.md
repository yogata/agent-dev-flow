---
id: 2026-11-30-powershell-convertfrom-json-iso8601-datetime
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。機械工程の受理判定 (targetRevision 2026-11-29T17:48:51Z) の扱いで観測)
status: unreviewed
---

# PowerShell の ConvertFrom-Json は ISO 8601 の日時文字列を DateTime 型に変換する

- **問題事象**: PowerShell の `ConvertFrom-Json` は ISO 8601 の日時文字列を DateTime 型に変換する。issueUpdatedAt のような文字列を PowerShell のオブジェクト変換を通さずに使うと `11/29/2026 17:48:51` のように壊れる。
- **発生局面**: 機械工程 (case-close の受理判定・targetRevision の扱い)
- **検知方法**: 機械工程の受理判定の targetRevision と GitHub API の更新時刻文字列の対照
- **根本原因**: ConvertFrom-Json の暗黙の DateTime 変換
- **自律対応内容**: node の JSON.parse で読むか、日時文字列を文字列として直接指定して対処
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: GitHub API の時刻文字列を含む JSON は node (JSON.parse) で解析する
- **再発条件**: ConvertFrom-Json で ISO 8601 を含む JSON を解析し、時刻文字列を文字列比較・受理判定に使う場合
- **予防策候補**: JSON 解析は node に統一し、時刻文字列は ISO 8601 のまま扱う
- **想定反映先**: 機械工程のスクリプト、Issue 操作の検証手順
- **関連**: なし
- **タグ**: `#powershell` `#json` `#時刻文字列`
