---
id: 2026-11-30-host-github-guidance-description-610
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。qg4-4253/00-verification-report.md 所見 2、Issue #4253 検証証拠コメント 7269035785 の所見 (3)、PR #4286 本文品質メトリクス (lint_skills))
status: unreviewed
---

# agentdev-host-github-guidance の description が 610 文字で lint_skills の 600 字上限を超過 (base からの既知 NG 1 件)

- **課題**: lint_skills の NG 1 件が agentdev-host-github-guidance の description 610 文字 (上限 600 超) で、base 9885a7229 からある既知の所見。Wave-3 の合格基準 (TS-003 対象の 9 command・9 Skill に violation なし) には該当しない対象外だが、lint_skills の exit 1 の唯一の NG として残存している
- **期待する処分**: description の 600 字以内への短縮要否の判断 (公開 Skill の description 予算と同じ AG-005 の運用)
- **出典**: qg4-4253/00-verification-report.md 所見 2、Issue #4253 検証証拠コメント 7269035785 の所見 (3)、PR #4286 本文品質メトリクス (lint_skills worktree OK 743 / NG 1 / Warning 32、base 再現 OK 734 / NG 10 = 既知 1 + 公開 9 soft guard 9)
- **実証根拠**: lint_skills 実行の worktree (HEAD 7e8b5b68a) と base 再現 (--root host root) の比較で由来を確認。計測 baseline: 2026-11-30、HEAD 7e8b5b68a / base 9885a7229
- **関連**: 2026-11-30-skill-md-body-budget-7-over.md (SKILL.md 本文予算超過の別件)
