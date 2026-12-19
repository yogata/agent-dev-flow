---
id: 2026-12-20-case-close-4477-run-gate-scratch-relative-path-cwd-dependent
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: run-gate の --scratch は相対 path で渡すと cwd 次第で生成先が変わる

- **問題事象**: run-gate.ts の --scratch を相対 path で渡すと、cwd 次第で meta・log が別の directory へ生成された
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: scratch path を相対 path で渡し、生成先が cwd に依存する動作を前提にしていなかったこと
- **自律対応内容**: cwd を worktree root に統一するか、--scratch を絶対 path で渡す運用に切り替えた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 相対 path を受理する tool の生成先は cwd に依存する。worktree 実行では cwd を worktree root に統一するか、絶対 path を渡す
- **再発条件**: --scratch を相対 path で渡して worktree root 以外の cwd で実行する場合
- **予防策候補**: run-gate.ts の実行手順で --scratch は絶対 path で渡す（または cwd を worktree root に統一する）
- **想定反映先**: run-gate.ts（--scratch の path 指定）
- **関連**: PR #4479
- **タグ**: `#run-gate` `#相対path` `#cwd依存`

---
