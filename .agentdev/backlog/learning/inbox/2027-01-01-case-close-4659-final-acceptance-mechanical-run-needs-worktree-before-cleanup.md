---
id: 2027-01-01-case-close-4659-final-acceptance-mechanical-run-needs-worktree-before-cleanup
created_at: 2027-01-01T05:16:00+09:00
source: case-close capture (子 Issue #4659 の case-close STEP-5〜STEP-6。完了記録コメントと Issue 本文の更新後に worktree を先に削除してから機械工程を実行した際に、post-merge phase が受入評価を持たないことによって気づいた)
status: inbox
---

## 2027-01-01: case-close の最終受入評価の機械工程は Issue 書込み後かつ worktree・ブランチ削除前に実行する。post-merge phase は受入評価と終了判定記録の書出しを行わない

- **問題事象**: 子 Issue #4659 の case-close で、完了記録コメントと Issue 本文の更新後に worktree とローカルブランチを先に削除してから phase post-merge の機械工程を実行した。post-merge phase は post-merge-local-state-check と cleanup-worktree-branch（指定時は reclamation と Epic 反映）のみを実行し、受入評価（final-acceptance-evaluation）も終了判定記録（accepted）の書出しも行わないため、isCloseOperationPermitted を確認する報告が得られなかった。受入評価と accepted 記録の書出しは phase pre-merge の step にのみ存在し、pre-merge-local-state-check は worktree の `git status` と `git branch --show-current` を要求するため、worktree を `git worktree add` で再作成してから再実行した
- **発生局面**: case-close STEP-5（Issue 書込み後の機械工程の再実行）と STEP-6（worktree・ブランチ削除）の順序
- **検知方法**: post-merge phase の報告 JSON に final-acceptance-evaluation と close-acceptance-record の step がなく diff が空であることから気づき、close_mechanical_steps.ts の runCloseMechanicalSteps の分岐（pre-merge: 受入評価・記録書出し・gate、post-merge: cleanup・reclamation・Epic 反映）を読んで確認した
- **根本原因**: phase 名を merge の前後の時点と解釈し、merge 後は post-merge phase を使うと思い込んだ。SKILL.md STEP-5 の「Issue 書込み完了後に fresh revision で機械工程を冪等再実行して終了判定記録を再生成」が pre-merge phase の step 集合（mergeable-polling は PR の state MERGED を pass として扱う）を指すことを、実行前に確認しなかった
- **自律対応内容**: worktree を `git worktree add -b feature/issue-4659 .worktrees/4659-feature origin/feature/issue-4659` で再作成し、gate の cwd を merge 後の main の repo root に指定した pre-merge phase の入力で再実行して accepted の記録と permitted=true を得てから issue_close した。その後で worktree と branch を削除し、post-merge phase を再実行して success を確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（手順の実行順序の学び。SKILL.md と scripts/README.md の phase の規定は現行どおり）
- **横展開観点**: close_mechanical_steps.ts の phase は「実行する step の集合」を指し、merge 後の最終受入評価にも pre-merge phase を使う。worktree・ブランチの削除は最終受入評価と issue_close の後（STEP-6）に行う。post-merge phase は cleanup と reclamation、Epic 反映のための phase である
- **再発条件**: case-close で merge 後の確認を post-merge phase だけで済ませようとする場合。STEP-6 の worktree 削除を STEP-5 の最終受入評価より先に実行する場合
- **予防策候補**: case-close SKILL.md の STEP-5 に「再実行する機械工程は phase pre-merge（gate の cwd は merge 後の main の repo root）であること」を明記する。scripts/README.md の I/O 契約に、post-merge phase が受入評価と終了判定記録の書出しを行わないことを記載する
- **想定反映先**: `agentdev-workflow-case-close` SKILL.md（STEP-5 と STEP-6 の順序）、scripts/README.md（I/O 契約の phase の説明）
- **関連**: 子 Issue #4659、PR #4662、Root Case #4656、intake `2027-01-01-case-close-4659-record-comments-readme-describes-cli-but-module-has-no-entry`
- **タグ**: `#case-close` `#close_mechanical_steps` `#phase` `#worktree`
