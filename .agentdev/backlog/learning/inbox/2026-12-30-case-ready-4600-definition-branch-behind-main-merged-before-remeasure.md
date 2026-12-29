---
id: 2026-12-30-case-ready-4600-definition-branch-behind-main-merged-before-remeasure
created_at: 2026-12-30T02:35:00+09:00
source: case-ready capture (Root Case #4600〔RU-0364〕の case-ready STEP-1 で、設計 PR #4601 の head が PR 作成後に main へ入った commit を取り込んでいなかったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: 設計 PR の head が PR 作成後の main を取り込んでいない場合、case-ready は rebase でなく merge で origin/main を取り込んでから frontmatter updated を再実測する

- **問題事象**: 設計 PR #4601 は base 52a88aee9、head 2e1132bc7 で作成された。case-ready 開始時点で main は f950a2143 へ 1 commit 進んでいた（case-open の capture を intake / learning inbox へ保存する commit。PR の 36 変更ファイルとの重複なし）。case-ready の品質検査手順は「merge 直前の branch HEAD（origin/main 取り込み済み）の状態で frontmatter `updated` を再実測し、設計PR 差分と一致することを確認してから merge する」と定めるが、取り込みの方式（merge か rebase か）を指定しない。
- **発生局面**: case-ready STEP-1 設計PR受入の品質検査（frontmatter updated 再実測の前置）。
- **検知方法**: `git rev-parse origin/main` と `git log 52a88aee9..f950a2143`、`git diff --name-only 52a88aee9 f950a2143` と PR 変更ファイルの突合（重複 0 件）。
- **根本原因**: 設計 PR の作成（case-open）と case-ready の開始の間に、無関係な commit が main へ入った。手順は「取り込み済み」を要求するが方式を定めないため、実行者が rebase（force-push を要する）と merge（fast-forward 不能の merge commit を要する）のどちらを選ぶかを判断する必要がある。
- **自律対応内容**: rebase ではなく merge を選んだ。理由: (1) rebase は head の hash が変わり PR 本文の検証記録（HEAD 2e1132bc7）と乖離し、`--force-with-lease` による push を要する（agentdev-git-worktree の「push 拒否時」は force でなく force-with-lease を提案するが、承認済みの通常の push の範囲を超える）。(2) merge は 2e1132bc7 を祖先として保持し、merge 後の HEAD 34e814f32 の tree が squash merge 後の main 5ccd5bd10 の tree と同一になることを `git rev-parse HEAD^{tree}` で証明でき、merge 前の検証が merge 後の main にそのまま対応する。(3) 変更ファイルの重複がないため merge は自明に解決した。merge 後に frontmatter `updated` の差分（0 件）、整合性チェック、12 検査の基準点一致、acceptance-checks を merge 後 HEAD で再実行した。軽微な判断として推奨案を採り、理由を Issue コメントの case-ready 記録へ残した。
- **ユーザー確認有無**: なし（通常の統合・プッシュは承認済み。方式の選択は軽微な運用判断）。
- **REQ・Decision・Design影響**: なしと判断する。case-ready の手順（frontmatter updated 再実測の前置）における実施者判断の知見。
- **横展開観点**: 設計 PR の作成後に main が進むすべての Case で成立する。並行して他の Case の capture commit や merge が入るほど頻度が上がる。
- **再発条件**: case-open が設計 PR を作成した後、case-ready を開始するまでに main へ commit が入る場合。
- **予防策候補**: (1) case-ready の frontmatter updated 再実測の前置に「origin/main の取り込みは merge で行い（rebase と force-push を使わない）、merge 後 HEAD の tree が squash merge 後の main と同一になることを確認する」を明記する。(2) 何もしない（実行者の判断に委ねる。本観測の対応で支障はない）。
- **想定反映先**: `agentdev-workflow-case-ready` references `definition-acceptance.md`（3 検査の実行詳細・品質検査）、`agentdev-workflow-case-open` references `definition-pr-and-idempotency.md`「frontmatter updated 再実測の対象範囲の特定」節。
- **関連**: Root Case #4600、設計 PR #4601、merge commit 34e814f32、main 5ccd5bd10。
- **タグ**: `#case-ready` `#frontmatter-updated` `#definition-pr` `#merge-vs-rebase`

