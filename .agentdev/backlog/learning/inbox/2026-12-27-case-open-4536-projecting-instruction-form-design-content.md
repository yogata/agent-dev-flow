---
id: 2026-12-27-case-open-4536-projecting-instruction-form-design-content
created_at: 2026-12-27T14:45:00+09:00
source: case-open capture (Root Case #4536〔RU-0358〕の case-open。STEP-3/STEP-4 で Design 向け artifact_actions を適用したときの対応)
status: inbox
---

## 2026-12-27: Design 向け artifact_actions.content が編集指示形のときは、逐語可能な部分は逐語で残し、指示部分は規範ペイロードとして投影して対応表を PR 本文へ残す

- **問題事象**: draft-data の Design 向け artifact_actions.content が、適用後の本文ではなく case-open への編集指示（「…に…を追記し」「…を整合させる。…は変更しない」）として書かれていた。そのまま Design へ書くと Design が手順書化し、書かないと verbatim 包含突合が字義どおり成立しない。
- **発生局面**: case-open STEP-3 の Definition Package 構成と STEP-4 の機械工程（prepare_definition_pr.ts）への DefinitionEdit 組立。
- **検知方法**: 適用前検証の content 完全性検証（update 系の content が対象セクションの全文でない）と、適用後の verbatim 包含突合のシミュレーション。
- **根本原因**: req-define の要件doc 出力で Design 向け content の様式（適用後の本文か編集指示か）が固定されていない。
- **自律対応内容**: (1) append 系は content 全文を節末尾の bullet として逐語追加し、verbatim 包含突合を成立させた（既存 bullet の文章内への割り込み追記は先例がないため行わない）。(2) update 系は content から規範ペイロード（列挙への追加項目、規則段落、参照関係の追加、保持すべき既存規定）を抽出し、対象セクションの該当箇所へ複数の編集として投影した。(3) content と投影先の対応表を PR 本文の「変更内容」へ記録し、投影したキー語の包含を機械検索で確認した。(4) 指示形の content であることは intake として登録した。
- **ユーザー確認有無**: なし（adversarial review で投影判断を審議し、利用者判断には該当しないと判定）。
- **REQ・Decision・Design影響**: なし（合意済み content の意味は変更していない）。
- **横展開観点**: REQ 向け content は置換本文、Design 向け content は編集指示、という混在は他の RU でも起こり得る。STEP-3 で content の様式を先に判定し、指示形なら投影先と対応表を adversarial review の対象に含める。
- **再発条件**: draft-data の Design 向け artifact_actions.content に「追記し」「整合させる」「変更しない」等の編集指示語が含まれるとき。
- **予防策候補**: req-define 側で Design 向け content を適用後の本文で書く様式に統一する（intake `2026-12-27-case-open-4536-design-artifact-action-content-written-as-edit-instructions.md`）。
- **想定反映先**: `agentdev-workflow-case-open` skill の `references/root-case-and-definition-package.md`（手順 1.5 の content 完全性検証に、指示形 content の扱い分けを記載）
- **関連**: intake `2026-12-27-case-open-4536-design-artifact-action-content-written-as-edit-instructions.md`
- **タグ**: `#case-open` `#definition-package` `#artifact-actions`

---
