---
id: 2026-12-03-design-docs-20kb-plus-out-of-split-scope-9
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」対象外 20KB 超文書)
status: unreviewed
---

# REQ-125-011 指定 8 文書以外にも 20KB 超の design 文書が残っており、将来の分割候補として未処理である

- **課題**: `docs/designs/` 配下には REQ-125-011 の指定 8 文書以外に 20KB 超の design 文書が複数残っている（本 Issue の対象は REQ-125-011 指定の 8 文書のため対象外として記録）。PR HEAD 実測では docs/designs 配下の 20KiB 超は自動生成 INDEX.md を含め複数件（case-auto.md、case-close.md、case-ready.md、case-run.md、req-define.md、multi-host-canonical-model.md、distribution-boundary.md、rule-ownership.md 等）。分割候補の棚卸しと優先順位付けが未処理
- **期待する処分**: 追加分割候補の棚卸しと、REQ-125-011 の後続要求（または別要求）としての切り出し評価。自動生成 INDEX.md は分割対象から除外する判断を含む
- **出典**: PR #4342 本文「Findings/ Capture候補」対象外 20KB 超文書、Issue #4273 完了記録コメント 7354599025（Design 棚卸し 190 accepted・昇格 draft 0 件の実測と同時）
- **実証根拠**: PR HEAD 90f204b0 で `find docs/designs -name "*.md" -size +20480c` 実測 16 件（自動生成 INDEX.md 含む。対象 8 文書は全て 20KiB 未満へ分割済み）。計測 baseline: 2026-12-03、merge 8f7ef6ec8
- **関連**: intake: 2026-12-03-old-readme-path-mentions-in-definition-docs.md（同 PR の周辺所見）、intake: 2026-11-30-draft-designs-await-promotion-eval.md（Design 棚卸し運用）
