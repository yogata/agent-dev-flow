---
id: 2026-12-15-case-close-4461-supervisor-bridge-ocenv-tests-13-preexisting-failures
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文の検証差分「bun test ./scripts/ 全体」の 13 fail。case-close で base との対比を実施)
status: unreviewed
---

# scripts/self/supervisor-bridge/ocenv.test.ts の 13 試験が事前既存の失敗として残っている（環境由来）

- **課題**: `scripts/self/supervisor-bridge/ocenv.test.ts` の 13 試験が失敗する。PR #4463 は同配下を変更していない。base（827c624c5）の main root 実行で同一の失敗名集合 13 件が再現された（事前既存・環境由来）。`scripts/self/release/` 配下（115 pass / 5 files）と `scripts/self/case-gate-shared-lib-b1-1/` 配下（50 pass / 1 file）は全件 pass
- **期待する処分**: 失敗の原因調査（環境由来の要因の特定）と修正、または当該試験を環境条件付きとする整理。既存 inbox 記録 `2026-12-01-load-dependent-flaky-list-additions-w6.md` との関係確認
- **出典**: PR #4463 本文の検証差分（PR head の worktree で `bun test ./scripts/` 全体: 208 pass / 13 fail）。Root Case #4461 の case-close
- **実証根拠**: case-close の対比実行で、PR head 9ec4bc81f の worktree と base 827c624c5 の main root で同一の 13 失敗名集合を確認（対比記録は case-close の tmp 掃除で削除）。当該配下は PR 変更面に含まれない（base...HEAD の diff が空）ため、case-close の検証範囲からは除外して記録した
