---
id: 2026-12-05-req-006-109-111-verification-attachment
created_at: 2026-12-05T22:25:00+09:00
source: case-close capture (Root Case #4377 / PR #4379。利用者判断 2026-12-05 22:14 の案 2 に含まれる後続要求)
status: unreviewed
---

# REQ-006-109・REQ-006-111 の verification 対応が未付与のまま任意維持登録されている

- **課題**: REQ-006-109 と REQ-006-111 は、恒続的な検証手段の宣言を持たないまま `traceability/policy.yaml` の verification 軸 optional に任意維持 (資料区分 D) として登録されている。2 行は base `6daf25f5c` の時点から verification 対応が欠落しており、Root Case #4377 の 3完全性ゲートを完了阻止にした。利用者判断 (2026-12-05 22:14、案 2) により任意維持へ登録して完了阻止を解除したが、2 行の検証対応は付与されていない
- **期待する処分**: 2 行の命題を検証する試験を確定し、側車へ verification 対応として宣言したうえで、policy.yaml の optional から 2 行を解除する。再利用候補は `src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts`、`skills_structure.test.ts`、`traceability_workflow.test.ts` (learning-promote・intake-promote を参照)。候補が命題を検証しているかは未確認
- **出典**: Issue #4377 の停止記録コメント (commentId 7438321738) と、それに対する利用者の判断 (2026-12-05 22:14、「案 2 で進めてください」)
- **実証根拠**: 対象 19 行の traceability check が missing-verification の 2 行 (REQ-006-109、REQ-006-111) で exit 2。HEAD と base で出力が一致し、Root Case #4377 の変更が導入した欠落は 0 件。現行 corpus の test file 3 件が learning-promote / intake-promote を参照
- **関連**: `2026-12-04-traceability-check-missing-46-82-baseline-debt` (全量の missing-implementation・missing-verification の既存債務)、REQ-006-109、REQ-006-111、REQ-021-028
