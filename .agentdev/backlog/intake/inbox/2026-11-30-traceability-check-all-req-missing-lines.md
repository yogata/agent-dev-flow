---
id: 2026-11-30-traceability-check-all-req-missing-lines
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4284 本文 Findings/intake、.agentdev/tmp/case-close-epic4244-w2/trace-fix-verify/REPORT.md §1)
status: unreviewed
---

# main のトレーサビリティ check 全体実行 (--req なし) に base から missing-implementation 57 行・missing-verification 90 行

- **課題**: main のトレーサビリティ check の全体実行 (`--req` なし) に、base から存在する `missing-implementation` 57 行 (REQ-001-027、REQ-001-044、REQ-002-020 など) と `missing-verification` 90 行 (REQ-001-001、REQ-001-002 など) がある。`--req` 付き実行では対象 REQ 行に限定して計上されるため、対象行集合に含まれない限り機械工程の exit 0 には影響しない。PR #4284 の対象外として観測のみ記録された。
- **期待する処分**: 全体実行の missing-* の棚卸しと解消方針の判断 (ゲート構成への影響の検討を含む)
- **出典**: PR #4284 本文 Findings/intake「Epic #4244 の case-close の Capture で取りまとめる」。T1 隔離検証 (trace-fix-verify/REPORT.md §1)
- **実証根拠**: base 7e8d6a394 (host root) の check 全体 exit 2 (pass 7 / fail 5)、missing-implementation 57・missing-verification 90。修正後 (head 0b530691d) も同値のまま残存 (fail 2 種)。計測 baseline: 2026-11-30、`bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root <host root>`、structuralOnly
