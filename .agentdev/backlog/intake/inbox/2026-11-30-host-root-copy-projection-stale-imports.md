---
id: 2026-11-30-host-root-copy-projection-stale-imports
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。case-close-4253/post-merge/REPORT.md §2、launch-log.txt 13:23:34、Issue #4253/#4254/#4268 検証証拠コメントの所見)
status: unreviewed
---

# host root の copy 投影の旧配置の相対 import 2 件 (ir-067.ts と generate_indexes/markers.ts) が PR #4286 の追随から漏れた

- **課題**: host root の copy 投影 (.opencode/skills/repo-agentdev-integrity) の rules/ir-067.ts と scripts/generate_indexes/markers.ts が ../../agentdev-artifact-validation/ を相対 import しており、host root では .opencode/skills/agentdev-* の junction がないため起動不能。PR #4286 のパス参照追随 (34 ファイル) から漏れた。self-sync で .opencode/skills/agentdev-* の junction を除く現行配置では pre-push hook が host root を cwd とすると失敗する (worktree から git -C push で回避)
- **期待する処分**: copy 投影の 2 ファイルの相対 import の解消 (src 側正本と同じ解決方法への統一または投影間依存の排除)
- **出典**: case-close-4253/post-merge/REPORT.md §2.1・§2.2、case-close-4254 と case-close-4268 の post-merge/REPORT.md、Issue #4253/#4254/#4268 検証証拠コメントの所見 (host root copy 投影起動不能)、launch-log.txt 13:23:34
- **実証根拠**: host root での copy 投影実行のエラー実測: Cannot find module '../../../agentdev-artifact-validation/scripts/lib/markdown-structure.ts' (markers.ts、freshness copy) と '../../agentdev-artifact-validation/...' (ir-067.ts、cli copy)。trusted-distribution-gate は依存を持たず copy 投影でも起動可能。計測 baseline: 2026-11-30、main 69fec0ff3 / 2af42245c / a6c06f4e3
- **関連**: 2026-11-30-prepush-hook-worktree-projection-dependency.md (Wave-2 由来の同系 intake)、2026-11-25-main-copy-projection-manifest-mismatch.md、learning: 2026-11-30-host-root-copy-projection-junctions-required.md (.agentdev/backlog/learning/inbox/)
