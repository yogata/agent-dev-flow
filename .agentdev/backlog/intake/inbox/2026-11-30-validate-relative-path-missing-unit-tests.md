---
id: 2026-11-30-validate-relative-path-missing-unit-tests
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。qg4-4254/00-verification-report.md 所見 2、Issue #4254 検証証拠コメント 7269532468 の所見 (1))
status: unreviewed
---

# acquisition.ts の validateRelativePath の .. とバックスラッシュの拒否に専用の単体試験がない

- **課題**: src/common/tools/agentdev-third-party/acquisition.ts の validateRelativePath (189-196 行) は . .. 空・コロン (ドライブ文字)・バックスラッシュを拒否するが、.. とバックスラッシュの拒否に専用の単体試験がない。ドライブ文字 (C:evil.md → staging-failed) と symlink entry 排除の試験 (acquisition.test.ts 278-344 行) が同一関数経路を立証しており機能欠落ではないが、試験網羅の余地がある
- **期待する処分**: .. とバックスラッシュを直接入力とする単体試験の追加 (既存 acquisition.test.ts のパス脱出フィクスチャへの追加)
- **出典**: qg4-4254/00-verification-report.md 所見 2 (PR #4287 の独立検証の所見)、Issue #4254 検証証拠コメント 7269532468 の所見 (1)
- **実証根拠**: validateRelativePath の実装 (189-196 行) と既存試験の入力集合の突合。反例探索で ..・バックスラッシュの直接試験が不在と確認。計測 baseline: 2026-11-30、HEAD 276918922 (PR #4287 head)
- **関連**: 2026-11-30-design-finalize-candidates-pr-4287.md (取得のパス脱出規則の機構)
