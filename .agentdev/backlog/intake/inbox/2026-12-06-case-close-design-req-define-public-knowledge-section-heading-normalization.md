---
id: 2026-12-06-case-close-design-req-define-public-knowledge-section-heading-normalization
created_at: 2026-12-06T00:21:46+09:00
source: case-close capture (Root Case #4377 の case-close STEP-3-2 の Design 状態評価で適用しなかった Design 保存提案。PR #4379 本文「Design確定候補」の候補 4、DEL-4377-4 由来)
status: unreviewed
---

# req-define の公開知識節の見出し「要件分析の公開知識節（公開知識節）」の二重表記の正規化

- **課題**: agentdev-workflow-req-define の SKILL.md の公開知識節の見出しが「要件分析の公開知識節（公開知識節）」という二重表記 (節名へ型ラベルを後置) である。統合先 8 スキルの公開知識節名の表記形式は、コロン前置、括弧後置、二重表記が混在している
- **期待する処分**: 二重表記の正規化 (型ラベルの削除など) の要否を判断する。実施する場合は節名参照の可否 (関連の intake) の方針確定後に一括で行う。外部参照 (agentdev-quality-gates の QG-1 の 2 箇所) とスキル内部の参照 (20 箇所以上) は「要件分析の公開知識節」の部分で文字列一致によって参照しており、節名の変更は連鎖更新を伴う
- **出典**: PR #4379 本文「Design確定候補」の候補 4 (DEL-4377-4)。Root Case #4377 の case-close STEP-3-2 の Design 状態評価で Design 保存提案 (適用せず) としたもの
- **実証根拠**: `src/common/skills/agentdev-workflow-req-define/SKILL.md` の公開知識節の見出し。`src/common/skills/agentdev-quality-gates/references/qg-1-definition-integrity.md` の 2 箇所の節名参照
- **関連**: intake `2026-12-06-case-close-design-public-knowledge-section-name-reference-rule.md` (公開知識節の節名参照の可否)
