---
title: "IR-008: Skill references/ 存在"
status: accepted
created: 2026-08-20
updated: "2027-01-01"
detection_method_class: machine-check
implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-008.ts, src/common/skills/repo-agentdev-integrity/rules/reference-path-core.ts]
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-008: Skill references/ 存在

| Field | Value |
|-------|-------|
| rule_id | IR-008 |
| description | SKILL.md と reference ファイルが参照するパスが実ファイルを指すこと。他 skill の `references/` 配下へ解決される bare 参照を cross-skill-references として検出すること |
| severity | strict |
| category | broken-reference |
| detection_method | SKILL.md 内と reference ファイル内のパス抽出 → 存在確認 → bare 参照の文脈解決。パス成分を囲む Markdown backtick（インラインコード修飾）はパス解決前に除去する（REQ-036-008）。bare 参照が他 skill の `references/` 配下へ文脈解決される場合は cross-skill-references NG として報告し、skill 名と責務名による参照への修正を促す。`references/` 以外の他 skill 資産（`scripts/`、`templates/` 等）への bare 参照は従来どおり、SKILL.md は明示パスへの修正を促し、reference ファイルは文脈解決で ok とする |
| affected_artifacts | [skills, skill references] |
| related_req | [REQ-036-008, REQ-002] |
| related_design | [integrity-contracts.md, agentdev-authoring.md] |
| gate_level | full-audit, delta-guard |
| false_positive_risk | 中。裸参照の解決ルール（cross-skill-references では、自 skill の `references/` への bare 参照と、`references/` 以外の他 skill 資産への reference ファイルからの言及を対象外とする）に注意。backtick で囲まれたパス成分はコード書式として扱い、パス解決の前に除去するため、backtick 起因の偽陽性は発生しない（REQ-036-008） |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-008 / IR-062: パス参照実在`。正常系（自 skill の references/・templates/）・違反系（未解決パス・他 skill の `references/` 配下へ解決される bare 参照）・許容系（自 skill の references/ への bare 参照・他 skill の scripts/・templates/ への reference ファイルからの bare 参照）を同一ケースで保持 |
| finding_route | intake |
| triage_action | 参照先を作成する、または参照を修正する。他 skill の `references/` 内部への参照は skill 名と責務名による参照へ修正する |
| last_verified | 2026-07-03 |
