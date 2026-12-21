---
id: 2026-12-21-case-close-4480-req-update-declaration-area-undefined
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 2〔req-define から申し送られた契約上の空白〕)
status: unreviewed
---

# REQ の UPDATE の定義に frontmatter 直後の宣言領域が含まれていない

- **課題**: agentdev-req-file-manager の UPDATE 条件（既存要件行、frontmatter フィールド、目的・適用範囲）と save-procedure.md の UPDATE（目的、要件、適用範囲）は、frontmatter 終了行の直後に置く ADF-COVERS(implementation) 宣言の領域を挙げていない。宣言行の追加・修正を UPDATE として扱う根拠がなく、検査と手順の対象にもなりにくい
- **期待する処分**: 宣言領域を UPDATE の対象領域として req-file-manager の契約と save-procedure.md に明記するか、対象外として明示するかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 2〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 2。同 PR は target_area に対象領域を明示し、3 段階の機械置換をこの領域へ適用して、REQ-133.md の frontmatter 終了行の次へ REQ-116 型の ADF-COVERS(implementation) の宣言行 1 行（REQ-133-003、REQ-133-007、REQ-133-008）を置いた（8 行目）
