---
id: 2026-12-25-case-close-4508-pr-less-epic-close-mechanical-sequence-and-manual-reclamation
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。PR を伴わない完了の機械工程の実行から親が観測)
status: inbox
---

## 2026-12-25: PR を伴わない Epic の case-close は、本文反映後の読取から close まで Issue へ書き込まず、終了判定記録は手動回収経路で回収する

- **問題事象**: post-merge の機械工程（`reclamation.closeAcceptanceRecord` を指定）が、終了操作の完了後の実行で終了コード 1（exitCategory failure）で終わった。run-gate の結果も fail となる。
- **発生局面**: case-close（Root Case #4508〔Epic〕の PR を伴わない完了。prNumber 0）。
- **検知方法**: 報告 JSON の `close-acceptance-reclamation` が fail（`mechanical runner does not provide deleteFile; reclamation cannot execute (fail-closed)`）。
- **根本原因**: CLI runner は deleteFile を提供しないため、機械工程は回収を実行せず fail-closed の失敗として報告する。scripts/README の「reclamation（終了判定記録回収）の標準手順」は、この報告を正常系と定め、手動の回収経路（実在確認、証拠退避、明示パス削除、不存在確認）を正としている。正常系と失敗を終了コードで区別できない（終了コードの区分の要否は intake `2026-12-25-case-close-4508-post-merge-reclamation-normal-path-exits-1` で起案）。
- **自律対応内容**: README の手動回収経路を 4 手順で実施した（実在確認 266 バイト → 証拠退避〔バイト一致する写しを作成〕 → `unlinkSync` による明示パスの削除 → 不存在確認）。`.agentdev/close-acceptance/` に残る他の Issue の記録 20 件には触れていない。機械工程の前には、最終本文の反映直後に `issue_read` で `updatedAt` と本文スナップショットを取得し、機械工程から `issue_close` までの間に Issue への書き込みを行わなかった。完了記録コメントへの機械結果の反映は close のあとに行った。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: PR を伴わない完了では prNumber に 0 を渡し、mergeable-polling は適用対象外（prNotApplicable）として pass になる。worktreeRoot に main root を指定すると、post-merge の worktree の削除は `main-worktree-not-cleanup-target` でスキップされる。`issueUpdatedAt` は最終本文の反映後の読取値とし、その読取から close までは Issue を更新しない（完了記録コメントの更新を含む）。post-merge の reclamation 指定で終了コード 1 になるのは正常系であり、手動回収を完了させたことを報告で確認する。
- **再発条件**: case-close の post-merge 機械工程で `reclamation` を指定したとき（CLI runner では常に）。
- **予防策候補**: なし（現行設計。手順は `src/common/skills/agentdev-workflow-case-close/scripts/README.md` の標準手順に記載がある）
- **想定反映先**: 該当なし（知識としての登録）
- **関連**: Root Case #4508、intake `2026-12-25-case-close-4508-post-merge-reclamation-normal-path-exits-1`
- **タグ**: `#case-close` `#終了判定記録`

---
