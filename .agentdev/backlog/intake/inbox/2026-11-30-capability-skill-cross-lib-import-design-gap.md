---
id: 2026-11-30-capability-skill-cross-lib-import-design-gap
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。Issue #4258 完了記録コメント 7280072136 所見 (2)、PR #4290 本文 Design確定候補 3 (解決消費の接続方式))
status: unreviewed
---

# artifact-semantics から adopted-conventions への Capability Skill 間の lib import が 1 本増えた。配布依存境界 Design に Capability Skill 間の lib import を扱う明示の条項がない

- **課題**: Issue #4258 (PR #4290) の規約解決の一元化により、design-basis.ts が agentdev-adopted-conventions の resolveBasis を相対 import する Capability Skill 間の lib import が 1 本増えた。配布依存境界 Design (docs/designs/foundations/distribution-boundary.md) には Capability Skill 間の lib import を扱う明示の条項がなく、この接続方式が契約上どこに位置づくかが未規定
- **期待する処分**: 配布依存境界 Design への Capability Skill 間 lib import の条項追加の要否判断 (req-define と phase-artifacts-update の正規経路)。checker の source profile は違反 0 で現行の検査は通過している
- **出典**: Issue #4258 完了記録コメント 7280072136 の所見 (2)、PR #4290 本文 Design確定候補 3
- **実証根拠**: 配布依存境界 checker の source profile は exit 0・scanned 519・違反 0 (worktree、HEAD 85ce11785)。link profile は base と同一内訳 (host 局所の既知所見のみ)。計測 baseline: 2026-11-30
- **関連**: intake: 2026-11-30-design-finalize-candidates-pr-4290.md (.agentdev/backlog/intake/inbox/、接続方式の候補)、learning: 2026-11-30-case-close-design-promotion-procedure.md
