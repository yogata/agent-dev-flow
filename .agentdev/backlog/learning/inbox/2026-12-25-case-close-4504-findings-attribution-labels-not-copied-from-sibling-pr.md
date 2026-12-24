---
id: 2026-12-25-case-close-4504-findings-attribution-labels-not-copied-from-sibling-pr
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-25: PR 本文の Findings の行頭ラベル（帰属表示）を兄弟 PR から写さない

- **問題事象**: 実行担当が PR 本文の Findings へ兄弟 PR の行頭ラベル（取りまとめ（case-run））を写して自分の観測に付けた。Findings の行頭ラベルは書き手の帰属を示すため、誤った帰属の表示になる。
- **発生局面**: case-run の PR 本文 Findings 節の執筆（Issue #4504、PR #4507）。
- **検知方法**: 独立検証と取りまとめの Findings 確認で帰属の不一致を検出。
- **根本原因**: 兄弟 PR の Findings 節を雛形として参照した際に、書き手の帰属を示す行頭ラベルまで写してしまった。
- **自律対応内容**: 取りまとめが Findings の帰属誤りを確認し、実行担当の観測 4 件の行頭ラベルを外して訂正した（PR 本文訂正を検証証拠コメントへ記録）。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（PR 本文の表記運用の知見）。
- **横展開観点**: Findings 節や検証記録を雛形参照するときは、内容の構造のみを写し、書き手・工程の帰属を示すラベルは自工程の実務に合わせて付け直す。
- **再発条件**: 兄弟 PR の Findings 節を雛形にして自分の PR 本文を書く場合。
- **予防策候補**: Findings 節の書き方ガイド（pr-desc-sections.md 系）に行頭ラベルは書き手の帰属を示す旨の注記を追加する候補。
- **想定反映先**: `agentdev-workflow-templates`（pr_desc の Findings 節の記述ルール）。実現先の選定は learning-promote の判断に委ねる。
- **関連**: Issue #4504、PR #4507、PR #4506（兄弟 PR の Findings 節）、Issue #4504 の工程記録（検証証拠）コメントの「PR 本文の訂正」。
- **タグ**: `#case-run` `#PR本文` `#Findings` `#帰属`

---
