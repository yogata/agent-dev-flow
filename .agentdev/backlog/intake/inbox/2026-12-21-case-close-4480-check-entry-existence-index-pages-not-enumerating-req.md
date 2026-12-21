---
id: 2026-12-21-case-close-4480-check-entry-existence-index-pages-not-enumerating-req
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 5 と case-ready 再入の工程記録コメント 7904601246 の 12 行目)
status: unreviewed
---

# 公開検証契約の索引エントリ存在（check-entry-existence）が REQ-133 で ok にならない（docs/requirements/INDEX.md と docs/INDEX.md は REQ を列挙しない案内ページ）

- **課題**: case-revise が変更範囲の検査に使う公開検証契約の索引エントリ存在（check-entry-existence）は、docs/requirements/INDEX.md と docs/INDEX.md が REQ を列挙しない案内ページであるため REQ-133 で ok にならない（found 0）。save-procedure.md のインデックス更新手順（CREATE 時は docs/requirements/INDEX.md に新規行を追加する）と現行の索引の実態が一致していない
- **期待する処分**: 索引の実態（REQ を列挙しない）に合わせて check-entry-existence と save-procedure.md のインデックス更新手順のどちらを修正するかの方針判断。あわせて、check-entry-existence が ok にならないことを case-revise の検証記録でどう扱うかの規定
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 5 と case-ready 再入の工程記録コメント 7904601246 の 12 行目。既存の状態で、この Case の変更に起因しない観測）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の検証結果（索引エントリ存在は REQ-133 について ok ではない〔found 0〕。REQ-132・REQ-133 の記載が基準の main からない）と、コメント 7904601246 の 12 行目（同じ観測）
