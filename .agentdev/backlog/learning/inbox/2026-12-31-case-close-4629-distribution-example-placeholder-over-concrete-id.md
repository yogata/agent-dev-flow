---
id: 2026-12-31-case-close-4629-distribution-example-placeholder-over-concrete-id
created_at: 2026-12-31T03:15:00+09:00
source: case-close capture (Epic #4629 子 #4633 の PR #4639 本文 `Findings / Capture候補` learning。case-close で inbox へ追記)
status: inbox
---

## 2026-12-31: 配布物の使用例は実行可能な具象値（実在 ID × 実在ファイル）より、digits を持たないプレースホルダ表記を優先する。実在 ID の使用は配布物ゼロ汚染（digits 付き具象識別子）に抵触する

- **問題事象**: 配布 SKILL の使用例を現行検査契約へ整合させた際、初版が実在 ID（`REQ-001-001`）と実在ファイルパス（`docs/requirements/REQ-001.md`）の具象値を使い、配布物ゼロ汚染（digits 付き具象識別子・既存慣行との不整合）となったため修正が必要になった。
- **発生局面**: #4633（Epic #4629・RU-0366）の case-run で、`agentdev-artifact-validation` SKILL.md L68 の使用例を `check-entry-existence.ts` の現行入力契約へ更新したとき。
- **検知方法**: ゼロ汚染 grep（diff + 行の `REQ-\d{3}-\d{3}`・`DEC-\d{3}` 検査）で初版の実在 ID がヒット。
- **根本原因**: 使用例の書き方の既存慣行（`scripts/README.md` の `<REQ-NNNN>.md` プレースホルダ例）を初版で踏襲せず、実証実験に使った具象値をそのまま本文へ書いた。
- **自律対応内容**: 使用例を digits なしプレースホルダ表記（`REQ-{NNN}-{MMM}` × `docs/requirements/REQ-{NNN}.md`）へ 1 行のみ最小修正。実証実験（旧例 ok:false・現行構造入力 ok:true）は使用例本文へは反映せず PR 本文の Findings に分岐判定の記録として残した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 配布物（SKILL.md・README・references）の使用例を編集・新設するときは、digits を持たないプレースホルダ表記を既定とし、実証実験で得た具象値・実測結果は本文へ書かず検証記録側へ置く。
- **再発条件**: 配布物の使用例・サンプル入力を書くときに、検証で使った実在 ID や実在パスをそのまま転記する場合。
- **予防策候補**: 使用例の初版を書く前に既存配布物のプレースホルダ慣行を 1 件参照し、差分追加行に対するゼロ汚染 grep を本文執筆の直後（commit 前）に実行する。
- **想定反映先**: 配布物編集を伴う case-run の実行手順（使用例の記述慣行）。
- **関連**: PR #4639 本文（#4633 完了記録）、Epic #4629。
- **タグ**: `#配布物` `#ゼロ汚染` `#使用例` `#case-run`
