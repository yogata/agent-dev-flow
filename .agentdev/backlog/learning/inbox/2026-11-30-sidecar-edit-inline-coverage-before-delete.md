---
id: 2026-11-30-sidecar-edit-inline-coverage-before-delete
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。.agentdev/tmp/case-close-epic4244-w2/trace-fix-verify/REPORT.md §2 手順 3-c の訂正経緯)
status: unreviewed
---

# sidecar 修正では削除前に Design inline 宣言との突合 (coverage 観測) を実施する

- **問題事象**: sidecar のエントリ削除で Design inline 宣言の追加分行 (req-define.md の行 16〜22) を読み落とし、REQ 6 行を過剰削除して duplicate-inconsistencies が残留した (T1 初回実装: pass 9 / fail 3)。coverage 観測で残存行の所在を特定し復元して解消した (pass 10 / fail 2)。
- **発生局面**: case-close (場外修正 T1 の隔離検証)
- **検知方法**: 修正後の check で残留検出 (s4-check-planX) と coverage による観測 (s4b-coverage-reqdef)
- **根本原因**: inline 宣言の全行確認をせず、sidecar 差分だけを根拠に削除した
- **自律対応内容**: coverage による観測で残存 6 行の所在を特定し、design セクション 32 行へ修正して解消
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: sidecar 修正では inline 宣言との突合 (coverage 観測) を削除の前に実施する
- **再発条件**: inline 宣言の追加分行が複数ブロックに分かれている成果物の sidecar を修正する場合
- **予防策候補**: sidecar 修正の手順に coverage 実行と inline 宣言行一覧の作成を前置する
- **想定反映先**: agentdev-traceability の sidecar 操作手順
- **関連**: 2026-11-30-verification-source-single-source-sidecar-or-inline.md (単一情報源の学び)、.agentdev/tmp/case-close-epic4244-w2/trace-fix-verify/REPORT.md
- **タグ**: `#トレーサビリティ` `#sidecar` `#coverage`
