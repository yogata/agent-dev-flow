---
id: 2026-12-20-case-close-4477-project-extensions-pattern-reference-duplicate
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# agentdev-project-extensions の SKILL.md と references に同じ Design pattern への参照が連続して残る引用の重複

- **課題**: U12-V6-1 の適用後、`agentdev-project-extensions/SKILL.md:145-146` と `references/command-integration-contracts.md:8-10` に同じ Design pattern（artifact-responsibilities Design の適用パターン1）への参照が連続して残る。内容に矛盾はなく、引用の重複のみ。
- **期待する処分**: 同一 Design pattern への参照の重複の整理を検討する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。agentdev-project-extensions/SKILL.md:145-146 と references/command-integration-contracts.md:8-10 に同じ Design pattern（artifact-responsibilities Design の適用パターン1）への参照が連続して残存。内容に矛盾はなく引用の重複のみ
