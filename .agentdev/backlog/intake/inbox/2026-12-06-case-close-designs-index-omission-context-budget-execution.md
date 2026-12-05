---
id: 2026-12-06-case-close-designs-index-omission-context-budget-execution
created_at: 2026-12-06T00:49:30+09:00
source: case-close 観測 (Root Case #4377 の残課題。PR #4379 本文ではなく case-close の工程での観測)
status: unreviewed
---

# docs/designs/INDEX.md の横断 Design 一覧に context-budget-execution.md が掲載されていない

- **課題**: `docs/designs/workflows/context-budget-execution.md` (status: accepted) が存在するが、`docs/designs/INDEX.md` の「横断 Design 一覧（`designs/workflows/`）」に掲載されていない。`workflows/` 配下の最上位の 12 ファイルのうち 11 ファイルは掲載されている。本 Case の変更範囲外として修正対象外・報告のみとされた
- **期待する処分**: 横断 Design 一覧への掲載の follow-up
- **出典**: Root Case #4377 の case-close での観測 (Issue #4377 の対応記録コメント 7439974436 の残課題)。PR #4379 本文の「Findings/ Capture候補」に含まれていないため Capture では回収されず、case-close の補正で追加した
- **実証根拠**: main `e6ae90969` で確認した。`docs/designs` 配下の `.md` に `context-budget-execution` を含む行はない。`docs/designs/INDEX.md` の横断 Design 一覧は最上位の 11 ファイルと `references/execution-unit-construction.md` の 12 行で、最上位のファイルでは `context-budget-execution.md` だけを掲載していない
