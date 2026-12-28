---
id: 2026-12-28-case-close-4560-close-permission-pre-merge-phase-only-and-issue-writes-before-fresh-rerun
created_at: 2026-12-28T15:06:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕Wave 1 の子 Issue #4560・#4561・#4562 の case-close。3 件で同一経路を踏んだため集約)
status: inbox
---

## 2026-12-28: 終了判定記録と isCloseOperationPermitted は pre-merge 相でのみ生成され、Issue 書込みをすべて終えてから fresh revision で pre-merge 相を冪等再実行して issue_close する

- **問題事象**: `close_mechanical_steps.ts` の phase 契約では受入評価（acceptanceEvaluation）と終了判定記録（closeAcceptanceRecord）の生成は pre-merge 相のみで、post-merge 相は取り込み後の状態確認に限定される。merge 後の isCloseOperationPermitted を post-merge 報告で判定すると permitted=false（報告 diff に acceptanceEvaluation がない）となる。また issue_update / comment_create は Issue の updated_at を更新するため、permitted=true 判定後に Issue 書込みを挟むと終了判定記録の targetRevision が古くなる。
- **発生局面**: case-close の STEP-5（Issue クローズ直前の fresh revision での機械工程再実行）。
- **検知方法**: post-merge 報告の isCloseOperationPermitted が false となり、報告 diff に acceptanceEvaluation が存在しないことから phase 契約を読み取って判別。
- **根本原因**: post-merge 報告で permitted を期待する呼出側の想定が phase 契約と一致していなかった。
- **自律対応内容**: 完了記録コメントと本文更新（終了日時・結果セクション）を先行して完了させ、fresh issue_read の updatedAt で pre-merge 相を冪等再実行して permitted=true を確認した直後に issue_close した（3 件とも）。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 並列 close では main の pull・Epic 本文書込み・終了判定記録が競合し、merge 後 6 項目の「main HEAD = squash 結果」が兄弟 merge の介在で判定しにくくなるため、子単位の close は直列で実施する。
- **再発条件**: post-merge 報告で終了可否を判定しようとするとき、permitted 判定後に Issue 書込みを挟むとき。
- **予防策候補**: case-close の references と scripts/README.md へ「fresh revision での再実行は pre-merge 相で行う」「Issue 書込みは再実行の前に完了させる」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-close` references `qg4-and-closing-steps.md`、`scripts/README.md`
- **関連**: Root Case #4558、子 Issue #4560・#4561・#4562 の完了記録コメント
- **タグ**: `#case-close` `#close_mechanical_steps`
