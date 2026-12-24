---
id: 2026-12-25-case-close-4504-header-annotation-wording-diverges-across-three-docs
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 記録コメントのヘッダの注釈語が 3 文書で揃っておらず参照語が実在する節題と一致しない

- **課題**: ヘッダの注釈が Design「機械検出可能なヘッダを含む」、record-comments-and-criteria.md「記録種別の見出し」、call-form-and-search-discipline.md「記録単位の見出し・識別署名」で揃っていない。comment-discipline.md の参照語「agentdev-workflow-templates の記録コメントの規律」は実在する節題と一致しない。
- **期待する処分**: ヘッダの注釈語の統一と参照語の節題一致の要否判断。Design 変更は正規経路での判断対象であり、本 item は差分の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。docs/designs/workflows/issue-lifecycle-records.md、record-comments-and-criteria.md、call-form-and-search-discipline.md、comment-discipline.md。
- **実証根拠**: 完了条件 1 の読み下しで 4 文書のヘッダ関連語を照合した際に表記の不一致を確認（PR #4507 本文の検証差分の記録）。
