---
id: 2026-11-30-skill-md-body-budget-7-over
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。fix-4253/REPORT.md §3、qg4-4253/01-fix-reverify-report.md §2 (rv-validation-output.txt の byte 実測)、Issue #4253 検証証拠コメント 7269035785 の所見 (2))
status: unreviewed
---

# 公開 9 Skill の SKILL.md 本文が 8〜10 KB 目安を超える 7 件 (REQ-125-013 の命題未達、lint_skills BodyBudget は報告のみ)

- **課題**: 公開 9 Skill の SKILL.md 本文のうち 7 件が 8〜10 KB 目安を超える (req-define 21,376 byte、phase-transition 18,502、case-auto 17,752、backlog-auto 14,800、phase-tasks-create 13,638、phase-review 12,719、phase-tasks-update 12,207。達成は phase-artifacts-update 9,387・migrate 6,858)。base から 7 件が超過しており、Wave-3 の業務契約の移管で +453〜+3,029 byte 増加した。REQ-125-013 (SKILL.md 本文 8〜10 KB 目安 + references 分離) は命題未達のため sidecar 宣言せず、missing-implementation 5・missing-verification 8 のうち REQ-125-013 分 2 件が findings に残存している
- **期待する処分**: 公開 9 Skill の references への本文分離による本文予算の解消方針の判断 (lint_skills BodyBudget は報告のみの運用方針のため傾向管理。REQ-125-013 の達成方法の検討を含む)
- **出典**: fix-4253/REPORT.md §3、qg4-4253/01-fix-reverify-report.md §2、Issue #4253 検証証拠コメント 7269035785 の所見 (2)
- **実証根拠**: 9 SKILL.md の byte 実測 (2026-11-30、HEAD e06f2bd5f、rv-validation-output.txt)。lint_skills Warning 32 件 (body budget 31 + description 集約予算 1) は報告のみの運用方針 (REQ-010-082)。計測 baseline: 2026-11-30、HEAD e06f2bd5f
- **関連**: 2026-11-30-host-github-guidance-description-610.md (description 予算超過の別件)、2026-11-30-wave3-excluded-rows-known-gaps-13.md (REQ-125-013 分の findings)
