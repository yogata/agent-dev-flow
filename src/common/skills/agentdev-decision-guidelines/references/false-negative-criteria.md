# False Negative 防止基準

### False Negative 防止基準


Decision要否判定で、以下の兆候が検出された場合は、たとえ上記「Decisionを作成してはならない条件」に該当しそうであっても、再度技術判断の有無を確認すること:

| 兆候 | 確認内容 |
|------|---------|
| 文書種別が境界上 | REQ/Design と Decision の境界付近にある場合、技術判断を含むか再確認 |
| 既存Decisionの内容が Design 相当 | 既存Decisionに振る舞い、schema記述が含まれる場合、Design への移管を検討 |
| 新規Decisionの必要性が微妙 | 「Decisionを作成してはならない条件」に該当するが、将来の設計、運用、文書システムを制約する決定を含む場合は例外としてDecisionを認める |

**方針**: false negative（Decisionが必要なのに見逃し）を防止する。
false positive（不要なDecisionの作成）は後に整理できるため、微妙な場合はDecision側に寄せる。
ただし「Decision作成可否条件」の作成不可条件（作業手段を主題とするもの等）に該当する場合は寄せの対象外とし、retire/supersede または REQ/Design/guide で処理する。
