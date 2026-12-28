---
id: 2026-12-28-case-ready-4566-sidecar-deletion-orphan-check-not-in-case-ready-or-case-run
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。QG-2 の独立検証が、sidecar 削除時に存続する REQ 行の宣言が失われる懸念を候補として挙げ、親エージェントが coverage で有効宣言 0 件になる行がないことを確認した。対象外のため登録のみ)
status: unreviewed
---

# case-ready と case-run は sidecar ファイルの削除や宣言行の除去によって存続する REQ 行の宣言が失われることを機械確認する手順を持たない

- **課題**: 実現面で traceability sidecar ファイルを削除したり宣言行を除去する RA では、削除対象の REQ 行以外の REQ 行の宣言が同一 sidecar に含まれていると、存続する行の design・implementation・verification の対応が失われる可能性がある。`agentdev-workflow-case-ready`（実行契約の確定）と `agentdev-workflow-case-run`（実現面の実行）のいずれにも、削除予定の sidecar に宣言された存続行を列挙し、削除後に coverage で対応 0 件になる行がないことを確認する手順がない。本 Case では RA-003 が `traceability/req-117-corpus-consolidation.yaml` と `traceability/req-123-wave3-phase3.yaml` を削除し、RA-002 が `traceability/repo-agentdev-integrity.yaml` から宣言を除去する。
- **期待する処置**: case-run の実現面手順（または case-ready の実行契約確定時の事前確認）に、削除・編集対象の sidecar に宣言された REQ 行のうち存続する行を特定し、削除後の状態で `agentdev-traceability` の coverage（--req）により design・implementation・verification の有効宣言 0 件になる行がないことを確認する手順を持たせる。確認は RA の実行前に対象 sidecar の宣言集合と coverage の現在値から事前計算できる。
- **出典**: `src/common/skills/agentdev-workflow-case-run/SKILL.md`、`src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md`、`src/common/skills/agentdev-traceability/scripts/src/coverage.ts`、要件ドラフト `.agentdev/drafts/req-draft-req-structure-retire-merge-split.md`（RA-003 514 行。case-ready 完了時に削除）。
- **実証根拠**: Root Case #4566 の case-ready（2026-12-28）。QG-2 独立検証（読取専用サブエージェント）の capture 候補として挙げられた。削除対象 2 sidecar に宣言された存続行 9 件（`traceability/req-123-wave3-phase3.yaml` の verification: REQ-010-088・REQ-010-089・REQ-010-090・REQ-133-001・REQ-133-002・REQ-133-006、`traceability/req-117-corpus-consolidation.yaml` の implementation: REQ-129-006・REQ-130-004・REQ-132-001）について、main 7ea69f036 で `agentdev-traceability` の coverage（--req 1 行ずつ）を実行し、削除対象 sidecar が同じ役割の唯一の宣言者になる行は 0 件だった（case-ready の一時 script による確認。件数を工程記録コメントへ記録）。
