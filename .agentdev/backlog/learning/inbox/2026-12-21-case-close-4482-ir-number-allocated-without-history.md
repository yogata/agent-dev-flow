---
id: 2026-12-21-case-close-4482-ir-number-allocated-without-history
created_at: 2026-12-21T04:07:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、QG-4 判定のやり直しで検出)
status: unreviewed
---

## 2026-12-21: IR の識別子は現行定義の最大番号ではなく履歴を含む最大番号 + 1 から採番する

- **問題事象**: PR #4487 が新設した 3 ルールに `IR-072`・`IR-073`・`IR-074` を割り当てた。3 識別子とも廃止済みで（commit `abe27dd60`、2026-11-18 に削除）、採番管理 Design の再利用禁止に反した。case-run の検証も case-close の QG-4（マージ前）も全量整合性検査も検出できず、squash merge 後の残課題の整理で判明した。baseline: 2026-12-21、main の取り込み commit `9063de55a`
- **発生局面**: 新規 IR ルールの追加（case-run）と、その最終受入判定（case-close の QG-4）
- **検知方法**: 対象外事項の整理で DEC-065 と REQ-117 の旧 IR 番号への参照を確認し、採番管理 Design の条文（L21・L45・L54）と `git log --all --diff-filter=AD` のルールファイル名の追加・削除履歴を照合した
- **根本原因**: 採番対象集合を現行実定義だけから作った。採番管理 Design は集合に到達可能な Git 履歴で使用された番号を含めさせ（L45）、廃止識別子の再利用を禁じる（L54）が、IR の採番を機械的に確定するスクリプトと再利用を検出する検査がない（L47 は REQ・Decision・複合 ID の分のみ）
- **自律対応内容**: QG-4 を不合格とやり直し、完了条件 1 を未達へ戻して停止記録を残した。識別子の変更と main の巻き戻しは行わず、監督の判断に委ねた。その後の case-run のやり直し（修正 PR #4488）で、採番対象集合の最大 075 の次から IR-076〜078 へ改番した（2026-12-21 の case-close 再開時に更新）
- **ユーザー確認有無**: あり（是正の方法を監督の判断事項として提示。利用者から委任を受けた監督が代理で回答し、revert せず修正 PR で改番する方法が確定済み。2026-12-21 の case-close 再開時に更新）
- **REQ・Decision・Design影響**: なし（採番管理 Design の条文は変わらない。実装が従っていない）
- **横展開観点**: 識別子（REQ・Decision・IR）を採番するときは、現行定義の最大番号でなく `git log --all` 相当の履歴を含む使用済み番号の最大値を使う。Decision や REQ の本文に廃止済み識別子への参照が残っているときは、同じ番号が現行の別の実体を指していないかを確認する
- **再発条件**: 新規 IR を追加するとき。現行定義の連番だけから採番するとき
- **予防策候補**: 新規 IR 登録の PR で、ルール文書の番号が履歴の使用済み番号と重複しないことを確認する。採番の機械化と再利用検出の要否は intake（2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized）へ送った
- **想定反映先**: agentdev-workflow-case-run（新規 IR 登録時の確認）、docs/designs/integrity/integrity-rule-catalog.md（新規 IR 登録 gate）
- **関連**: intake: 2026-12-21-case-close-4482-ir-identifier-numbering-not-mechanized.md（.agentdev/backlog/ 配下）、intake: 2026-12-21-case-close-4482-post-merge-qg4-failure-handling-gap.md（.agentdev/backlog/ 配下）、docs/designs/foundations/numbering-policy.md
- **タグ**: `#採番` `#IR` `#識別子`

---
