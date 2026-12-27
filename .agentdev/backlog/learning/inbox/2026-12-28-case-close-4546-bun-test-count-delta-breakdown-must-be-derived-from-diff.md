---
id: 2026-12-28-case-close-4546-bun-test-count-delta-breakdown-must-be-derived-from-diff
created_at: 2026-12-28T02:40:00+09:00
source: case-close capture (Epic #4546 / RU-0359 の最終 case-close での観測から)
status: inbox
---

## 2026-12-28: bun test フル suite の件数差の内訳は申告をそのまま記録せず差分から独立に確定する

- **問題事象**: Epic #4546 の完了条件 4 の bun test 件数は基線 (main e4f5dd271) が ① 1038 / ② 3130 / ③ 264 であるのに対し、最終 main では ① 1038 / ② 3121 / ③ 264 と分割②が 9 件少ない。取りまとめ記録と監督確認では「少ない 9 件は #4548 が削除した measurement-convergence の試験 (4 件と 5 件)」と申告されていた。差分 (e4f5dd271..5b6ac99f1 の test ファイル 3 件) をファイル別に test( / it( 行で数えると、内訳は 削除 10 件 (prepare_definition_pr.test.ts の extractFreshnessTargets 4 件 + runMeasurementDateConvergence 5 件、prepare_definition_pr_git.test.ts の measurement-convergence step 1 件。すべて #4548) と 追加 1 件 (close_mechanical_steps.test.ts の stderr 保持試験。#4549) で、正味 −9 である。申告の「4 + 5 = 9」は net が偶然一致する別の内訳であった。
- **発生局面**: case-close の完了条件 4 の件数突合 (QG-4 機械受理基準の件数突合・fail 由来分類)。
- **検知方法**: 差分のファイル別 test() 数え上げ (git show base:file / head:file を行単位で数える script)。
- **根本原因**: 件数差の申告を子 PR 本文の記載 (PR #4555 は「削除 12 件・追加 2 件の正味 −10」と正しく記載) から要約する際に、兄弟 PR の追加 1 件 (#4549) と prepare_definition_pr_git.test.ts の 1 件を落としていた。
- **自律対応内容**: 内訳を差分から独立に確定し、完了記録へ正確な内訳 (削除 10 + 追加 1 = 正味 −9。削除 10 件はすべて AG-005 の「対応する試験を削除する」の範囲内、追加 1 件は AG-001 の red-first 試験) で記録した。合意範囲を超える削除はないと判定。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし (QG-4 の件数突合の運用知見)
- **横展開観点**: 件数差の内訳は申告・要約でなく差分から機械的に確定する。複数 PR が同じ分割に寄与する場合は削除と追加を別々に数え、net だけの申告は差分と照合するまで採用しない。
- **再発条件**: 複数子 PR が同じテスト分割で試験の追加と削除を行う Epic の case-close。
- **予防策候補**: なし (QG-4 reference の「件数突合」bullet へ差分からの内訳確定を追記するかは backlog 判断)。
- **想定反映先**: `agentdev-quality-gates` references `qg-4-final-acceptance.md` (件数突合)
- **関連**: Epic #4546、PR #4555、PR #4556、Issue #4546 の完了記録コメント
- **タグ**: `#case-close` `#QG-4` `#bun-test` `#件数突合`

---
