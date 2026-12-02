---
id: 2026-12-03-ir016-skip-dir-names-not-applied-to-listfilesrecursive
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」A-1)
status: unreviewed
---

# IR-016 が node_modules 等の git 無視済み環境物を違反として検出する（engine/context.ts の SKIP_DIR_NAMES が rules/ir-016.ts の listFilesRecursive に適用されていない）

- **課題**: 正規の `bun install` 後に `cli.ts` 全量・pre-push の IR-016 が node_modules 等 git 無視済み環境物を違反として検出する。根拠: `engine/context.ts` の `SKIP_DIR_NAMES` が `rules/ir-016.ts` の `listFilesRecursive` に適用されていない。修正対象は `src/common/skills/repo-agentdev-integrity/rules/ir-016.ts`（列挙への skip 適用）と `engine/context.ts`（定義の接続）の別要求切り出し
- **期待する処分**: IR-016 の列挙経路へ SKIP_DIR_NAMES（node_modules 等）を適用する修正の評価。 workaround（B-7: install → 検査 → 副産物除去 → 再検査）との関係整理
- **出典**: PR #4342 本文「Findings/ Capture候補」A-1、Issue #4273 完了記録コメント 7354599025
- **実証根拠**: 正規 bun install 後の cli.ts 全量・IR-016 が 1758 件の違反を検出（2026-12-03 実測）。計測 baseline: 2026-12-03、PR HEAD 90f204b0（merge 8f7ef6ec8）、`cli.ts` 全量を bun install 後に実行した場合。副産物除去後は 0 違反（同一環境の対照実測）
- **関連**: learning: 2026-11-29-verification-node-modules-ir016-reclaim-order.md（.agentdev/backlog/learning/inbox/、回収順序の学び）、intake: 2026-11-25-ir016-rule-vs-copy-projection-actual-mismatch.md（隣接領域）
