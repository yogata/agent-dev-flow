---
id: 2026-12-01-pr-4294-ac5-phase-domain-state-suite-attribution
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4294。PR #4294 本文 RU-0320 の受け入れ条件の確認 AC5 (b)、Issue #4262 完了記録コメント 7295539124 所見 (3)、qg4-4262/00-verification-report.md 2.7・7.4)
status: unreviewed
---

# PR #4294 本文の AC5 (b) の phase_domain_state.test.ts は実在場所が repo-agentdev-integrity/scripts/tests/ 配下 (ptc suite ではない) で suite 帰属の明記がない

- **課題**: PR #4294 本文の「RU-0320 の受け入れ条件の確認」の AC5 (b)「既存試験で立証済み」は phase_domain_state.test.ts を挙げているが、suite の帰属が明記されていない。実在場所は src/common/skills/repo-agentdev-integrity/scripts/tests/ 配下 (ptc suite ではなく bun test 分割 1・2 の対象) である。試験名自体は junit XML から抽出した試験名と全件一致のため申告の不備ではないが、suite 帰属の明記があるとより正確
- **期待する処分**: PR 本文の試験の suite 帰属の明記 (PR テンプレート・case-run の申告手順への反映の検討を含む)
- **出典**: PR #4294 本文 RU-0320 の受け入れ条件の確認 AC5 (b)、Issue #4262 完了記録コメント 7295539124 所見 (3)、qg4-4262/00-verification-report.md 2.7 節 (試験名突合表 #17 と所在確認)・7.4 (所見 4)
- **実証根拠**: junit XML・試験ファイル grep・前工程記録 ptc-test-names.txt との 3 重照合で試験名は全件実在 (実在しない申告 0 件)、ファイルの所在は scripts/tests/ 配下。計測 baseline: 2026-12-01、main 68fcbed11
- **関連**: intake: 2026-12-01-pr-4295-4294-targeted-docs-guard-underreported.md、2026-12-01-pr-body-docs-guard-declaration-inaccuracies-w5.md (.agentdev/backlog/intake/inbox/、PR 本文申告の正確さ系)
