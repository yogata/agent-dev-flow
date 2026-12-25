---
id: 2026-12-25-case-ready-4508-design-reading-pass-criteria-projection-consistency
created_at: 2026-12-25T15:20:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。QG-2 独立検証が Design の記載を読み取る合格条件の投影扱いの不一致を検出)
status: inbox
---

## 2026-12-25: Design の記載を読み取る test strategy の合格条件は、Design 確定済みでも完了条件へ運ぶか外すかを統一する

- **問題事象**: 合意済み draft の test strategy 10 項目のうち、Design の節を読み取って規律の記載を確認する合格条件を持つ項目は、子 Issue の完了条件へ運ばれたもの（4 項目）と運ばれなかったもの（ocenv 試験の項目。bun test 実行形態契約の「実行形態規律（集約）」節を読み、無条件の恒常 skip を置かない規律と skip を未実行として記録する規律を確認する合格条件）が混在した。独立検証のラウンド1 では FULL と判定され、最終本文への独立検証のラウンド2 では PARTIAL（candidate-warn）と判定された。
- **発生局面**: case-ready の STEP-4/5（子 Issue 本文の作成）。
- **検知方法**: 読取専用サブエージェントによる QG-2 独立検証（合意済み義務の網羅）。検証者によって判定が揺れたため、2 ラウンド目で検出された。
- **根本原因**: Design が canonical で成立済みの規律について、完了条件へ投影するか Design 確定側で検証済みとして外すかの規則がなく、項目ごとに扱いが分かれた。
- **自律対応内容**: 担当の子 Issue #4510 の完了条件 7（ocenv 試験の環境前提条件）の検証方法へ Design の節の読取りを、合格条件へ両規律の記載の確認を加え、独立検証（ラウンド3）へ再委譲した。Design は変更していない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: test strategy の合格条件に「Design に X が記載されていること」が含まれるときは、Design 確定済みでも完了条件へ運ぶのが既定（ほかの項目と同じ扱い）。外す場合は Design 確定側で検証済みである旨を QG-2 判定の記録に残す。混在させない。
- **再発条件**: Design の規律の記載を確認する合格条件を複数の test strategy が持ち、Design が case-open で確定済みのとき。
- **予防策候補**: case-ready の references に、Design 記載の読取りを含む合格条件の投影規則（既定は完了条件へ運ぶ）を明記する。
- **想定反映先**: `agentdev-workflow-case-ready` の references（execution contract 確定と実行構造確定の手順）
- **関連**: Root Case #4508、子 Issue #4510
- **タグ**: `#case-ready` `#QG-2` `#test-strategy`

---
