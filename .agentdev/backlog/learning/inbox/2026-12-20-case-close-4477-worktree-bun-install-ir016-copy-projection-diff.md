---
id: 2026-12-20-case-close-4477-worktree-bun-install-ir016-copy-projection-diff
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: worktree の canonical 側 bun install は copy 投影側と同時に行う（IR-016 大量検出の回避）

- **問題事象**: worktree の canonical 側 package（copy 投影が存在する repo-* 系）へ bun install すると、IR-016 が node_modules・bun.lock の source ↔ copy projection 差分として大量検出した（本段で 1772 件）
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: canonical 側のみを整備して copy 投影側が未整備のままになり、node_modules・bun.lock の差分が検出されたこと（いずれも gitignore 対象で追跡 file 変化としては現れない）
- **自律対応内容**: canonical と copy 投影の両側で同時整備し、IR-016 の差分検出を解消した（いずれも gitignore 対象で追跡 file 変化なし）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: copy 投影が存在する package の依存整備は canonical と copy 投影の両側で同時に行う。gitignore 対象の差分は追跡 file 変化として検出されない
- **再発条件**: copy 投影が存在する repo-* 系 package の canonical 側のみへ bun install する場合
- **予防策候補**: worktree 依存整備の手順に canonical と copy 投影の両側整備を明記する
- **想定反映先**: worktree 依存整備の手順
- **関連**: PR #4479
- **タグ**: `#worktree` `#bun-install` `#copy投影`

---
