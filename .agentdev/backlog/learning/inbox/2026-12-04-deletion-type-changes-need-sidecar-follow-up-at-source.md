---
id: 2026-12-04-deletion-type-changes-need-sidecar-follow-up-at-source
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4366 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# 削除型変更では削除担当側で参照元 traceability sidecar の同時追随を確認する（断絶は取り込み側の check で初めて検出される）

- **問題事象**: 姉妹間の削除型変更と traceability sidecar 参照追随の断絶が、取り込み側（PR #4366）の traceability check で初めて検出される構造になった（#4354 が test 3 ファイルを削除したが参照元 sidecar の追随は当時のどの枝にも存在しなかった）
- **発生局面**: Epic Wave の姉妹 PR 間の削除型変更と sidecar 追随
- **検知方法**: 取り込み側の traceability check（invalid-artifact-paths・missing 系）での検出
- **根本原因**: 削除担当と sidecar 追随担当が分かれ、削除側で参照元追随を確認しないと断絶が後工程に持ち越される
- **自律対応内容**: PR #4363（6399fb791）で参照宣言の除去と policy.yaml への検証対応任意登録を同一コミットで解消（兄弟交差調整の記録どおり）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 削除型変更では削除担当側で参照元 sidecar の同時追随を確認する運用を推奨。追跡不可能な断絶は取り込み側の検査で後発する
- **再発条件**: 削除担当と sidecar 追随担当が分かれる Wave・stacked PR 構成
- **予防策候補**: 削除を含む委譲の手順に「参照元 sidecar の追随確認」を必須項目として追加
- **想定反映先**: case-run の委譲手順・Wave 構成の担当割り規則・agentdev-traceability の関係整合手順
- **関連**: 2026-12-04-split-deletes-and-edits-into-two-commits.md（削除型変更クラス）
- **タグ**: `#削除型変更` `#sidecar追随` `#Wave` `#断絶`
