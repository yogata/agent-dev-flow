---
id: 2026-12-29-case-run-4569-sidecar-deletion-cross-check-non-target-rows-before-delete
created_at: 2026-12-29T01:45:00+09:00
source: case-run capture (Epic #4566〔RU-0361〕stage 3 の case-run #4569〔DEL-4569-1〕の Findings。削除対象 sidecar が対象 REQ 以外の現行要件行の唯一の verification 宣言者だったことを coverage で検出し、同一変更で宣言を移動して解消した。親の case-close が登録のみ)
status: unreviewed
---

# case-run は REQ 専用 sidecar を削除する際、対象 REQ 以外の現行要件行の covers 宣言を artifact 起点で突合してから削除する手順を持たない

- **課題**: component 単位で保持される traceability sidecar（`component: req-{N}-*`）は、対象 REQ 行専用とは限らず、他の現行要件行の covers 宣言を保持している場合がある。REQ 整理単位が sidecar を削除すると、対象外の現行行の design・implementation・verification が失われ、traceability check の missing-* として新規計上される。case-run の実現面手順には、削除前に当該 sidecar の宣言集合を列挙し、対象外の行について削除後も同じ役割の宣言が残ることを確認する手順がない。
- **実証根拠**: Epic #4566 の子 Issue #4569（2026-12-29）。削除対象 `traceability/req-123-wave3-phase3.yaml` は REQ-123-003/005/006 のほか、`src/common/skills/repo-agentdev-integrity/scripts/cli.ts` による verification を REQ-010-088・REQ-010-089・REQ-010-090・REQ-133-001・REQ-133-002・REQ-133-006 に宣言していた。うち REQ-133-002 と REQ-133-006 は同じ役割（verification）の宣言者が当該 sidecar のみであった（他の sidecar の宣言は implementation のみ。`git grep -n -E "REQ-133-00[26]" b97da18cc -- traceability/` で確認）。実行担当が coverage CLI による artifact 起点の突合で検出し、当該 6 行の verification 宣言を `traceability/repo-agentdev-integrity.yaml`（cli.ts の component 所属規律による移動先）へ同一変更で移動した。独立検証（gate_check）の orphan 検査で、宣言者 0 件になった (要件行, 役割) なし、6 行とも coverage の verification が 1 件以上（REQ-010-088/089/090・REQ-133-001 は 2 件、REQ-133-002/006 は 1 件）を確認した。
- **既存の intake との関係**: `2026-12-28-case-ready-4566-sidecar-deletion-orphan-check-not-in-case-ready-or-case-run` の具体例にあたる。case-ready 時点の確認（main 7ea69f036、coverage で「同じ役割の唯一の宣言者になる行は 0 件」）は REQ-133-002・REQ-133-006 の verification について偽陰性であった。確認手法は coverage の件数比較ではなく、削除対象 sidecar の宣言 (要件行, 役割) ごとに他の宣言者を artifact 起点（`coverage.ts --artifact <path>` または `git grep` による役割別の宣言者列挙）で突合する必要がある。
- **期待する処置**: case-run（または case-ready の実行契約確定時の事前確認）に、削除・編集対象 sidecar の宣言集合の列挙、対象外の現行行の特定、役割ごとの他の宣言者の有無の確認、不足する場合は component 所属規律に従う移動先へ同一変更で移動する手順を持たせる。併せて case-ready の確認手法を役割別の宣言者突合へ改める。
- **出典**: PR #4573 本文「### 宣言移動の記録」「## Findings/ Capture候補」、Issue #4569 の完了記録コメント（https://github.com/yogata/agent-dev-flow/issues/4569#issuecomment-8156820754）、`src/common/skills/agentdev-traceability/scripts/src/coverage.ts`、`src/common/skills/agentdev-traceability/references/sidecar-and-policy.md`。
