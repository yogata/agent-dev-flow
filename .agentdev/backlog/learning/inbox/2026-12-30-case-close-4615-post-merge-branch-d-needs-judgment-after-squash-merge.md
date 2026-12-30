---
id: 2026-12-30-case-close-4615-post-merge-branch-d-needs-judgment-after-squash-merge
created_at: 2026-12-30T19:25:00+09:00
source: case-close capture (Root Case #4615〔RU-0365〕の子 5 件の PR を squash merge した後の post-merge 機械工程が毎回 needs-judgment で終わったことから)
status: inbox
---

## 2026-12-30: squash merge 済みブランチの post-merge 機械工程は cleanup-worktree-branch が毎回 warn（needs-judgment）になり条件付き -D の手動適用を要する

- **問題事象**: squash merge 済みの PR ブランチに対して、post-merge 機械工程（close_mechanical_steps.ts の post-merge phase）の cleanup-worktree-branch step が `git branch -d` を実行すると "not fully merged" で失敗し、step は warn、工程は exit 2（needs-judgment）になる。PR ありの子 5 件（#4617〜#4621）すべてで同じ結果になり、毎回オーケストレーターが worktree-operations.md の条件付き -D 規則（単一 commit は git cherry に + 行なし、複数 commit は origin/main..branch の範囲確認と diff 空欄）を手動適用した。verify-only 子（固有 commit なし）は -d が成功し exit 0 で終わった。
- **発生局面**: 運用（case-close の post-merge 機械工程）
- **検知方法**: post-merge 報告 JSON の steps（cleanup-worktree-branch:warn）と warnings。
- **根本原因**: squash merge ではブランチの commit は main に含まれないため git の merged 判定が false になり、-d は拒否される。機械工程は force 削除をせず warn に落とす設計（fail-closed）だが、PR の MERGED 状態と cherry / diff 空欄の確認で判定は決定的に下せるため、squash merge を使う限り毎回手動 follow-up になる。
- **自律対応内容**: PR MERGED を確認したうえで条件付き -D を適用し、削除後の branch 不在を確認。結果は cleanup-<N>.json / branch-cleanup-<N>.json へ退避した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（機械工程の fail-closed 設計は維持。手動規則の機械化候補）。
- **横展開観点**: PR を squash merge した後の post-merge 機械工程は needs-judgment で終わることが前提であり、直後に条件付き -D の判定を実行する。remote branch は GitHub の deleteBranchOnMerge で消えるため --delete-branch や push --delete を使わない。
- **再発条件**: PR を squash merge した後で post-merge 機械工程を実行するとき。
- **予防策候補**: post-merge 機械工程の cleanup-worktree-branch に、PR MERGED 前提での条件付き -D（単一 commit: git cherry に + 行なし／複数 commit: origin/main..branch の diff 空欄）を組み込む。または scripts/README.md に「squash merge 渕では needs-judgment になり条件付き -D を手動適用する」と明記。
- **想定反映先**: `agentdev-workflow-case-close` scripts/src/close_mechanical_steps.ts、scripts/README.md、`agentdev-git-worktree` references/worktree-operations.md
- **関連**: Root Case #4615、Issue #4617〜#4621
- **タグ**: `#case-close` `#post-merge` `#git-worktree`
