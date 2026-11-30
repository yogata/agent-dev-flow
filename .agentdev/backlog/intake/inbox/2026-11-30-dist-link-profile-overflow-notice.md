---
id: 2026-11-30-dist-link-profile-overflow-notice
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。Issue #4252/#4257 検証証拠コメント 7264471916・7264801401 所見、.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md E 節)
status: unreviewed
---

# 配布依存境界 checker の link profile で host 局所 .agents/agentdev/common/ 配下が検出上限に達し overflow 通知が出る

- **課題**: 配布依存境界 checker の link profile で、host 局所 `.agents/agentdev/common/` 配下が検出上限 (1024) に達し、overflow 通知 (`[overflow: projection detections bound exceeded]`) が出る。#4270 の自己ホスト設定に由来する既出状態で、`.opencode/` 配下と `.agents/skills` 配下の違反実ファイルは 0 件。検出上限到達により host 局所領域の全容が findings に現れなくなる。
- **期待する処分**: host 局所 `.agents/` 導入形態の整備方針と、検出上限・overflow 通知の扱いの契約化の判断
- **出典**: Issue #4252/#4257 検証証拠コメント所見、V8 (.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md E 節)、PR #4282 本文検証差分
- **実証根拠**: link profile 検出 1025 件 (既知所見 1024 + overflow 通知 1)。内訳 concrete-id 545 / concrete-path 48 / fixed-url 30 / producer-metadata 51 / unclassified-entry 348 / evasion-attempt 2〜3 (計測 baseline: 2026-11-30、worktree HEAD 8f2824b0e の checker を host root に `--profile link` 実行)。V4 でも同一内訳を再確認
- **関連**: 2026-11-29-host-agents-distribution-copy-concrete-ids.md (同由来の既存 intake)
