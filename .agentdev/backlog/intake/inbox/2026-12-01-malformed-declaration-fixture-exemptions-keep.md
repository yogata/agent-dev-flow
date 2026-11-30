---
id: 2026-12-01-malformed-declaration-fixture-exemptions-keep
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。PR #4293 本文 Findings/intake、Issue #4264 完了記録コメント 7287634563 所見 (6)、qg4-4264/00-verification-report.md 節 7 所見 7 (AC-4))
status: unreviewed
---

# fixture 限定免除 (check.ts の MALFORMED_DECLARATION_FIXTURE_EXEMPTIONS) は policy の免除とは別機構として現状維持された。廃止には Design・REQ の変更が必要

- **課題**: Issue #4264 で fixture 限定免除 (MALFORMED_DECLARATION_FIXTURE_EXEMPTIONS) を廃止せず現状維持とした。policy.yaml の免除とは別機構であり、廃止には Design・REQ の変更が必要 (本 Issue の範囲外)
- **期待する処分**: RU-0327 の AC-4 (旧時期区分による限定 gate 免除をなくす) との関係を含め、fixture 限定免除の廃止の要否を Design・REQ の変更経路で判断する
- **出典**: PR #4293 本文 Findings/intake、Issue #4264 完了記録コメント 7287634563 所見 (6)、qg4-4264/00-verification-report.md 節 7 所見 7 (AC-4)
- **実証根拠**: 独立検証が本 PR に gate 免除系の変更が含まれないことを確認 (check.ts の diff 全読)。計測 baseline: 2026-12-01、Issue #4264 head 6938b476a
- **関連**: intake: 2026-12-01-ru-0317-0327-acceptance-uncovered-rows.md (.agentdev/backlog/intake/inbox/、AC-4 は横断受入の照合事項)
