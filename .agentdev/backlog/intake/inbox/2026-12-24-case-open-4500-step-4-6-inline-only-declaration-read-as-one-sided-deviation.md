---
id: 2026-12-24-case-open-4500-step-4-6-inline-only-declaration-read-as-one-sided-deviation
created_at: 2026-12-24T19:35:00+09:00
source: case-open capture (Root Case #4500〔RU-0354〕の case-open。adversarial-review の stream B の批判 4 で検出)
status: unreviewed
---

# case-open の手順 1.5(5)・4.6 は inline のみの対応関係を適用の中断対象とし、inline 宣言を標準とする規定と両立しない

- **課題**: `src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md` の手順 1.5 の 5（86 行）と手順 4.6（112 行）は、inline ADF-COVERS 宣言と traceability sidecar の関係宣言を両方向で突合し、「inline のみ・sidecar のみに存在する関係（片側逸脱）」を検出した場合は適用を中断して報告すると定める。一方、同 skill の `references/definition-pr-and-idempotency.md`（82 行）は REQ 行変更を伴う設計PR の宣言形式を「design 役割タグ付きの ADF-COVERS 宣言を標準とする」と定め、同文書の手順 3（100 行）も Design の ADF-COVERS 宣言の追加を Definition Package の構成要素としている。新規 REQ 行への design 宣言を inline のみで追加する標準の経路では、sidecar に同じ関係は存在しないため、字義どおりには手順 1.5(5)・4.6 が常に中断条件に該当する。影響は、標準の宣言経路と前置確認の字義が両立せず、実行者（case-open と case-ready）に解釈の余地が残ることである。case-ready が字義どおりに適用すると Definition の適用が停止し得る。今回の case-open は「片側逸脱」を同一関係（artifact パス × role × 要件行 ID）の sidecar と inline の食違い（check の duplicate-inconsistencies と同じ単位）として読み、前例（設計PR #4491）と適用後の check の duplicate-inconsistencies 0 件によって処理した。この読み方は Definition Package 構成案（設計PR #4501 本文の adversarial-review の結果）に反映している。
- **期待する処分**: 修正対象の候補は、手順 1.5(5)・4.6 の「片側逸脱」の定義を、同一関係が両情報源間で食い違う状態（sidecar と inline の重複の不整合）へ明確化すること、または新規行への inline 宣言の追加を明示的に例外として記載すること。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4500（RU-0354）の case-open。設計PR #4501（branch `definition/issue-4500`、commit 7a7a5a732e8990494db79919f71f58dad28ceb8c）。
- **実証根拠**: baseline main b362238a70c28d8912852080fa8c6074a60d0b6a（2026-12-24）。`src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md` 86 行（手順 1.5 の 5「inline のみ・sidecar のみに存在する関係を差分として検出した場合は適用を中断して報告する」）、100 行（手順 3）、112 行（手順 4.6「inline のみ・sidecar のみに存在する関係（片側逸脱）を検出した場合は適用を中断して報告し」）。`src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md` 82 行（「宣言形式は design 役割タグ付きの ADF-COVERS 宣言を標準とする」）。設計PR #4491（RU-0353 の Case）は Design 4 文書の inline 宣言のみで新規 12 行を宣言した前例。設計PR #4501 は新規 6 行を inline 宣言 4 編集（関係 6 件）で追加し、traceability check（`check.ts --root <worktree> --req <対象 11 行>`、実行対象版 7a7a5a732e8990494db79919f71f58dad28ceb8c）の duplicate-inconsistencies は 0 件、missing-design は対象行で 0 件だった。
