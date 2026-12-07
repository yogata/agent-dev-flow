---
id: 2026-12-07-skills-structure-test-pass-count-projection-state-alignment
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# skills_structure.test.ts の pass 数の前後比較は projection の適用状態を揃えてから行う

- **問題事象**: `skills_structure.test.ts` は投影状態で列挙母集団が変わるため、pass 数が projection の適用状態ごとに異なる値を取る。case-run #1 の差分集計では基底 214 (projection 未整備時に測定) → 207 (apply 後) となり、fail 0 で参照削除起因ではなかった
- **発生局面**: 検証（case-run #1 の pass 数差分集計）
- **検知方法**: case-run #1 の pass 数差分集計 (基底 = 編集前 `0a99ed30f`。コマンド `bun test ./src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts`) で 214 → 207 の減少を観測
- **根本原因**: 同テストは `.opencode/skills/agentdev-workflow-templates` junction の有無で列挙先 (`src/common/skills` か `.opencode/skills` か) を切り替える動的列挙のため (基底は projection 未整備、検証時は `self-sync.ps1 -Mode apply` 後のため母集団が減少)
- **自律対応内容**: 差分を動的列挙の母集団変化として内訳記録し (fail 0、参照削除起因ではない)、projection 適用状態での測定値 207 pass / 0 fail を確定値として記録した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 投影状態で列挙母集団が変わるテストの pass 数比較は、projection の適用状態を揃えてから行う
- **再発条件**: projection の適用状態が異なる時点同士で、投影状態依存の動的列挙テストの pass 数を比較する場合
- **予防策候補**: pass 数の前後比較の前に projection の適用状態を揃える
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、`src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts`、`.opencode/skills/agentdev-workflow-templates`、TS-006、`scripts/self-sync.ps1`
- **タグ**: `#bun-test` `#projection` `#dynamic-enumeration`
