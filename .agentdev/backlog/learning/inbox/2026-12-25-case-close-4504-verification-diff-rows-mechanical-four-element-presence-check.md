---
id: 2026-12-25-case-close-4504-verification-diff-rows-mechanical-four-element-presence-check
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-25: PR 本文の検証差分の行は投稿前にコマンド・終了コード・stdout・stderr の 4 要素の有無を機械的に数える

- **問題事象**: PR 本文の検証差分の行は、grep や差分検査のような軽い検査で終了コードと stdout・stderr の要点を落としやすい（本実行でも検証差分の 2 行に終了コードと stdout・stderr の要点がなく、実行担当の再検証で補った）。
- **発生局面**: case-run の PR 本文検証差分セクションの執筆と独立検証（Issue #4504、PR #4507）。
- **検知方法**: 独立検証と取りまとめの検証差分の照合で 4 要素欠落の行を検出。
- **根本原因**: 軽い検査（grep・差分照合）では「終了コード 0」だけを書きがちで、REQ-007-015 が保持を求める標準出力・標準エラーの要点が行から欠ける。
- **自律対応内容**: 取りまとめが検証差分の 2 行の要素欠落を指摘し、実行担当の再検証で終了コードと stdout・stderr の要点を補った（検証証拠コメントへ記録）。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（REQ-007-015 の既存義務の運用知見。Design 側の必須要素列挙の課題は既存 intake item 2026-12-24-case-close-4502-design-verification-evidence-elements-missing-stdout-stderr が所有）。
- **横展開観点**: 検証差分の行を書く工程では、各行にコマンド・終了コード・stdout の要点・stderr の要点の 4 要素がそろっているかを投稿前に機械的に数える（行単位の存在検査で足りる）。
- **再発条件**: grep・差分照合・ファイル比較のような軽い検査の結果を検証差分へ記録する場合。
- **予防策候補**: 検証差分セクションの投稿前検査として行単位の 4 要素の有無チェック（スクリプト化候補）を手順に追加する。
- **想定反映先**: `agentdev-workflow-templates`（verification-diff-section.md の記述ルール）、`agentdev-workflow-case-run`（投稿前検査の手順）。実現先の選定は learning-promote の判断に委ねる。
- **関連**: Issue #4504、PR #4507、Issue #4504 の工程記録（検証証拠）コメントの「PR 本文の訂正」、既存 intake item 2026-12-24-case-close-4502-design-verification-evidence-elements-missing-stdout-stderr。
- **タグ**: `#case-run` `#検証差分` `#証跡` `#PR本文`

---
