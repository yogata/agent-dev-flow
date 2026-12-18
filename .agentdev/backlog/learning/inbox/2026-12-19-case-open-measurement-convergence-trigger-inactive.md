---
id: 2026-12-19-case-open-measurement-convergence-trigger-inactive
created_at: 2026-12-19T01:25:00+09:00
source: case-open (Root Case #4474 設計PR #4475 の prepare_definition_pr 実行・STEP-4)
status: unreviewed
---

## 2026-12-19: req-updated-freshness 廃止後の measurement-convergence step の trigger 不活性化

- **問題事象**: prepare_definition_pr.ts の measurement-convergence step（frontmatter updated の commit author date 追随の機械化 contingency）は check_integrity 報告の req-updated-freshness NG 行を trigger とするが、IR-072（req-updated-freshness）は DEC-065 決定 2（2026-12-15）で廃止済みであり、現行の検証エンジンは当該 NG 行を出力しないため trigger が発生しない
- **発生局面**: 実装（case-open STEP-4 の機械工程。Case #4474 設計PR #4475 の実行で観測）
- **検知方法**: 報告 JSON の step 一覧に measurement-convergence step が生成されないことの確認と、DEC-065 決定 2 と検証エンジンのルール構成（pre-push Step 1 の実行ルール 20 件に req-updated-freshness を含まない）との突合
- **根本原因**: 検証エンジンのルール廃止（DEC-065）に対し、機械工程 script の trigger 契約と references の計測日収束節が追随していない（契約と実装の間の現行差分）
- **自律対応内容**: frontmatter updated の再実測は手順 1.5-3（可変メタデータ再実測）と case-ready の merge 直前再実測（既存契約）で担保される構成であることを確認し、Definition 編集に updated 追随の編集を追加しない判断を記録した（trigger の不存在を収束の欠落と誤認しない）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（現行の既存契約で収束は担保される。script・references の現行化候補の記録のみ）
- **横展開観点**: case-ready / case-revise 等の同じ trigger 契約を持つ工程も同様に trigger 不活性の影響を確認すべき。検証エンジンのルール統廃合時には、その報告行を trigger とする機械工程 script の追随確認を行う
- **再発条件**: 検証エンジンのルールが廃止されたあと、その報告行を trigger とする機械工程 script が残る場合
- **予防策候補**: 機械工程 script の trigger 契約と検証エンジンのルール一覧の対照を case-open の scripts/README または reference に明記し、ルール統廃合時に追随確認する
- **想定反映先**: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts（runMeasurementDateConvergence の trigger 契約）と references/definition-pr-and-idempotency.md「計測日収束」節、case-ready / case-revise の同系統工程
- **関連**: docs/decisions/DEC-065.md（決定 2）、Root Case #4474、設計PR #4475、agentdev-workflow-case-open/references/definition-pr-and-idempotency.md
- **タグ**: `#case-open` `#計測日収束` `#契約現行差分`

---
