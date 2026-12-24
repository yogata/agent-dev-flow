---
id: 2026-12-25-case-close-4502-epic-completion-condition-dropped-exclusions
created_at: 2026-12-25T08:30:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# Epic #4500 本文の完了条件が対象外の列挙と受け入れ義務対応表で合意事項を落としている

- **課題**: Epic #4500 本文の完了条件 3 が対象外の列挙で 8 項目中 2 項（ADF 独自の汎用資材管理基盤等の新設、DEC-039 の直列化単位と DEL 形式のヘッダによる冪等性の変更）を落としている。完了条件 2 の「policy による除外は 0 行」は実装前の実態（REQ-007-015 の verification が traceability/policy.yaml で optional）とずれていた（本項の後半は PR #4505 で解消済み）。受け入れ義務の対応表の 4 行目の括弧書きが 2 つの合意事項を落としている。Epic 本文は case-close の単一書き手のため case-run では修正していない。
- **期待する処分**: Epic #4500 本文の完了条件 3 の対象外列挙と受け入れ義務の対応表の補完。修正の要否と範囲は intake pipeline の判断対象であり、本 item は差分の列挙のみを行う。policy 0 行のずれは実装済みのため対応不要の可能性がある。
- **出典**: PR #4505 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。Epic #4500 本文の完了条件 2・3 と受け入れ義務の対応表。
- **実証根拠**: PR #4505（HEAD 76de2c0d8、merge commit c16ab437c）実行時の Epic #4500 本文（case-ready で確定、sha256 8070f3b9 時点）。Epic 本文は Issue #4502 の case-close で #4502 行のみ completed へ更新済み（完了条件と対象外列挙は未変更）。
