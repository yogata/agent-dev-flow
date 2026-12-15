---
id: 2026-12-15-case-close-4461-undeclared-decision-machine-detection-lost
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「Findings/ Capture候補 / intake」。発見元: stage 1 の REQ-059-003 取り消し・record-in-findings)
status: unreviewed
---

# 索引類自動生成機構の除去により、関連REQ宣言を持たない Decision を機械検出する能力が失われた

- **課題**: 索引類自動生成機構（generate_indexes と規則 IR-004 / IR-061）の除去により、「関連REQ宣言を持たない Decision を機械検出する」能力が失われた。REQ-129 は新規恒久統制の追加を対象外とし、当該能力は record-in-findings としてフォローアップ候補に記録する旨を定める（要件行 REQ-059-003 の取り消し、REQ-129-007 の on_failure 記載）
- **期待する処分**: 未宣言 Decision の機械検出を残存する規則（IR-067 / IR-071 等）の枠組みで復元するか、手動運用で代替するかの別課題化の判断。復元の要否は DEC-067 の再評価条件（欠番表 061-037 行の記録）に従う
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461（Definition PR #4462、merge commit 785cd961c）
- **実証根拠**: PR #4463 の削除資産 40 パスのうち、generate_indexes.ts と分割モジュール 11 件、check_autogen_freshness.ts とその試験、規則 ir-004.ts・ir-061.ts（commit e1e7c3582）。削除後の規則登録数は 20（rules/index.ts）。欠番記録は `src/common/skills/agentdev-req-file-manager/references/numbering-and-validation.md` 65〜71 行
