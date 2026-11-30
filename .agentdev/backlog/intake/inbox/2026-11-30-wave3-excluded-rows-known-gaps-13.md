---
id: 2026-11-30-wave3-excluded-rows-known-gaps-13
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4286 本文 Findings/intake、qg4-4253/01-fix-reverify-report.md §3 (rv-trace-104)、Issue #4253 検証証拠コメント 7269035785)
status: unreviewed
---

# Wave-3 の 3 Issue が実現しない対象外 10 行の既知欠落 13 件 (main 全体 check の既知欠落の一部)

- **課題**: Wave-3 の case-close の差し戻し (DEL-4253-3) で宣言しなかった対象外 10 行の base 由来欠落 13 件: REQ-117-006 (missing-implementation 1)、REQ-125-011 (2)、REQ-125-013 (2)、REQ-125-014 (2)、REQ-002-010 (1)、REQ-002-030 (1)、REQ-002-031 (1)、REQ-002-033 (1)、REQ-002-034 (1)、REQ-002-040 (1)。REQ-125-013 は命題未達のため宣言できない行、残り 9 行は当該 Issue が実現しない行。いずれも main の全体 check の既知の欠落 (missing-implementation 57 行・missing-verification 90 行) の一部であり、当該 Wave では宣言しない (不実な covers の回避)
- **期待する処分**: 対象外 10 行の解消は各 REQ 行を担当する後続要求での対応 (REQ-117-006 は sidecar 重複キーの二層予防、REQ-125-011 は大型設計文書の分割と INDEX.md 索引体系、REQ-125-014 は context-budget-guard の配布提供、REQ-002-010 は agentdev 予約名規約、REQ-002-040 は決定的処理の正規配置基準、REQ-002-030/031/033/034 は Project Extensions と委譲契約の各規約)
- **出典**: PR #4286 本文 Findings/intake、qg4-4253/01-fix-reverify-report.md §3、Issue #4253 検証証拠コメント 7269035785
- **実証根拠**: traceability check (--req 104 行) exit 2、findings 13 = missing-implementation 5 + missing-verification 8、全件が除外 10 行上、94 行集合上の finding 0 件。計測 baseline: 2026-11-30、HEAD e06f2bd5f、check.ts --root worktree --req 104 行
- **関連**: 2026-11-30-traceability-check-all-req-missing-lines.md (main 全体 check の missing 57+90 の intake)、2026-11-30-skill-md-body-budget-7-over.md (REQ-125-013 分の内訳)
