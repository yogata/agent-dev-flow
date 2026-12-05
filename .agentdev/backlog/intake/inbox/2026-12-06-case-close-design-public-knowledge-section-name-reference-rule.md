---
id: 2026-12-06-case-close-design-public-knowledge-section-name-reference-rule
created_at: 2026-12-06T00:21:46+09:00
source: case-close capture (Root Case #4377 の case-close STEP-3-2 の Design 状態評価で適用しなかった Design 保存提案。PR #4379 本文「Design確定候補」の候補 1、DEL-4377-2・12 由来)
status: unreviewed
---

# 公開知識節の節名が名レベル参照の識別子に含まれるかの workflow-skill-model Design での明確化

- **課題**: Workflow Skill の公開知識節の節名 (公開知識節自体の見出し名) が「名レベル参照」の範囲に含まれるかが、workflow-skill-model Design で読みが分かれる。同 Design は、参照元が依存してはならない節の内部構造に「見出し」を列挙する一方で、節名を名レベル参照の識別子として使用する公開契約面と述べる。現行運用では節名参照が広く実施されており、Design の記述と実態の解釈を揃える必要がある
- **期待する処分**: 節名を名レベル参照の識別子として認めるかどうかを判断し、認める場合は workflow-skill-model Design の該当節へ、名レベル参照に含まれるのは公開知識節自体の節名で、references 配下の内部見出しと Step 名は含まない旨を追記する。節名照合の checker の新規導入は設計判断を伴う。新規 Decision は作成しない (DEC-081 の範囲で解決する)
- **出典**: PR #4379 本文「Design確定候補」の候補 1 (DEL-4377-2・12)。Root Case #4377 の case-close STEP-3-2 の Design 状態評価で Design 保存提案 (適用せず) としたもの
- **実証根拠**: workflow-skill-model Design の該当記述 (参照元は節の内部構造の「見出し」へ依存しないこと、節名は名レベル参照の識別子として使用する公開契約面であることの並存)。節名参照の実態 (「case-run オーケストレーション知識」への 7 箇所、Capability Skill agentdev-quality-gates から agentdev-workflow-req-define の公開知識節「要件分析の公開知識節」への 2 箇所)
- **関連**: intake `2026-12-06-case-close-design-req-define-public-knowledge-section-heading-normalization.md` (節名の二重表記の正規化。本件の方針確定後に一括で扱う)。intake `2026-12-03-ir008-section-pinned-ref-residual-in-adapter-template.md` (節名の参照表記の既存の指摘)
