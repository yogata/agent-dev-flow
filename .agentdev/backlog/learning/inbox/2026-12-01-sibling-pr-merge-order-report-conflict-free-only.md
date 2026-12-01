---
id: 2026-12-01-sibling-pr-merge-order-report-conflict-free-only
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。launch-log.txt 07:04・08:35:30、Issue #4266 完了記録コメント 7294979582 所見 (7)、Issue #4262 完了記録コメント 7295539124 所見 (4)、qg4-4266/00-verification-report.md 7 節 integration 照合、qg4-4262/00-verification-report.md 2.10・7.5)
status: unreviewed
---

# 兄弟 PR 間のマージ順序は PR 本文の integration 節で確定表記せず「競合がないこと」の申告に留め、順序は上位 (監督) の判断に委ねる

- **問題事象**: PR #4294 と #4295 の本文の integration 節はともに「マージ順序は #4262 → #4266」と記載していたが、実際の実施は監督の指定 (#4269 が #4266 のクローズを待つため) により「#4266 → #4262」で行われた。変更ファイルの共通 0 件・merge-tree 競合なしのため本 Issue の完了条件への影響はなかったが、PR 本文の記載と実施の順序が乖離し、検証側で所見として記録・突合する手間が生じた
- **発生局面**: case-run (PR 本文 integration 節の作成) と case-close (マージの実施)
- **検知方法**: 監督指定と PR 本文記載の突合 (独立検証の integration 照合、完了記録コメントの所見)
- **根本原因**: PR 本文の作成時点ではマージ順序が確定しておらず (上位が後で決める)、実行側の仮の順序を確定表記として書いてしまう
- **自律対応内容**: case-close が監督指定の順序で実施し、記載差異を所見として記録した (影響なしの根拠: 変更ファイル共通 0 件・merge-tree 競合なしの確認を添えた)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01 07:04〜08:35 +0900、PR #4295 24 files・#4294 7 files、merge-tree は main×#4266・#4266×#4262 とも競合なし。順序を確定表記しないことで乖離の発生自体を防げる
- **再発条件**: 兄弟 PR が複数あり上位がマージ順序を指定する構成で、PR 本文の作成がマージ順序の指定より先行するとき
- **予防策候補**: integration 節には順序の確定表記を書かず、「競合がないこと」(merge-tree 競合なし・変更ファイル共通の確認結果) の申告に留める。順序の決定は監督の判断として明示する
- **想定反映先**: PR テンプレートの integration 節の書き方指針、case-run (PR 本文作成手順)
- **関連**: intake: 2026-12-01-pr-4294-ac5-phase-domain-state-suite-attribution.md、2026-12-01-pr-4295-4294-targeted-docs-guard-underreported.md (.agentdev/backlog/intake/inbox/、同 PR 由来の申告の正確さ系)、Issue #4244・#4269 (順序指定の理由)
- **タグ**: `#PR本文` `#マージ順序` `#integration` `#申告突合`
