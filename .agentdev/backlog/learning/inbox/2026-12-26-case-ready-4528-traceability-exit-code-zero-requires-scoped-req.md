---
id: 2026-12-26-case-ready-4528-traceability-exit-code-zero-requires-scoped-req
created_at: 2026-12-26T21:20:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。子 Issue の完了条件への試験項目の展開と、展開前後の実測から)
status: inbox
---

## 2026-12-26: 「トレーサビリティ検査が終了コード 0」は corpus 全体では到達不能なため、評価範囲を対象要件行 (--req) に明示し、corpus 全体は前後比較の対照にする

- **問題事象**: draft の試験項目 (合意済み) に「全量整合性チェックとトレーサビリティ検査 (agentdev-traceability の check) を実行する。合格条件: …トレーサビリティ検査が終了コード 0 であること」とあった。agentdev-traceability の check を --req なしで実行すると corpus 全体が対象になり、既存債務により fail 2、終了コード 2 となる。評価範囲を書かずに子 Issue の完了条件へ展開すると、この変更が正しくても到達不能な完了条件になる。
- **発生局面**: case-ready の STEP-4/5 (子 Issue #4530・#4531 の完了条件への展開)。
- **検知方法**: 設計PR #4529 の本文に、traceability stage gate は対象 REQ 4 行で実施し (pass 12 / fail 0)、corpus 全体は対照として適用前後の報告 JSON が一致したことが記録されていたこと。case-ready 時点の実測 (対象 4 行は pass 12 / fail 0、終了コード 0。corpus 全体は pass 10 / fail 2、終了コード 2)。
- **根本原因**: 試験項目の「トレーサビリティ検査」が評価範囲を明示しておらず、check の既定の対象 (corpus 全体) と stage gate の運用 (対象要件行) が異なっていた。
- **自律対応内容**: 子 Issue 2 件の完了条件と Epic の最終検証の完了条件へ評価範囲を明示した。「agentdev-traceability の check。対象は REQ-002-020、REQ-129-004、REQ-010-068、REQ-010-088 を --req に指定して実行し、あわせて corpus 全体を対象とする check を変更前後で実行して報告 JSON が一致することを確認する」。合格条件は「トレーサビリティ検査が終了コード 0 であること (corpus 全体の check はこの変更による検出の増減がないこと)」とした。義務 (終了コード 0) と対照 (悪化なし) をそろえ、緩和はしていない。推奨案が明確な運用判断として採用し、工程の記録コメントに理由を記録した。
- **ユーザー確認有無**: なし (軽微な運用判断。監督の指示「推奨案が明確な運用に関する軽微な判断は推奨案を採り、理由を記録」に従う)。
- **REQ・Decision・Design影響**: なし (Issue 本文の完了条件の記述のみ。正規成果物は変更していない)。
- **横展開観点**: 検査の既定の対象に、この変更の対象外の既存の失敗が含まれるときは、完了条件に評価範囲を明示し、対象外は前後比較の対照にする。既存債務の件数を固定値の合格条件にしない。
- **再発条件**: corpus 全体に既存の失敗がある検査 (traceability check の missing-implementation / missing-verification) を、試験項目が評価範囲なしで「終了コード 0」と要求するとき。
- **予防策候補**: req-define の test strategy 策定時と case-ready の完了条件の展開時に、検査の終了コードを要求する項目には評価範囲 (--req、--files、対象 root) を併記する。QG-2 の観点 6 (数値閾値到達可能性) の検査手順に、「検査の終了コード 0 が既定の対象で到達可能か (既定の対象に既存の失敗がないか)」を含める。
- **想定反映先**: `agentdev-quality-gates` の QG-2 reference の観点 6、`agentdev-workflow-req-define` の test strategy の記述様式。実現先の選定は learning-promote の判断に委ねる
- **関連**: Root Case #4528、子 Issue #4530、子 Issue #4531、設計PR #4529
- **タグ**: `#case-ready` `#完了条件` `#トレーサビリティ` `#到達可能性`

追加観測 (同日の QG-2 独立検証の再検証から):
- 「corpus 全体の check の報告 JSON が変更前後で一致すること」を対照条件に使うときは、導出機構の入力になる変更も影響経路として確認する。`traceability/derivations.yaml` は `src/common/skills/repo-agentdev-integrity/scripts/tests` と `scripts/rules` を導出対象のテストディレクトリとして宣言しており、子 #4530 が加える試験はテスト本文の import 実測を通じて導出宣言 (verification 対応) を変え得る。正当な変更でも報告 JSON は一致しなくなるため、対照条件を「この変更に由来する新しい検出がないこと (報告 JSON が一致すること、または差分がこの Issue が加えた試験による導出宣言の変化に由来する検出件数の減少のみであること)」へ訂正した。子 #4531 は試験を加えないため「一致すること」のままにした。
- 申し送りに実測値を書くときは、それが支える完了条件の判定子 (終了コード) を決めるすべての量 (違反・警告・エラー) をそろえて書く。「違反 0 件」だけでは終了コード 0 の根拠にならない (全量整合性チェックは警告やエラーがあっても 0 以外で終わる)。

---
