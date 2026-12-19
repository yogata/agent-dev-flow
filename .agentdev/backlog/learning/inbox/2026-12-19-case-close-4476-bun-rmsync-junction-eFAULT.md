---
id: 2026-12-19-case-close-4476-bun-rmsync-junction-eFAULT
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: Bun 1.3.6 の rmSync はジャンクションに対して EFAULT を返す

- **問題事象**: bun 1.3.6 で rmSync によりジャンクションを削除しようとすると EFAULT が返った。baseline: 2026-12-19、bun 1.3.6・Windows（PR #4478 の検証環境）
- **発生局面**: 検証（ジャンクションの回収）
- **検知方法**: rmSync のエラー（EFAULT）
- **根本原因**: bun 1.3.6 の rmSync が reparse point（ジャンクション）の削除を処理できない
- **自律対応内容**: ジャンクションの回収は cmd /c rmdir（リンクのみを外す）で行い、回収後に対象パスの不在を一覧で確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: junction を含む一時領域の回収では、リンクは cmd /c rmdir で外し、実ディレクトリのみを再帰削除に渡す
- **再発条件**: bun で rmSync をジャンクションに対して実行する場合
- **予防策候補**: 回収手順に cmd /c rmdir の使用と回収後の不在確認を明記する
- **想定反映先**: agentdev-git-worktree references（worktree・probe の削除手順）
- **関連**: learning: 2026-12-03-node-26-rmdirsync-recursive-removed-fs-rmsync-review.md（削除 API の挙動の同種の観測。.agentdev/backlog/learning/inbox/）。PR #4478
- **タグ**: `#bun` `#junction` `#回収`

---
