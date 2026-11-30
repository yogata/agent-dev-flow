---
id: 2026-11-30-senpi-structure-test-relative-import-blindspot
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4288 本文の Findings の intake 1 件目、Issue #4265 完了記録コメント 7281328830 所見 (1))
status: unreviewed
---

# src/senpi/tools/tests/structure.test.ts の「src/senpi/ 配下の .ts は src/opencode/ を参照しない」検査は import 文内のリテラル src/opencode/ の照合のみで、相対パス import を検出できない

- **課題**: `src/senpi/tools/tests/structure.test.ts` の依存分離検査は import 文内のリテラル `src/opencode/` の照合のみで、相対パス import (`../../../../opencode/`) を検出できない。Issue #4265 (PR #4288) の本差分前の唯一の該当 import はこの検査を通過して存在していた。現時点で相対パスの該当 import は 0 件 (git grep で確認)
- **期待する処分**: 相対解決による検出強化 (structure.test.ts の検査の拡張)。修正対象は structure.test.ts の検査ロジック
- **出典**: PR #4288 本文の Findings の intake 1 件目、Issue #4265 完了記録コメント 7281328830 の所見 (1)
- **実証根拠**: 本差分前の該当 import の存在 (検査通過) と、修正後の git grep 0 件 (相対パスを含む)。計測 baseline: 2026-11-30、HEAD c972be256
- **関連**: intake: 2026-11-30-edit-semantics-readargs-duplicate.md (.agentdev/backlog/intake/inbox/、依存分離の結果残った複製)
