---
id: 2026-12-20-case-close-4477-case-auto-preparation-isolated-preexisting-fail
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# scripts/self/release/case-auto-preparation-isolated.ts:90 が main base でも fail する既存 fail

- **課題**: `scripts/self/release/case-auto-preparation-isolated.ts:90` が main base でも fail する（上記）。由来の調査と修正は別 Case。
- **期待する処分**: case-auto-preparation-isolated.ts:90 の fail の由来の調査と修正を別 Case で実施する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。scripts/self/release/case-auto-preparation-isolated.ts:90 が main base でも fail する観察
