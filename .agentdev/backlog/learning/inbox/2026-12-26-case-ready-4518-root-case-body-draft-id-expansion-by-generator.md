---
id: 2026-12-26-case-ready-4518-root-case-body-draft-id-expansion-by-generator
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-4/5 で Root Case 本文の draft 内部 ID を展開した際の観測)
status: inbox
---

## 2026-12-26: case-open が転記した Root Case 本文の draft 内部 ID は、生成 script の件数 assertion と読み戻し後の残存報告で 0 件まで展開する

- **問題事象**: case-open が Root Case 本文へ転記した合意事項、実現方針、test strategy には draft 内部 ID (AG-、RA-、TS-) がそのまま残る。子 Issue への分割後に draft を削除する case-ready では、これらをすべて見出し語か子 Issue 番号か Epic の完了条件への参照へ展開する必要がある。手作業の置換では、字下げされたラベル行、本文内の括弧付き参照 (5 件)、各項目末尾の source 行 (20 件)、番号付きの下位項目の参照 (合意事項 ID の末尾に括弧付きの番号を付ける形式、3 件)、ID 形のトークンを文字列として言及する行、の 5 種を見落としやすい。
- **発生局面**: case-ready の STEP-4/5 (Root Case 本文の更新)
- **検知方法**: 生成した本文を、残存報告と同じ接頭辞 (TS-、AG-、RA-、CR-) と番号の並びを検出する正規表現で検査し、残存があれば本文の書き出しを止めた。GitHub へ反映したあとに draft 内部 ID の残存報告を読み戻し本文 5 ファイルへ実行した。
- **根本原因**: Root Case 本文は draft の ID を利用者の読めるラベルとして使い、case-ready でそのラベルの定義 (draft) を削除する。展開の手順は親エージェントの裁量に委ねられており、機械的な担保は反映後の残存報告しかない。
- **自律対応内容**: case-open 起票時の本文 (issue_read の body_out_file で取得) から変換する script を作り、置換ごとに一致件数を assertion して一致しなければ停止するようにした。変換前後で ID を含まない行が変わっていないことと、意図した行だけが変わっていることを確認した。残存が 0 件になってから issue_update し、issue_read の読み戻しの sha256 が本文ファイルと一致することを確認した。ID 形のトークンへの置換に許可リストは使わなかった。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Epic 構成の case-ready では、Root Case 本文の展開を手作業の置換にせず、(1) 件数 assertion つきの生成 script、(2) 同一の正規表現による残存検査、(3) 読み戻しの sha256 の比較、(4) 読み戻し本文への残存報告、の 4 段で行う。
- **再発条件**: Root Case 本文に draft 内部 ID を含む Epic を case-ready で扱うとき。
- **予防策候補**: case-ready の STEP-4/5 に、Root Case 本文の draft 内部 ID を反映前に 0 件にする手順 (生成と検査の分離) を明記する。
- **想定反映先**: `agentdev-workflow-case-ready` の SKILL.md (STEP-4/5) と references/readiness-and-cleanup.md
- **関連**: Root Case #4518、intake item 2026-12-26-case-ready-4518-epic-body-keeps-act-design-ou-ids-outside-residue-report
- **タグ**: `#case-ready` `#Epic` `#draft内部ID`

---
