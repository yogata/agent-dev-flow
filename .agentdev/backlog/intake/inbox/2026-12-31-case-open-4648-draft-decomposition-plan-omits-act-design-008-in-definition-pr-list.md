---
id: 2026-12-31-case-open-4648-draft-decomposition-plan-omits-act-design-008-in-definition-pr-list
created_at: 2026-12-31T09:25:00+09:00
source: case-open capture (Root Case #4648〔RU-0372・RU-0375〕の case-open STEP-3 Definition Package 構成で実観測した deviation。artifact 種別と scale_reason から導けるため設計PR に含めて適用済み。処理は backlog-auto に委ねる。既存 intake `2026-12-30-case-open-4600-draft-prose-file-count-vs-artifact-actions-distinct-targets` と同 class の別 instance)
status: unreviewed
---

# 要件doc の case_open_hints.decomposition.plan（散文）が設計PR 側の ACT-DESIGN 列挙から ACT-DESIGN-008 を欠落させていた（scale_reason の「Design 10 件」には含まれる）

- **課題**: `case_open_hints.decomposition.plan` は「設計PR: ACT-REQ-001、ACT-DESIGN-001〜004、006、007、009〜011、RA-004」と列挙し、ACT-DESIGN-008（docs/designs/workflows/collaboration-loop.md の frontmatter id 行削除）を含まない。一方 `scale_reason` は「設計PR 側 12 件（docs/requirements/REQ-001.md、traceability/policy.yaml、Design 10 件〔IR-080 文書の新規を含む〕）」と数え、Design 10 件は ACT-DESIGN-001〜011 の 11 件から ACT-DESIGN-005（存在しない）を除いた 10 件であり ACT-DESIGN-008 を含む。実装PR 側は RA-001、002、003、005 のみで、ACT-DESIGN-008 の行き先が plan 文字列にはない。
- **実証根拠**: draft 683 行目（plan）と 682 行目（scale_reason）の突合。ACT-DESIGN-008 の target は `docs/designs/workflows/collaboration-loop.md`（docs/designs 配下の Design 変更）。設計PR #4649 の diff --stat は 12 files（ACT-DESIGN-008 を含む）で scale_reason の 12 件と一致。
- **影響**: 適用そのものには影響しない（ACT-DESIGN-008 は docs/designs 配下の Design 変更であり Definition Package に含める導出は一意）。影響は、plan 文字列をそのまま Root Case 本文へ転記した場合に ACT-DESIGN-008 の所属が不明になる点。本 Case では Root Case #4648 本文の主な変更対象へ「ACT-DESIGN-001〜004、006〜011」と 008 を含めて記載した。
- **期待する処置**: backlog-review で、(1) req-define の decomposition.plan の ACT 列挙を artifact_actions から機械的に導出する、(2) 何もしない（plan は参考情報であり、下流は artifact_actions の artifact 種別を正とする）、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4648 の case-open STEP-3（Definition Package 構成）。設計PR #4649。
