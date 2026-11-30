---
id: 2026-11-30-draft-designs-await-promotion-eval
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。launch-log.txt 21:39:47 (監督判断の Design 棚卸し)、Issue #4258 完了記録コメント 7280072136 (対象 REQ 行を covers する Design の棚卸し結果))
status: unreviewed
---

# 他の draft Design 4 件 (migrate、local-verification-gates、artifact-contracts、agentdev-workflow-migrate) は Wave-4 の対象行をカバーせず昇格評価の機会がなかった。各 Design を covers する REQ 行を実現する Case の case-close で評価される

- **課題**: docs/designs/ 配下に draft のまま残る Design 4 件がある (docs/designs/commands/migrate.md、docs/designs/integrity/local-verification-gates.md、docs/designs/responsibilities/artifact-contracts.md、docs/designs/skills/agentdev-workflow-migrate.md)。Wave-4 の監督判断による Design 棚卸しで、これらは Wave-4 の実現行を covers しないため昇格評価の機会がなかった。各 Design を covers する REQ 行を実現する Case の case-close で昇格評価されるべき棚卸し待ちの状態
- **期待する処分**: 各 draft Design を covers する REQ 行を実現する Case の case-close (STEP-3 Design 状態評価) での昇格評価。棚卸しの実施を workflow 側の運用として確実にする判断
- **出典**: launch-log.txt 21:39:47 (監督判断: draft Design は 1 件のみ covers、他 4 件は covers なし)、Issue #4258 完了記録コメント 7280072136
- **実証根拠**: ADF-COVERS(design) 宣言と Wave-4 実現行 (REQ-105、REQ-104、REQ-111、REQ-110、REQ-099/REQ-052 系) の照合で covers なしを確認。docs/designs/README.md の status 列は draft のまま。計測 baseline: 2026-11-30、main 79d769d53
- **関連**: learning: 2026-11-30-case-close-design-promotion-procedure.md (.agentdev/backlog/learning/inbox/、昇格手順)、intake: 2026-11-30-design-finalize-candidates-pr-4290.md (昇格済み Design「ADF 採用規約機構」に持ち帰られた候補)
