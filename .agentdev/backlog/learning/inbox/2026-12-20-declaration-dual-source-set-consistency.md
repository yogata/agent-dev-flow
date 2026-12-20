---
id: 2026-12-20-declaration-dual-source-set-consistency
created_at: 2026-12-20T14:28:30+09:00
source: case-open #4480（RU-0352 設計PR #4481）の対応宣言追随で観測した fail-closed 停止と正規訂正
status: unreviewed
---

## 2026-12-20: 対応宣言の片側追加が duplicate-inconsistencies の fail-closed 停止を招く（両情報源 artifact への宣言追加は集合一致を同一変更で保つ）

- **問題事象**: case-open STEP-4 の対応宣言追随で、REQ-125-031 の design 宣言を `traceability/context-budget.yaml`（sidecar）のみへ追加したところ、`prepare_definition_pr.ts` の traceability check が `duplicate-inconsistencies` で exit 1（fail-closed）停止した。`docs/designs/workflows/context-budget-execution.md` は inline ADF-COVERS(design) 宣言も保持する両情報源の artifact であり、sidecar のみの追加が同一論理関係（artifact パス × role）の集合不一致を生んだ。baseline: commit 7f2fb9705 起点の draft 適用（definition branch commit c5acd6d0f → 1f84d1ddf）での観測
- **発生局面**: 実装（case-open STEP-4 機械工程の品質ゲート）
- **検知方法**: `prepare_definition_pr.ts` の traceability-check ゲート（exit 1。finding: 同一論理関係の宣言が複数情報源で矛盾、情報源: context-budget-execution.md と traceability/context-budget.yaml）
- **根本原因**: STEP-4 の「missing-design が残る場合は既存 sidecar の design セクションへの追加を標準の宣言先とする」を、対象 artifact が既に inline 宣言を持つかの事前確認なしに適用した。手順 4.6（inline と sidecar の集合一致前置確認）を宣言の設計時（script 入力 JSON 組立前）に実施していなかった
- **自律対応内容**: 手順 4.6 の正規訂正経路（いずれか一方への追加・撤去で集合一致）に従い、context-budget-execution.md の inline 宣言へ REQ-125-031 を追加する不足分のみを含む冪等再実行入力で再適用し、traceability ゲートを許容状態（missing-design 0 件、deferred 2 check のみ）へ回復。訂正は同一 Definition 変更の commit として設計PR に含めた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（対応宣言の追加自体は手順 3 の定義済み追随であり、合意済み内容の変更はない）
- **横展開観点**: 対応宣言の追随を行う全 workflow（case-open / case-ready / case-revise）で同様のリスクがある。inline と sidecar の両情報源で宣言を持つ artifact（既知例: `docs/designs/workflows/context-budget-execution.md`、`docs/designs/integrity/distribution-boundary.md` 等 docs/designs 配下の ADF-COVERS ヘッダ持ち Design）への宣言追加は、両情報源を同一 Definition 変更で更新する
- **再発条件**: 対応宣言を sidecar の design セクションへ追加する際、対象 artifact が既に inline ADF-COVERS 宣言を持つかを確認しない場合
- **予防策候補**: 宣言追加の設計時に coverage --req または corpus 走査で対象 artifact × role の既存宣言の情報源（inline / sidecar の両方）を事前確認し、両情報源を持つ artifact は両方へ同一変更で追加する。手順 4.6 の集合一致突合を script 入力 JSON の組立前に機械実行する
- **想定反映先**: `agentdev-workflow-case-open` / `agentdev-workflow-case-ready` / `agentdev-workflow-case-revise` の Definition 宣言追随手順（references）
- **関連**: `src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md`（手順 4.6）、PR #4481、Issue #4480、fail 証跡 `.agentdev/tmp/0352-case-open/evidence/traceability-check-worktree.json`
- **タグ**: `#traceability` `#対応宣言` `#case-open` `#fail-closed`

---
