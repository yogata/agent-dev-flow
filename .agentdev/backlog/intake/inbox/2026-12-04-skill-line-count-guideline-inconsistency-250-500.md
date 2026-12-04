---
id: 2026-12-04-skill-line-count-guideline-inconsistency-250-500
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (判断 d の記録が対象外として挙げた finding。PR #4363・Epic #4351 stage 4)
status: unreviewed
---

# SKILL.md 行数目安の数値が skill-authoring の Design (500 行) と配布スキル (250 行) で不統一である

- **課題**: 行数の目安の数値が不統一である。skill-authoring 系は 500 行基準の複雑度分類 (agentdev-skill-authoring/SKILL.md 43 行目「simple <200行 / moderate 200-400行 / detailed 400-500行」) と references 抽出規則、配布コマンド・skill の運用基準は 250 行 (agentdev-command-authoring)。判断 d は機械検査への言及のみを削除し、行数目安の数値と references/ への抽出規則は変えていないため、この不統一は残る
- **期待する処分**: 目安の数値の正 (1 つの値への統一か、対象別の複数値の明確化か) を docs・skill 文面の正規経路で確定し、統一する
- **出典**: PR #4363 の本文「担当分割の隙間の解消（Issue #4353 の完了条件1・判断 d）」の対象外記録 (https://github.com/yogata/agent-dev-flow/pull/4363)
- **実証根拠**: 判断 d の記録 issuecomment-7391813052 の対象外 2 項目。integration.md 対象外の発見 1 の周辺 (docs/designs/skills/agentdev-command-authoring.md:51 の 200 行・10 KiB 表記との不統一も含む)
- **関連**: Issue #4353、判断 d、Epic #4351
