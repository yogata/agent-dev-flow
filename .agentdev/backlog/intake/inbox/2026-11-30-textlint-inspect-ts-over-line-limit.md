---
id: 2026-11-30-textlint-inspect-ts-over-line-limit
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4288 本文の Findings の intake 2 件目、Issue #4265 完了記録コメント 7281328830 所見 (2))
status: unreviewed
---

# lib/inspect.ts (agentdev-textlint-guard) が純 259 行で 250 行上限を超過 (本差分の追加は 2 行)。準備・検査・再利用の責務分割候補

- **課題**: `src/opencode/plugins/agentdev-textlint-guard/lib/inspect.ts` (guard と gate の両入口の共通判定 core) が純 259 行で 250 行上限を超過している。Issue #4265 (PR #4288) の差分による追加は 2 行であり、超過の主因は既存の行数。準備・検査・再利用の責務分割が候補
- **期待する処分**: inspect.ts の責務分割 (準備・検査・再利用への分離) の要否判断。line-limit の検査が警告として扱うか違反として扱うかの確認も含める
- **出典**: PR #4288 本文の Findings の intake 2 件目、Issue #4265 完了記録コメント 7281328830 の所見 (2)
- **実証根拠**: 純 259 行の実測 (本差分の追加 2 行)。計測 baseline: 2026-11-30、HEAD c972be256
- **関連**: なし (単独トピック)
