---
id: 2026-12-20-case-close-4477-req-index-id-pattern-digit-mismatch
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# docs/requirements/INDEX.md の ID パターン（REQ-{NNN}・3 桁）と例示（REQ-{NNNN}・4 桁）の不一致

- **課題**: `docs/requirements/INDEX.md` の ID パターンは `REQ-{NNN}`（3 桁）で、同 file の例示 `REQ-{NNNN}`（4 桁）と一致しない。
- **期待する処分**: docs/requirements/INDEX.md の ID パターンと例示の不一致を整理する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。docs/requirements/INDEX.md の ID パターン `REQ-{NNN}`（3 桁）と同 file の例示 `REQ-{NNNN}`（4 桁）の不一致の観察
