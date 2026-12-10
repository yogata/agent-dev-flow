---
id: 2026-12-11-sidecar-artifact-role-single-source-aggregation-rule
created_at: 2026-12-11T00:41:00+09:00
source: case-close capture (PR #4418 の Findings/intake。Epic #4411 Wave-1 Issue #4413)
status: unreviewed
---

# traceability sidecar の artifact × role 対応宣言を複数 component sidecar に分断して書くと duplicate-inconsistencies が fail する。単一情報源への集約規約の明文化候補

- **課題**: traceability sidecar の artifact × role 対応宣言を複数 component sidecar に分断して書くと、check の duplicate-inconsistencies が fail する。同一 artifact × role を単一情報源へ集約する規約の明文化候補。本実行（PR #4418）では REQ-125-013/016 を quality-gates.yaml 側へ集約して解消した
- **期待する処分**: 「同一 artifact × role の対応宣言は単一情報源へ集約する」規約の明文化先（traceability checker の remediation 文言・関連規約文書）への判断
- **出典**: PR #4418 本文「## Findings / Capture候補」の intake 1 件目（Issue #4413 / Epic #4411 Wave-1 の case-close STEP-6 capture recovery による回収）
- **関連 learning**: `.agentdev/backlog/learning/inbox/2026-12-09-sidecar-covers-duplicate-across-sidecars-detected-as-duplicate-inconsistencies.md`（同型の先行観測。PR #4409 / Issue #4400。本候補は 2 例目の再現であり、規約明文化の要否判断材料）
