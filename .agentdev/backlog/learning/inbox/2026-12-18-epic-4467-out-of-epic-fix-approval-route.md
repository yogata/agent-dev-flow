---
id: learn-20261218-epic-4467-out-of-epic-fix-approval-route
created_at: 2026-12-18
source: case-close capture (Root Case 4467 の case-close Epic クローズ工程)
status: unreviewed
---

## 2026-12-18: base 由来の既存不備が完了条件を妨げた場合の Epic 外修正と再検証（選択肢提示は利用者判断への Escalation）

- **問題事象**: 子 Issue 4470 の完了条件 9（全コマンド終了コード 0）と条件 3・10（records-report 系 2 ファイルの差分 0）が、base 由来の型エラーにより両立しなかった。計測 baseline: PR #4472 の実装 commit `2ee73ee15b4c231c1d3262e62638c26325b73791`（検出。2026-12-18 20:40 JST 頃に orchestration 側が typecheck で検出し、独立検証 V3 が 21:09 JST までに baseline 再現と由来分類を確定。error 1 件・exit 2）と、detached worktree で再現した baseline `559f655c26e9079bb88b878c279fdba4de0e7fa5`（PR #4472 の当初の base。同一の 1 error・exit 2 を再現）。範囲は case-auto scripts の typecheck。実測は `src/common/skills/agentdev-workflow-case-auto/scripts/tests/records-report.test.ts` L262 の TS2345 1 件のみ。修正後の main M1 `bd570bb38b5526093128563ce1d728cb478ddd76` と PR branch HEAD H2 `d91e7dde493f3ef198df648ae25f89c785396cc3` では exit 0・診断 0 件（独立検証 V4、2026-12-18 22:12 JST）
- **発生局面**: case-auto stage 3 の Wave 2（PR #4472 の独立検証 V3、2026-12-18 21:09 JST）
- **検知方法**: 書き込み禁止の独立検証が typecheck を実行し、detached worktree で baseline（`559f655c2`）に同一の 1 error を再現して由来を確定した
- **根本原因**: 配布物の型定義（RecordOccasion）から `"resume"` が除かれた変更（削除コミット `a68701043`（PR #3409、Refs #3407））で当該 test が更新されず、base の typecheck が失敗する状態で Case が開始された（Epic 分岐点 `5266dd60c` の祖先由来の既存不備）
- **自律対応内容**: 監督（利用者から書面で委任）への選択肢の提示は代理回答の範囲を超えたため利用者判断へ Escalation し、利用者が選択 B を承認した。Epic の外で当該 1 行だけを修正する PR #4473 を main へ squash merge（`bd570bb38`、21:48:35 JST）、その main を実装 PR の branch へ merge commit で取り込み（H2 `d91e7dde4`）、取り込み後の HEAD で独立検証（V4）をやり直して QG-4 を pass と判定した（22:15 JST）。PR 本文は実測値に更新した。完了条件 3・10 は変更しなかった
- **ユーザー確認有無**: あり（利用者判断 U-1、監督が伝達）
- **REQ・Decision・Design影響**: なし（要件変更・対象範囲の拡大なし）
- **横展開観点**: 他の Case でも base の typecheck / test の失敗が完了条件を妨げ得る。Epic 配下の実装 PR に不備修正を混ぜず Epic の外で別 PR とする分割は、完了条件の差分 0 系条件（Epic 配下 PR の変更対象集合の条件）を維持しつつ既存不備を解消する実績のある経路
- **再発条件**: 配布物の型や契約を変える変更が test の更新を伴わずに main へ入ること
- **予防策候補**: Case 開始時の base で typecheck と対象 test を事前確認する。base 由来の既存不備が完了条件を妨げる場合の標準手順（Epic 外修正の承認経路と再検証の範囲）を Design に明記するか否かを検討する
- **想定反映先**: 未決（learning-promote の分類に委ねる）
- **関連**: Issue #4470、PR #4472、PR #4473、Epic #4467（完了記録コメント id 7842910413）、`.agentdev/tmp/case-auto-4467/fix-prereq/integration-report.md`
- **タグ**: `#base由来不備` `#epic外修正` `#escalation` `#再検証`

---
