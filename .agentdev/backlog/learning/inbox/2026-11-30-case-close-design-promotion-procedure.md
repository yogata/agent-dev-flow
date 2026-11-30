---
id: 2026-11-30-case-close-design-promotion-procedure
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4290 本文「Design 確定 (case-close の追記)」、Issue #4258 完了記録コメント 7280072136 (昇格評価の証跡)、launch-log.txt 21:39:47・21:51:24・21:53:10)
status: unreviewed
---

# case-close での draft Design の accepted 昇格は契約に含まれる。棚卸し制の昇格手順は「整合確認 → status 2 箇所のみ変更 → PR branch に commit して merge に含める → 追記後に機械工程を再実行」

- **問題事象**: case-close の契約には Design の draft から accepted への昇格が含まれる (agentdev-workflow-case-close SKILL.md の STEP-3「整合する draft のみ昇格」、agentdev-design-file-manager の design-lifecycle-application.md「accepted は case-close STEP-3 の整合確認通過時」) が、棚卸し制での昇格実践は Wave-4 が初めてで、手順の分解が未記録だった。Design「ADF 採用規約機構」(docs/designs/foundations/adopted-conventions.md) が対象 REQ 行を covers する唯一の draft として昇格対象になった
- **発生局面**: case-close (STEP-3 Design 状態評価・昇格、Issue #4258)
- **検知方法**: 棚卸しで draft Design が実現行を covers していることを ADF-COVERS 宣言の照合で検出 (REQ-105-008、REQ-104-003/004/009/010/013)
- **根本原因**: 昇格は契約上含まれるが、実践手順 (昇格 commit の配置先、README status 列の手動更新、機械工程の再実行要否) は手順分解として記録されていなかった
- **自律対応内容**: Design の命題ごとの整合確認 (機構規定 30 命題を実装と検証の 114 pass / 0 fail と照合、不整合 0 件、確認不能 0 件、宣言と本文の不整合 0 件) を経て、昇格は Design の frontmatter の status と docs/designs/README.md の status 列のみを変更し、Design 本文へ履歴を追記しなかった。docs/designs/README.md は generate_indexes.ts の生成対象外のため手動更新した。昇格は PR branch に commit (85ce11785) して squash merge に含めた (STEP-3 は merge 前)。追記 commit の後に機械工程 pre-merge を再実行した (変更ファイルが 17 件から 19 件に増え、PR 本文へ「Design 確定 (case-close の追記)」を追記)。昇格後に新たに検査対象になる rule がないことを確認した (status で draft を検査対象外にする integrity rule は現行にない)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: draft Design が対象 REQ 行を covers する Case の case-close では、昇格評価を STEP-3 で実施する。昇格の触れる箇所は status 2 箇所 (frontmatter と README status 列) に限定し、README は手動更新であることを忘れない。昇格 commit は PR branch に置き、merge 後の機械工程は PR head の再実行で対応する
- **再発条件**: draft Design が実現行を covers する Case の case-close を実行する場合
- **予防策候補**: case-close workflow の STEP-3 手順に昇格の実践手順 (整合確認の範囲、変更箇所、commit 配置、機械工程再実行) を明記する
- **想定反映先**: case-close workflow (STEP-3 Design 状態評価)、agentdev-design-file-manager (design-lifecycle-application)
- **関連**: intake: 2026-11-30-draft-designs-await-promotion-eval.md (.agentdev/backlog/intake/inbox/、昇格評価待ちの draft Design 4 件)、Issue #4258 完了記録コメント 7280072136、launch-log.txt 21:39:47 (契約根拠の確認)・21:51:24 (昇格評価 5m57s)・21:53:10 (commit 85ce11785 と push)
- **タグ**: `#case-close` `#design-昇格` `#docs-designs` `#棚卸し`
