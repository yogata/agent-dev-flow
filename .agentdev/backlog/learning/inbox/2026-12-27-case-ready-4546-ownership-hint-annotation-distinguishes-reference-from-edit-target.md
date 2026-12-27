---
id: 2026-12-27-case-ready-4546-ownership-hint-annotation-distinguishes-reference-from-edit-target
created_at: 2026-12-27T22:45:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-5 の RA ownership_hints の解釈)
status: inbox
---

## 2026-12-27: realization_actions の ownership_hints の「（知識）」「（既存規定）」の注記は参照先を示し、編集対象とは扱わない

- **問題事象**: RA-004 の ownership_hints に `docs/knowledge/bun-test-output-accounting-pitfalls.md（+1 計上の知識）` と case-run の `references/self-healing-and-errors.md（語形クラスの既存規定）` が並び、すべてを編集対象と読むと子 Issue が docs/ を編集することになり兄弟単位 (#4551) とのファイル重複も生じる。
- **発生局面**: case-ready STEP-5 で RA から子 Issue の主な変更対象を導出するとき。
- **検知方法**: AG-004 の本文 (編集先は「正規所有先の reference と case-close の reference」) と RA の responsibility (qg-4-final-acceptance.md と case-close の references への記載) との突合。hint の注記語 (知識 / 既存規定) が役割を示していることを確認した。
- **根本原因**: ownership_hints は編集対象と参照先を同じ形式で並べており、役種の区別が注記の語彙にのみ依存している。
- **自律対応内容**: 注記が「知識」「既存規定」の hint は読取専用の参照として子 Issue 本文に明記し、編集対象から外した。独立検証も「義務の喪失はない」と評価した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: RA の hint を子 Issue へ投影するときは、responsibility が挙げる編集先と hint の注記を突合し、注記が知識・規定を示す hint は参照として扱う。
- **再発条件**: ownership_hints に編集対象と参照先が混在するとき。
- **予防策候補**: req-define の realization_actions で hint の役種 (編集 / 参照) を注記ではなく構造的に区別する (例: 編集対象と参照先の分離、または hint の role 属性)。
- **想定反映先**: `agentdev-workflow-req-define` skill の requirements 展開手順 (realization_actions の様式)
- **関連**: intake `2026-12-27-case-open-4536-req-define-omits-procedure-docs-from-realization-actions-for-procedure-rule-rows.md`、RU-0359
- **タグ**: `#case-ready` `#realization-actions` `#ownership-hints`

---
