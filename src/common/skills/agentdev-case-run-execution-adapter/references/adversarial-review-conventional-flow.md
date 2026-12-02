# 従来フロー（review 非発動時）

> 本 reference は references/adversarial-review-integration.md「従来フロー（review 非発動時）」の詳細実装である。
> caller 共通契約の意味所有は adversarial-review skill Design が維持する（原本宣言は references/adversarial-review-integration.md 冒頭を参照する）。

## 従来フロー（review 非発動時）

本節は全 caller に適用する共通手続である。
skip 条件該当时、呼出失敗時のいずれの場合も、各 caller の従来フロー（review を挿入しない既存経路。case-run adapter 委譲内では実装方針形成、実装、検証、PR 作成）を維持する。
呼出元は review 呼出を行わず、従来フローの次の工程へ進む。

呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を各 caller の既存記録経路（case-run adapter 委譲内では PR 本文の `## Findings / Capture候補` セクション）に記録した上で従来フローを維持する。
呼出失敗を理由に審議対象を自動承認、自動棄却、または既存 QG を飛ばさない。

### 非発動時の判定理由記録と代替自己反証

skip 条件該当で非発動とする場合、呼出元は判定理由を必須記録する。
記録先は各 caller の既存記録経路に従う（case-run 委譲では PR 本文、case-close では対応記録コメント（issue_comment_bug_record.md 系の「adversarial-review 判定」欄）等）。
非発動時は代替としての自己反証を実施・記録し、silent skip を発生させない。代替自己反証の3要素:

- 却下案の検討と却下理由
- 緩和策の検討と適用可否
- unresolved な本質的争点なしの確認

非発動と判定した場合、呼出元は上記3要素を検討し、結果を判定理由とともに同一記録先へ記録する。
発動条件と審議プロトコルの正（共通配布 Skill `agentdev-adversarial-review`）は本節で変更しない。
