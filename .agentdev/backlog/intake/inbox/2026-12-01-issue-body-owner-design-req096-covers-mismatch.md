---
id: 2026-12-01-issue-body-owner-design-req096-covers-mismatch
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。Issue #4259 完了記録コメント 7287549816 (Design 棚卸し)、qg4-4259/00-verification-report.md 節 3・節 6)
status: unreviewed
---

# Issue #4259 本文の「正規所有者: REQ-096 / decision-lifecycle.md」に対し、decision-lifecycle.md は REQ-096 を ADF-COVERS 宣言でカバーしない (design 対応は responsibility-boundaries.md と quality-gate-model.md が担う)

- **課題**: Issue #4259 本文は REQ-096 の正規所有者 Design として decision-lifecycle.md を名指したが、同 Design は REQ-096 を ADF-COVERS 宣言で直接カバーしない。実際の design 対応は responsibility-boundaries.md (REQ-096-001〜031) と quality-gate-model.md (REQ-096-032〜034) が担う。実装文言 (機械的閾値の扱い) は decision-lifecycle.md の「機械的閾値の扱い」節と整合している (独立検証の実読)。missing-design 0 件であり整合は保たれている
- **期待する処分**: Issue 本文の「正規所有者: REQ-096 / decision-lifecycle.md」と ADF-COVERS 宣言の対応の確認 (Issue 本文側の名指しを design 宣言と整合させるか、宣言側の考え方を確認するか)
- **出典**: Issue #4259 完了記録コメント 7287549816 (Design 棚卸し)、qg4-4259/00-verification-report.md 節 3・節 6
- **実証根拠**: 独立検証が docs/designs 配下の全 ADF-COVERS 宣言と 34 行の突合を実施 (gate-coverage.cjs)、decision-lifecycle.md の REQ-096 宣言なしを確認。REQ-096-030 の本文規定 (responsibility-boundaries Design から参照できること) と整合。計測 baseline: 2026-12-01、Issue #4259 head aef1b8399
