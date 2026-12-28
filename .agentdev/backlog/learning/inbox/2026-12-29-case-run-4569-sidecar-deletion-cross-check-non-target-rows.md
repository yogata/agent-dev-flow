---
id: 2026-12-29-case-run-4569-sidecar-deletion-cross-check-non-target-rows
created_at: 2026-12-29T01:45:00+09:00
source: case-run capture (Epic #4566〔RU-0361〕stage 3 の case-run #4569〔DEL-4569-1〕の Findings。sidecar 削除が対象外の現行行の唯一の verification 宣言を失うところを coverage で検出し、宣言移動で解消した運用から)
status: inbox
---

## 2026-12-29: sidecar の削除・再編時は「sidecar が covers する REQ 以外の行の宣言」を実測突合してから削除する。宣言者 0 件になる行は component 所属規律で決まる移動先へ同一変更で移動する

- **問題事象**: REQ 整理単位が対象 REQ 専用の traceability sidecar（`component: req-{N}-*`）を削除する際、同ファイルが他の現行要件行の covers 宣言を保持している場合がある。対象 REQ の削除だけを考えると、対象外の行の verification が失われ、traceability check の missing-verification として新規計上され、「削除済み REQ 起因の fail を報告しない」という完了条件に抵触する。
- **発生局面**: case-run（#4569 の実現面。DEL-4569-1）。
- **検知方法**: coverage CLI の artifact 起点照合（`coverage.ts --root <root> --artifact <sidecar 内の artifact パス>`）と traceability check の実装前後の missing-* 差分比較。削除対象 `traceability/req-123-wave3-phase3.yaml` が REQ-010-088/089/090・REQ-133-001/002/006 の verification（cli.ts エントリ）を保持していたことを特定した。
- **根本原因**: sidecar は component 単位で保持されるため、REQ 専用の sidecar にも他の現行行の宣言が残り得る。Issue の TASK（sidecar 削除）だけではこの副作用を検出できず、case-ready 時点の事前確認も coverage の件数比較で「唯一の宣言者になる行は 0 件」と偽陰性を出した（REQ-133-002・REQ-133-006 の verification は当該 sidecar が唯一の宣言者だった）。
- **自律対応内容**: 当該 6 行の verification 宣言を `traceability/repo-agentdev-integrity.yaml`（cli.ts の component 所属規律による移動先。既に本 Issue の変更対象）へ同一変更で移動し、PR 本文「### 宣言移動の記録」に記録した。親の case-close の独立検証（gate_check）が orphan 検査で宣言者 0 件になった (要件行, 役割) がないことを確認した。軽微な判断（正規手順の規律適用。新設・緩和した契約なし）として取り扱い、PR 本文と Issue の完了記録コメントに記録した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（宣言の役割と対象は不変。移動先のみ変更）。
- **横展開観点**: REQ 専用 sidecar を削除・再編する単位では、削除前に sidecar の宣言 (要件行, 役割) を列挙し、対象外の現行行について役割ごとの他の宣言者を `git grep` または coverage の artifact 起点照合で突合する。不足する場合は同一変更で移動する。件数比較による確認は偽陰性を出し得るため、役割別の宣言者突合を使う。
- **再発条件**: REQ 整理（RETIRE・移管・廃止）で component 単位の sidecar を削除する Case。
- **予防策候補**: case-run（または case-ready）の手順へ削除前の宣言者突合を加える（intake に登録した）。
- **想定反映先**: `agentdev-workflow-case-run` references、`agentdev-workflow-case-ready` references、`agentdev-traceability` references
- **関連**: PR #4573、Issue #4569、intake `2026-12-29-case-run-4569-sidecar-deletion-cross-check-non-target-rows-before-delete`、既存 intake `2026-12-28-case-ready-4566-sidecar-deletion-orphan-check-not-in-case-ready-or-case-run`
- **タグ**: `#case-run` `#traceability` `#retire`
