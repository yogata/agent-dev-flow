---
id: 2026-11-30-req-001-008-req-004-003-verification-missing
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。Issue #4257 検証証拠コメント 7264801401 所見 (1)、.agentdev/tmp/case-close-4257/qg4/00-record-summary.md 手順 C)
status: unreviewed
---

# REQ-001-008 と REQ-004-003 の verification 対応の欠落 (base から既存、RU-0315 の対象外)

- **課題**: REQ-001-008 と REQ-004-003 は Design「採番管理」の ADF-COVERS(implementation) に含まれるが、verification 対応が base から欠けている。RU-0315 (#4257) の実現対象外で、本 Issue の変更起因ではない。
- **期待する処分**: verification 対応の整備 (変更起因ではなく既存の欠落として別途判断)
- **出典**: Issue #4257 検証証拠コメント 7264801401 所見 (1)、#4257 QG-4 (V5) 手順 C
- **実証根拠**: --req 7 行 (REQ-001-008/009/013/042/070、REQ-004-003、REQ-117-002) の check で worktree・base とも missing-verification に REQ-001-008・REQ-004-003 を検出 (REQ-001-013 は本 PR で解消)。計測 baseline: 2026-11-30、head 26a96b09e / base 7e8d6a394、traceability check exit 2 (pass 8 / fail 4)
