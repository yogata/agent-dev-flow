---
id: 2026-12-02-long-issue-body-hand-transfer-byte-exact
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0337 / Issue #4321、RU-0338 / Issue #4320。root 27・root 25 の最終報告 2026-12-02)
status: unreviewed
---

# 長い Issue 本文の手書き転記には byte 一致の読戻し比較が必須

- **問題事象**: 8,000 字超の Issue 本文を工程から GitHub へ転記する際、1 文字の誤り (例: 「拡大を」→「拡大は」) が混入し得る。目視では気づかない。
- **発生局面**: 記録 / Issue 本文の更新 (case-close)
- **検知方法**: 転記後に本文を読み戻し、送信前の本文と全文比較 (byte 単位) する
- **根本原因**: 手順上の読戻し比較が「様式の確認」程度の扱いで、全文一致の機械比較が必須扱いになっていない
- **自律対応内容**: 誤りを読戻しで検出し、再更新して一致を確認した (Issue #4321 で実測)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 本文転記の工程には読戻し全文比較を機械的に必須化する
- **再発条件**: 長い本文を構築して GitHub へ書き込む工程
- **予防策候補**: issue_update の応答に sha256 を返し、送信側が期待値と比較する
- **想定反映先**: agentdev-github skill の issue_update、record-comments 工程
- **関連**: 2026-12-01-write-guard-block-byte-read-oldstring-rebuild-del4269-2.md。baseline: Issue #4321 (sha256 7086b1b3 不変管理)、Issue #4320 (8,742 字の読戻し一致) 2026-12-02
- **タグ**: `#転記` `#読戻し` `#issue_update`
