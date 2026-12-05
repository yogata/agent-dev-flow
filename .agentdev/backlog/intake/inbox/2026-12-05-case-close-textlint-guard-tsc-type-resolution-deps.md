---
id: 2026-12-05-case-close-textlint-guard-tsc-type-resolution-deps
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-13 由来)
status: unreviewed
---

# textlint-guard の `bun x tsc --noEmit` が main 基線でも @textlint/* の型解決に失敗する依存整備の整合確認

- **課題**: src/opencode/plugins/agentdev-textlint-guard の `bun x tsc --noEmit` が main 基線でも `@textlint/*` の型解決に失敗する (3 エラー)。dependencies 実体は vendor bundle に焼き込まれており node_modules には無い。bun install をしても @textlint/* は bun.lock から復元できるはずで、依存整備と tsc 通過の整合が未確認 (本 Case の範囲外のため未着手)
- **期待する処分**: 依存整備と tsc 通過の整合の別途確認
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-13)。Root Case #4377
- **実証根拠**: main 基線での `bun x tsc --noEmit` 3 エラー (@textlint/* の型解決失敗。PR 本文記載)
- **関連**: learning `2026-11-23-textlint-vendor-worktree-unpropagation.md` は同 plugin の vendor 領域の別論点 (worktree 未伝播)
