---
id: 2026-11-30-failclosed-3-cases-missing-req-rows
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4290 本文の Findings の intake、Issue #4258 完了記録コメント 7280072136 所見 (1))
status: unreviewed
---

# 採用宣言の循環・不正日付・パス脱出の拒否 3 事例に対応する要件行が REQ-104 と REQ-105 のいずれにも存在しない (規定は Design「ADF 採用規約機構」の解決手順節のみ)

- **課題**: Issue #4258 (PR #4290) が実現した fail-closed の 3 事例 (循環の拒否、不正日付の拒否、パス脱出の拒否) に対応する要件行が REQ-104 と REQ-105 のいずれにも存在しない。規定は Design「ADF 採用規約機構」(docs/designs/foundations/adopted-conventions.md、accepted) の解決手順節のみにある。要件が要件行を持たない実装が REQ の下に存在する状態
- **期待する処分**: 要件行の追加要否は規範側の判断 (req-define) で行う。追加する場合は REQ-104 または REQ-105 への行新設と ADF-COVERS 宣言の追随
- **出典**: PR #4290 本文の Findings の intake (発見元: case-run の TS-008-b 実現行特定)、Issue #4258 完了記録コメント 7280072136 の所見 (1)
- **実証根拠**: トレーサビリティ check (実現 24 行) で REQ-105 全 14 行と REQ-104 の 10 行が pass しているが、3 事例の拒否挙動を直接規定する行は存在しない (PR 本文の申告)。計測 baseline: 2026-11-30、HEAD 85ce11785、resolve.test.ts 新規 6 件 (fail-closed 3 事例と自動降格禁止) が合格
- **関連**: learning: 2026-11-30-case-close-design-promotion-procedure.md (.agentdev/backlog/learning/inbox/、Design「ADF 採用規約機構」の昇格)、intake: 2026-11-30-design-finalize-candidates-pr-4290.md
