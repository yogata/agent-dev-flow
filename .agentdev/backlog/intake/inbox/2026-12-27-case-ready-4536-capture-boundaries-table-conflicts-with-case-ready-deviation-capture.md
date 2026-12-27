---
id: 2026-12-27-case-ready-4536-capture-boundaries-table-conflicts-with-case-ready-deviation-capture
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-7 の capture 保存でキャプチャ境界を確認した対応)
status: unreviewed
---

# キャプチャ境界の責務表が case-ready を「原則非関与（REQ 再構成 Intake のみ生成可能）」と記述し、case-ready SKILL.md の「deviation capture 保存」と矛盾する

- **課題**: `agentdev-workflow-case-run` skill の `references/capture-boundaries.md` の「コマンド責務境界」表は、Definition 保存内部責務（case-ready / case-revise）を「原則非関与」で「REQ 再構成 Intake（`.agentdev/backlog/intake/inbox/req-restructure/**`）のみ生成可能」とする。一方、`agentdev-workflow-case-ready` skill の SKILL.md は「deviation capture 保存: 実観測した deviation を委譲スキル経由で Split Rule に従い `.agentdev/backlog/intake/` または `.agentdev/backlog/learning/` へ保存（git 永続化は明示パス指定）」と規定し、工程支援に capture 委譲先の skill を列挙する。同じ表の case-open「非関与: Intake/ Learning キャプチャを行わない」に対し、Root Case #4536 では監督指示により case-open と case-ready が intake / learning inbox へ capture を保存した。実行者はどちらの規定に従うかを判断する必要があった。
- **期待する処分**: どちらを正とするかを決めて整合させる。(a) case-ready の deviation capture 保存を正とする場合は責務表の行を改める。(b) 責務表を正とする場合は case-ready SKILL.md の deviation capture 保存の規定を改める。case-open の行と監督指示による capture の運用の関係も併せて確認する。
- **出典**: Root Case #4536（RU-0358）の case-ready の capture 保存。`src/common/skills/agentdev-workflow-case-run/references/capture-boundaries.md`（「コマンド責務境界」表）。`src/common/skills/agentdev-workflow-case-ready/SKILL.md`。
- **実証根拠**: baseline main 5dbbdfc89（2026-12-27）。(1) capture-boundaries.md 32 行「Definition 保存内部責務（case-ready / case-revise） | 原則非関与 | REQ 再構成 Intake（…）のみ生成可能」と 33 行「case-open | 非関与 | Intake/ Learning キャプチャを行わない」。(2) case-ready SKILL.md 22 行に「deviation capture 保存」の規定がある。(3) commit 2a10645de「chore(backlog): RU-0358 の case-open の capture を intake / learning inbox へ保存 (Refs: #4536)」が main に存在する。
