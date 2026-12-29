---
id: 2026-12-29-case-close-4588-close-ordering-writes-then-fresh-revision-rerun-then-close
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 10 件の case-close と Epic 自身の close で確立した書き込みと機械工程と issue_close の順序について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: case-close の順序は、Issue への書き込み（評価記録コメント、本文）をすべて済ませてから最新の revision で機械工程を実行し、直ちに `issue_close` する。書き込みを挟むと終了判定記録の targetRevision が不一致になり閉じられない

- **問題事象**: Epic #4588 の子 10 件の case-close と Epic 自身の case-close では、機械工程（pre-merge）の `issueUpdatedAt` と終了判定記録の `targetRevision` が Issue の最新の更新版と一致していることが close の前提になるため、Issue への書き込みの順序を固定する必要があった。Wave 1 の close では順序を「評価 → 評価記録コメント #1 → 本文更新 → 機械工程（最新 revision） → issue_close → post-merge → close 記録コメント #2 → 回収」に改善して再投入した。
- **発生局面**: case-close（Epic #4588 の子 #4590〜#4599 と Epic の最終 close）
- **検知方法**: close の前提の確認（`isCloseOperationPermitted` が終了判定記録の targetRevision と Issue の最新の更新版の一致を確認する）と、既存 learning `2026-12-28-case-close-4560-close-permission-pre-merge-phase-only-and-issue-writes-before-fresh-rerun`・intake `2026-12-29-case-close-4575-case-close-ordering-issue-writes-invalidate-close-record` の記録。
- **根本原因**: 終了判定記録は機械工程の実行時点の Issue の更新版に紐付けられ、記録の書き出し後に Issue へ書き込むと更新版が進み、記録が無効になる。評価記録コメントの投稿と本文の更新（完了条件のチェック、進行状況、結果）は Issue への書き込みであるため、機械工程の前に完了している必要がある。
- **自律対応内容**: 子の close 委譲の順序を「評価 → 評価記録コメント #1 → 本文更新 → 本文更新直後の issue_read で updatedAt を取得 → それを issueUpdatedAt として機械工程（pre-merge） → `isCloseOperationPermitted` の確認 → issue_close → post-merge → close 記録コメント #2 → 終了判定記録の回収」に固定した。Epic #4588 でも同じ順序で実行し（updatedAt 2026-12-29T12:04:26Z が終了判定記録の targetRevision と一致）、pre-merge 10 step すべて pass で閉じた。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 機械工程（pre-merge）の実行から issue_close までの間に Issue への書き込みを挟まない。close 記録コメント（#2）は close の後に投稿する。本文更新直後の updatedAt は issue_read で独立取得して機械工程の入力に使う。
- **再発条件**: 機械工程（pre-merge）の実行から issue_close までの間に評価記録コメントや本文更新を行う場合。機械工程の入力に本文更新前の updatedAt を使う場合。
- **予防策候補**: case-close の SKILL.md と references の手順へ上記の順序を明記する（既存 learning 4560・intake 4575 に同一事象の記載あり）。
- **想定反映先**: `agentdev-workflow-case-close` SKILL.md・references
- **関連**: Epic #4588（評価記録コメント 8184811860・close 記録コメント 8185042286）、learning `2026-12-28-case-close-4560-close-permission-pre-merge-phase-only-and-issue-writes-before-fresh-rerun`、learning `2026-12-28-case-close-4546-issue-write-between-acceptance-record-and-close-invalidates-record`、intake `2026-12-29-case-close-4575-case-close-ordering-issue-writes-invalidate-close-record`
- **タグ**: `#case-close` `#ordering` `#close-acceptance` `#epic`
