---
id: 2026-12-04-traceability-check-missing-46-82-baseline-debt
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4363 の Findings/intake。Epic #4351 stage 4)
status: unreviewed
---

# traceability check の全量実行が missing-implementation 46 件・missing-verification 82 件を報告する既存債務が残存する

- **課題**: traceability check の全量実行が missing-implementation 48 件・missing-verification 84 件を報告する現行状態 (base 4be55a293 と完全同値・REQ-110 系を含む多数の行) は恒久的な対応欠落として残存している。Epic #4351 の完了条件には traceability check 全量合格は含まれないが、inventory・policy.yaml の行ごと再評価での整理余地がある可能性がある。全 PR merge 後の統合状態では 46/82 に減少 (base 48/84 → 46/82・−2/−2・減少方向)
- **期待する処分**: inventory・policy.yaml の行ごと再評価で、missing 宣言の正否 (実装・検証の実欠落か、宣言の陳腐化か) を整理し、解消または検証対応任意への移行を正規経路で進める
- **出典**: PR #4363 の本文「Findings / Capture候補 / intake」第 1 項 (https://github.com/yogata/agent-dev-flow/pull/4363)
- **実証根拠**: 統合検証 integration.md C1・集計 (exit 2・pass 10 / fail 2・missing-implementation 46・missing-verification 82・invalid-artifact-paths 0・Epic 要件行 9 ID 0 件)。merge 後 origin/main tree = 59da55c554c67e1c976faa4ac232685949a26cbc で実施
- **関連**: Epic #4351、REQ-110-033 (本 Epic で処置済み・REQ-110 系の残存行は別件)
