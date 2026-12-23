---
id: 2026-12-24-case-ready-4490-capture-boundary-table-contradicts-definition-workflow-capture-steps
created_at: 2026-12-24T02:34:00+09:00
source: case-ready capture (Root Case #4490〔RU-0353〕の case-ready。QG-2 独立検証の capture_handoff の保存可否の判断で検出)
status: unreviewed
---

# capture の責務境界表が case-open・case-ready・case-revise の deviation capture 手順と矛盾する

- **課題**: `src/common/skills/agentdev-workflow-case-run/references/capture-boundaries.md`（AgentDevFlow コマンド群における Intake / Learning キャプチャの責務境界を定義する一次参照）のコマンド責務境界表は、case-open を「非関与（Intake / Learning キャプチャを行わない）」、case-ready と case-revise を「原則非関与（REQ 再構成 Intake のみ生成可能）」と記す。一方で各 workflow は deviation capture を定める。`agentdev-workflow-case-open` の SKILL.md は STEP-6 を「deviation capture・完了報告」とし、実観測した deviation の保存を learning-promote と intake-promote へ委譲する。`agentdev-workflow-case-ready` の SKILL.md の副作用節は「deviation capture 保存」を記載し、QG-2 独立検証委譲の委譲時最小契約は `capture_handoff` を必須の key として持つ。`agentdev-workflow-case-revise` の references も同様の委譲を記す。実績では Root Case #4490 の case-open が観測を intake 3 件・learning 1 件として登録している（コミット 8ec2031e4）。影響は、Definition を保存する workflow で capture の要否を判断する際に、一次参照と各 workflow の SKILL.md が相反する指示を与えること。Root Case #4490 の case-ready では learning 候補の保存可否の判断にこの矛盾が直面した。
- **期待する処分**: 修正対象の候補は、capture-boundaries.md のコマンド責務境界表の case-open 行と case-ready / case-revise 行を各 workflow の現行の手順に合わせて更新すること、または各 workflow の capture 手順を廃止して表に合わせること。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: `src/common/skills/agentdev-workflow-case-run/references/capture-boundaries.md` のコマンド責務境界表（26 行から）。Root Case #4490（RU-0353）の case-ready。
- **実証根拠**: baseline main a8bbeb71d816efb3de15b2b1c0e029187aef6783（2026-12-24、ローカルの main。引用した 5 ファイルの内容は origin/main の f69e5b0a8 と同一）。capture-boundaries.md 32 行「Definition 保存内部責務（case-ready / case-revise） | **原則非関与** | REQ 再構成 Intake（`.agentdev/backlog/intake/inbox/req-restructure/**`）のみ生成可能」、33 行「case-open | **非関与** | Intake/ Learning キャプチャを行わない」。`src/common/skills/agentdev-workflow-case-open/SKILL.md` 8 行（deviation capture までを所有）、28 行（deviation capture 保存の委譲）、42 行（STEP-6「deviation capture・完了報告」）、53 行（実観測した deviation の保存の委譲）。`src/common/skills/agentdev-workflow-case-ready/SKILL.md` 22 行（副作用「deviation capture 保存」）。`src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` 27 行（`capture_handoff`）。`src/common/skills/agentdev-workflow-case-revise/references/common-constraints.md` 11 行（capture 境界）。コミット 8ec2031e42afc6b7d3583b843e876207b8239fd2（case-open の capture 登録、intake 3 件・learning 1 件）。
