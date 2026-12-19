---
id: 2026-12-20-case-close-4477-case-run-final-stage-traceability-check-gap
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

# case-run の最終段が対象要件行の implementation 宣言の有無を確認せずに PR を作成し、case-close の QG-4 完全性ゲートで停止した

- **課題**: case-run の最終段（DEL-4477-7: 最終 HEAD での統合検証と PR 作成）は、対象要件行 REQ-132-001〜003 の implementation 宣言の有無を、要件行を指定したトレーサビリティ check（--req）で確認しないまま PR #4479 を HEAD 55a46a16f で作成した。case-close の QG-4 完全性ゲート（2026-12-20 05:20 JST・Issue #4477 の停止記録コメント 7874083973）が missing-implementation 3 件で停止し、差し戻し分（DEL-4477-8・commit 5d4d29e92・traceability sidecar 26 file への宣言追加）で解消した。
- **期待する処分**: case-run の最終検証に、対象要件行を --req で指定したトレーサビリティ check の実行と PR 本文への結果記録を必須化する候補（case-run の実行契約・最終段の検証義務、PR template の検証差分）。
- **出典**: Issue #4477 の停止記録コメント 7874083973、PR #4479 本文「traceability 対応」（QG-4 完全性ゲートで停止した項目）。
- **実証根拠**: baseline: 2026-12-20、HEAD 55a46a16f で `--req REQ-129-005,REQ-130-003,REQ-131-001〜005,REQ-132-001〜003` の check が exit 2・missing-implementation 3 件（REQ-132-001〜003）。HEAD 5d4d29e92 では exit 0・12 pass / 0 fail（run-gate labels rework-trace-scoped と cc-trace-scoped。証跡 `.agentdev/tmp/4477/run-gate/` と `.agentdev/tmp/4477/close/run-gate/`）。
