---
id: 2026-12-28-case-close-4558-verification-scope-policy-follow-process-has-no-skill-side-reference
created_at: 2026-12-28T16:10:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕の Epic 最終 case-close。QG-4 の Design と Skill 側実装の意味突合（読取専用サブエージェント）の残所見。TS-004 は Design を直接読む検証方法で成立しているため完了は阻害せず、Skill 側の参照の要否の検討対象として登録のみ)
status: unreviewed
---

# 「検証スコープポリシー追随工程」は Design（case-revise.md・definition-package.md）にのみ存在し、Skill 側（case-revise・case-open・req-define）に参照がないため、Skill 本文の読取だけからは policy.yaml 登録を設計修正PR に含める規律に到達できない

- **課題**: RU-0360 の AG-004 は「case-revise で Definition 変更にトレーサビリティポリシー（traceability/policy.yaml）への登録・更新が伴う場合、当該登録を Definition 変更の作業項目として設計修正PR に含める」と規定し、Design は `docs/designs/commands/case-revise.md`「検証スコープポリシー追随工程（REQ-021-028）」と `docs/designs/commands/case-open/references/definition-package.md`「検証スコープポリシー追随工程（REQ-030-015）」に正を置く。一方 `src/common/skills/` 配下に「検証スコープポリシー追随工程」への言及は 0 件、`agentdev-workflow-case-revise` には policy.yaml・artifact_actions・設計修正PR への包含の記述も 0 件である（`agentdev-workflow-req-define` の policy 言及は test-strategy-guides.md の件数期待の記述のみ）。Skill は Design を正とする構造のため動作上の欠落とはいえないが、Skill 本文の読取だけでは「REQ 行の変更を伴わない登録単体も Definition 変更として扱い作業 PR に載せない」規律に到達しない。
- **期待する処置**: 次のいずれかに決める。(a) `agentdev-workflow-case-revise` と `agentdev-workflow-case-open` の Skill 本文へ、Design の同節への参照行（policy.yaml への登録・更新を Definition 変更の作業項目として設計修正PR に含める旨）を追加する。(b) Design のみが正とし、Skill は Design 参照で足りると判断する。REQ 行変更を伴わない登録単体を作業 PR に載せる誤り（RU-0358 / PR #4545 で発生した作業 PR 経路）を防ぐ観点で判断する。
- **出典**: `docs/designs/commands/case-revise.md`（L31–33。RU-0360 の ACT-DESIGN-005）、`docs/designs/commands/case-open/references/definition-package.md`（L29）、`docs/designs/commands/req-define/references/artifact-actions.md`（ACT-DESIGN-006 の引き継ぎ先）、`src/common/skills/agentdev-workflow-case-revise/`、Root Case #4558 の完了条件 2（TS-004）。
- **実証根拠**: Root Case #4558 の case-close（2026-12-28、main e166f9306）。Design と Skill 側実装の意味突合（読取専用サブエージェント）の残所見 (b)。grep「検証スコープポリシー追随工程」は docs/designs/commands 配下 3 件（上記）、src/common/skills 配下 0 件。TS-004 は Design を直接読む検証方法により成立を確認済み（完了記録コメント issuecomment-8142016379）。
