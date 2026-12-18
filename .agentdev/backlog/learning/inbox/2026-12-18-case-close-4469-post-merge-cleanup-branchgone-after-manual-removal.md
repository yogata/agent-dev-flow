---
id: 2026-12-18-case-close-4469-post-merge-cleanup-branchgone-after-manual-removal
created_at: 2026-12-18T19:52:53+09:00
source: case-close for Issue 4469 の post-merge 機械工程の入力設計と実行（exit 0 を得た手順）
status: unreviewed
---

# post-merge 機械工程の cleanup-worktree-branch は branch 消失を要求する（手動後片付けを前置してから実行する）

- **問題事象**: case-close 機械工程の post-merge phase で cleanup-worktree-branch は、worktreeCwd が main root でない通常構成では `branchGone`（`git branch --list <branch>` の stdout が空であること）を cleanupOk の必須条件に含む。`removeWorktree: false` + `removeBranch: null` は「worktree/branch 削除を機械工程の外で管理する明示指定」だが、branch が残存したままだと cleanupOk にならず warn（exit 2）になる
- **発生局面**: case-close for Issue #4469 の post-merge 機械工程（worktree と branch を手動回収手順で先に削除した構成）
- **検知方法**: close_mechanical_steps.ts の cleanupOk 評価式の読み解き（`(branchGone?.stdout.trim().length ?? 1) === 0` が必須条件）
- **根本原因**: `removeWorktree: false` は削除試行を skip するだけで、削除の完了（branch の消失）を検証対象から外さない。手動削除を前置しない構成では pass にならない
- **自律対応内容**: 残留掃除（3 scripts node_modules + worktree tmp）→ リパースポイント確認 → `git worktree remove` → prune → 条件付き `git branch -D`（origin/main との tree 一致 + `origin/main..branch` 2 commit 範囲確認）を機械工程の前に手動実行し、その後 post-merge 機械工程（cleanup {removeWorktree:false, removeBranch:null}）を実行 → exit 0（cleanup-worktree-branch pass、branchListOutput 空）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: post-merge 機械工程を exit 0 で通す順序は「手動後片付け → 機械検証」。remote branch は delete_branch_on_merge で削除されるため、ローカル branch の削除が branchGone 成立の鍵
- **再発条件**: post-merge 機械工程で removeWorktree:false を使う場合
- **予防策候補**: worktree + branch の手動削除を post-merge 機械工程の前置手順として case-close の手順に明記する
- **想定反映先**: case-close の workflow / close-procedures.md の検討候補
- **関連**: Issue #4469、`src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts`
- **タグ**: `#case-close` `#機械工程` `#worktree`
