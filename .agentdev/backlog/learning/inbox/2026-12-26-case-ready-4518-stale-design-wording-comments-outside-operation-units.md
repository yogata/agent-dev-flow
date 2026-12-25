---
id: 2026-12-26-case-ready-4518-stale-design-wording-comments-outside-operation-units
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-6 の docs 文言期待テスト影響確認から)
status: inbox
---

## 2026-12-26: Design の文言を引用する契約コメントは operation_units に列挙されないファイルにもあり、子 Issue の変更対象へ明示的に割り当てる

- **問題事象**: Definition 変更が docs 文言を期待するテストへ影響するかを確認したところ、テストと fixture への影響は 0 件だった。一方、Design の旧文言を引用する契約コメントが、draft の operation_units の変更対象に列挙されていない `boundary-scan-scope.ts`、`boundary-runner.ts`、`rules/distribution-md-core.ts` にあった。このままでは Design の記載とコメントが食い違ったまま子 Issue が完了する。
- **発生局面**: case-ready の STEP-6 (docs 文言期待テスト影響確認) と STEP-4 (子 Issue の変更対象の展開)
- **検知方法**: 変更する Design の見出しと文言をキーに、テスト、fixture、実装のコメントを検索した。
- **根本原因**: operation_units の変更対象は宣言を主体に列挙されており、Design の文言を引用するコメントまでを漏れなく含まない。docs 文言期待テスト影響確認はテストと fixture を対象とし、コメントを対象としていない。
- **自律対応内容**: 子 #4521 の「主な変更対象」へ boundary-runner.ts を「Design の旧文言を引用する契約コメントのみ」と明示して追加した。再判断してはならない合意済みの事項へ、Design の旧文言を引用するコメント (boundary-scan-scope.ts、boundary-runner.ts、rules/distribution-md-core.ts) を同じ変更単位で Design の現行の記載へ合わせる旨を記載した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Design の節を更新する Case では、テストと fixture に加えて、変更する Design の文言を引用している実装ファイルのコメントを検索し、該当ファイルを担当する子 Issue の変更対象へ明示する。
- **再発条件**: Design の文言を見出し語や契約コメントとして引用している実装がある状態で、Design の記載を変更するとき。
- **予防策候補**: docs 文言期待テスト影響確認の対象に、Design の文言を引用するコメントを加える。
- **想定反映先**: `agentdev-workflow-case-ready` の references/readiness-and-cleanup.md (docs 文言期待テスト影響確認)
- **関連**: Root Case #4518、子 Issue #4521
- **タグ**: `#case-ready` `#Design文言` `#コメント`

---
