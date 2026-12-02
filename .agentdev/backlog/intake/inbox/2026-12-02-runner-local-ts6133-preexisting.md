---
id: 2026-12-02-runner-local-ts6133-preexisting
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の intake 候補。root 25 最終報告)
status: unreviewed
---

# runner-local.ts に TS6133 (parseIssue 未使用) が事前存在している

- **課題**: `src/common/tools/agentdev-gh/local/runner-local.ts:486` に TS6133 (`parseIssue` 未使用) がある。origin/main の事前存在で、本 Case の変更範囲外
- **期待する処分**: 未使用の宣言を削除する正規経路での修正
- **出典**: Issue #4302 / PR #4332 Findings
- **実証根拠**: 型検査で TS6133 が報告されることの観測 (2026-12-02、PR #4332 の検証時)
- **関連**: Issue #4302、PR #4332
