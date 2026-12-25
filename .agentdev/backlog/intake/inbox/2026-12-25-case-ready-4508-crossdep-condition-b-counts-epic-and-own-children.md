---
id: 2026-12-25-case-ready-4508-crossdep-condition-b-counts-epic-and-own-children
created_at: 2026-12-25T14:40:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。STEP-6 の横断依存検査の実行結果から)
status: unreviewed
---

# 横断依存検査の条件 (b) が Epic とその配下子 Issue の同一対象行を別 Case の重複需要として報告する

- **課題**: case-ready の横断依存検査エンジン（`agentdev-workflow-case-open` の `inspect_cross_dependencies.ts`）で、Epic 化済み Root Case とその配下子 Issue が同じ要件行を対象とし、その行が sidecar に未登録の場合、条件 (b) の「2 以上の Case の重複需要」として Epic と子 Issue が並んで報告される。同一 Epic 内の同一パス重複は条件 (a) では `scan.wave_internal_delegated_paths` へ委譲して警告から外されるが、条件 (b) には相当する区別がない。新規要件行は case-ready の時点では sidecar に登録されていないのが通例で、Epic の対象要件行は配下子の行と重なるため、新規要件行を持つ Epic では毎回この報告が出る。親は 3 選択肢の提示を受けて「既存 Case への登録責務の割り当て」で解決することになるが、これは実行構成に組み込み済みの親子関係であり、独立した Case 間の重複需要ではない。
- **期待する処分**: 条件 (b) で同一 Epic 配下（Epic とその子、同一 Epic の子同士）の対象行の重複を、条件 (a) と同様に委譲扱いとして警告の対象から外すか、報告に「同一 Epic 内」との区別を付けるかを決める。対象はエンジン本体（`scripts/lib/cross_dependency_engine.ts`）と報告契約（`scripts/lib/cross_dependency_types.ts`）。判断は backlog-review に委ねる。
- **出典**: `src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts`、`src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts`、`src/common/skills/agentdev-workflow-case-open/scripts/README.md` の「検出条件」節、`src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` の STEP-6「横断依存検査（case-ready 固有の実行手順）」節。
- **実証根拠**: Root Case #4508 の case-ready（2026-12-25、main 49dc8432b）。population は #4508、#4510、#4511、#4512、#4513 の 5 件。`condition_a.count` は 0 で `wave_internal_delegated_paths` は 18 件。`condition_b` の `traceability-sidecars` は `case_count: 2`、`demand_cases` は #4508 と #4510（`unregistered_rows` はいずれも REQ-060-008）。`design-inline-declarations` は `case_count: 0`。同じ構成は Root Case #4467 の case-ready でも観測されており（`condition_b` の 2 領域で `case_count: 3`、population は Epic #4467 と子 #4469、#4470）、Epic 構成 2 件中 2 件で再現している。実行時の証跡は一時資材のため残存しない可能性がある。
