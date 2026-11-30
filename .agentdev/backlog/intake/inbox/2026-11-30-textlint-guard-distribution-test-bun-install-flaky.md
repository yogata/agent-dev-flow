---
id: 2026-11-30-textlint-guard-distribution-test-bun-install-flaky
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。Issue #4252 検証証拠コメント 7264471916 所見 (2)、.agentdev/tmp/case-close-4252/qg4/00-verification-report.md §1.2)
status: unreviewed
---

# textlint-guard-distribution.test.ts が bun install の一時ファイル競合で環境由来の fail を出す (flaky)

- **課題**: `textlint-guard-distribution.test.ts` が bun install の一時ファイル競合 (ENOENT・EBUSY) で環境由来の fail を出す。単独再実行で非再現だが、V4 の独立検証では 3 実行中 2 回 fail しており、申告より高頻度の観測である。障害形は bun キャッシュと一時 fixture 間のコピー競合 (ENOENT: failed copying files from cache to destination / Failed to open node_modules folder)、および afterAll の一時ディレクトリ削除競合 (EBUSY)。
- **期待する処分**: flaky の調査と受入判断 (V4 の親の判断を要する点 3「環境起因として受入するか、調査事項とするか」)
- **出典**: Issue #4252 検証証拠コメント 7264471916 所見 (2)、#4252 QG-4 (V4) §1.2、PR #4282 本文検証差分 (295 pass / 1 fail EBUSY)
- **実証根拠**: 計測 baseline: 2026-11-30、bun test ./scripts/self/release/ (V4: 294 pass / 1 fail、単独再実行 1 回目 7 pass / 1 fail 別試験、2 回目 8 pass / 0 fail。V8: 311 pass / 0 fail、単独再実行 6 pass で非再現)。fail 試験は実行ごとに異なる同系統試験
