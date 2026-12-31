---
id: 2027-01-01-case-close-4660-config-note-unit-meaning-neither-observed-nor-confirmed
created_at: 2027-01-01T06:36:00+09:00
source: case-close capture (子 Issue #4660 の case-close STEP-6。PR #4663 本文の「Findings / Capture候補」の learning から回収。発見元は監督による PR #4663 の検査の指摘)
status: inbox
---

## 2027-01-01: ホスト固有の値の reference に設定ファイルのキーを記録するとき、設定ファイルの利用者注記から読んだ単位やキーの意味は「観測事実」にも「確認できた値」にも当たらない。数値のみを記録し、単位と意味は未確認として確認手順へ置く

- **問題事象**: 子 Issue #4660 の実装 PR #4663 の reference（`src/opencode/references/delegation-execution-values.md`）の無活動タイムアウトの行に、設定ファイルの利用者注記から読んだ単位とキーの意味を、確認できた値と同じ扱いで記載していた。監督の PR 検査で、注記から読んだ内容は観測事実（log または実行記録から読めた事実）にも確認できた値（キーの値）にも当たらないと指摘された
- **発生局面**: 実装（case-run。RA-007 の reference の記載）と PR 検査
- **検知方法**: 監督の PR 検査による指摘（PR #4663 本文の記録）
- **根本原因**: 設定ファイルのキーの値（600000）は観測できたが、その単位とキーの意味は設定ファイル内の利用者注記から読んだものであり、ホストの設定ドキュメントで確認したものではなかった。キーの値の観測と意味の確認を区別せずに、注記の内容を確定値として記載した
- **自律対応内容**: 数値のみを記録し、単位とキーの意味は未確認として、ホストの設定ドキュメントで確認する手順を添えた（commit 25e36b904、2027-01-01 05:53 JST）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（reference の記載方法の学び）
- **横展開観点**: ホスト固有の値（モデル設定の所在、tool-call 上限、無活動タイムアウト等）を reference へ記録するとき、設定ファイルの注記やコメントから読んだ意味は「確認できた値」として扱わない。観測できるのはキーの値までで、単位と意味はホストの設定ドキュメントへの確認手順として置く
- **再発条件**: 設定ファイルの注記から読んだ単位や意味を、確認済みの事実として reference へ記載する場合
- **予防策候補**: reference の記載規約に「観測事実（log または実行記録から読めた事実）」「確認できた値（キーの値）」「未確認（確認手順を置く）」の 3 区分を明記する
- **想定反映先**: ホスト接続領域の reference の記載規約（`agentdev-authoring` スキルの配布成果物の記述基準と `src/opencode/references/delegation-execution-values.md` の様式）
- **関連**: PR #4663、子 Issue #4660、Root Case #4656（R-03 environment_propagation）
- **タグ**: `#reference` `#host-specific-values` `#observed-vs-confirmed` `#case-run`
