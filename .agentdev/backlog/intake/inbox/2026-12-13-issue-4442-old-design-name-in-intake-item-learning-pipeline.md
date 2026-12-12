---
id: 2026-12-13-issue-4442-old-design-name-in-intake-item-learning-pipeline
created_at: 2026-12-13T03:40:00+09:00
source: case-close capture (PR #4444 本文 Findings/Capture候補/intake。Issue #4442、Epic #4440 Wave 1)
status: unreviewed
---

# 既存の intake item が改名前の Design パス agentdev-learning-pipeline.md を参照している

- **課題**: `.agentdev/backlog/intake/inbox/2026-12-01-learning-pipeline-design-disposition-count-mismatch.md` が `docs/designs/skills/agentdev-learning-pipeline.md` を参照している。この Design は PR #4444 で `docs/designs/commands/learning-promote/references/learning-pipeline.md` へ改名・移動された。Issue #4442 の実行単位は `.agentdev/backlog` を旧名参照の検出・変更対象に含めず、当該 item を編集していない
- **期待する処分**: 当該 item を review するときは旧パスを上記の後継パスへ読み替えて評価する。元 item の本文は修正しない (intake-promote の元 item 不変の制約)
- **出典**: PR #4444 本文「Findings / Capture候補 / intake」。Issue #4442 (Epic #4440 Wave 1)
- **実証根拠**: 当該 item の課題欄に旧パスの記述を確認。後継パスは PR #4444 HEAD `23ae67b62` の `docs/designs/INDEX.md` の learning-promote 行で確認
