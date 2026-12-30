---
id: 2026-12-30-case-run-4618-run-gate-traceability-exit2-baseline-shown-as-fail
created_at: 2026-12-30T19:25:00+09:00
source: case-run capture (Root Case #4615〔RU-0365〕の子 #4618 実装 PR #4623 の Findings / Capture候補から)
status: inbox
---

## 2026-12-30: run-gate 経由の traceability check は既知基準点内の fail でも一行サマリが result=fail になる

- **問題事象**: run-gate 経由で agentdev-traceability check.ts を実行すると、既知基準点（missing-implementation 36・missing-verification 27、pass 10 / fail 2）内の既知 fail を含むため exit=2 となり、run-gate の一行サマリには `result=fail` と表示される。文言のみの変更 PR でも毎回同じ表示になる。
- **発生局面**: 実装（子 #4618 の case-run 検証）
- **検知方法**: run-gate の一行サマリと、退避した stdout.log の JSON 報告（pass 10 / fail 2）を突合し、fail が既知基準点集合と同一であることを確認。
- **根本原因**: check.ts は fail を含む限り exit=2 を返す仕様で、run-gate は子プロセスの終了コードをそのまま pass/fail へ透過する。既知基準点（known-missing baseline）との突合は run-gate の外（検証記録・pre-merge 機械工程の baseline contrast）で行われるため、一行サマリの result と実判定がずれる。
- **自律対応内容**: 検証差分の記録に「exit=2（fail 2 / pass 10・既知基準点と同一・変更起因の増分なしで期待どおり）」と明記し、基準点突合で判定した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（run-gate の表示仕様の改善候補）。
- **横展開観点**: 既知 fail を含む checker を run-gate で包む検証では、一行サマリの result で判定せず、基準点との集合突合を検証記録へ残す。
- **再発条件**: traceability check 等、既知 fail を含む checker を run-gate 経由で実行するとき。
- **予防策候補**: run-gate に期待終了コード（例: --expect-exit 2）または baseline 突合オプションを設け、一行サマリに result=baseline-match を出す。または scripts/README.md の run-gate 節に「終了コード透過の result は基準点突合と無関係」と明記。
- **想定反映先**: `agentdev-workflow-case-run` scripts/run-gate.ts、scripts/README.md（検証結果表示ランナー節）
- **関連**: Root Case #4615、Issue #4618、PR #4623、learning `2026-12-28-case-close-4558-zero-target-epic-final-close-needs-known-missing-baseline-for-exit-2-traceability`
- **タグ**: `#case-run` `#run-gate` `#traceability`
