---
id: 2026-12-26-case-close-4523-comment-post-advances-issue-revision-rerun-mechanical-before-close
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4522・#4523〔Epic #4518 / RU-0356〕の case-close。close の手順の順序に関する親の観測から)
status: inbox
---

## 2026-12-26: コメントの投稿でも Issue の revision は進む。終了判定記録の作成後にコメントを投稿すると issue_close が拒否される

- **問題事象**: 子 Issue #4523 の case-close で、最終本文の書き込み後に機械工程を再実行して終了判定記録 (対象 revision 2026-12-26T03:06:23Z) を作り、完了記録コメントを投稿してから issue_close を実行したところ、コメントの投稿で Issue の updatedAt が 2026-12-26T03:13:33Z に進み、agentdev_gh の issue_close に「the close acceptance record targets revision 2026-12-26T03:06:23Z, but the current issue revision is 2026-12-26T03:13:33Z; reusing a past acceptance result is refused」と fail-closed で拒否された (verification-incomplete、副作用なし)。本文を読み取り直して現 revision に対して機械工程を再実行してから close した。子 Issue #4522 では、この順序 (最終本文の書き込み → 完了記録コメントの投稿 → 現 revision の読み取り → 機械工程 → 書き込みを挟まず直後に close) を最初から適用し、機械工程は merge 前 1 回と close 前 1 回の計 2 回で済んだ (#4523 は 3 回)。
- **発生局面**: case-close の Issue 本文の書き込み完了後の機械工程の再実行と issue_close。
- **検知方法**: agentdev_gh の issue_close の拒否 (verification-incomplete)。
- **根本原因**: GitHub の Issue の updatedAt は本文の書き込みだけでなくコメントの投稿でも進む。親は「Issue の書き込み」を本文の書き込みのみと解釈し、完了記録コメントの投稿を機械工程の再実行の前に置いた。
- **自律対応内容**: 本文を読み取り直し、現 revision を issueUpdatedAt とする入力で機械工程を再実行して close した。以降の子 Issue では上記の順序を最初から適用した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 終了判定記録は Issue の revision (updatedAt) に紐付く。Issue への書き込み (コメントを含む) をすべて完了させてから機械工程を実行し、書き込みを挟まず直後に issue_close を実行する。
- **再発条件**: 終了判定記録の作成後に Issue へコメントを投稿してから issue_close を実行するとき。
- **予防策候補**: agentdev-workflow-case-close の SKILL.md と references/close-acceptance-evidence.md の手順に「コメントの投稿も revision を進めるため、完了記録コメントの投稿後に機械工程を実行する」ことを明記する。
- **手順の順序からの逸脱 (親の記録)**: SKILL.md は issue_close の前に `close_mechanical_steps.ts` の `isCloseOperationPermitted` の確認を求める。この判定は CLI の出力に含まれず、報告 JSON を引数にした関数の評価で得る。#4523 と #4522 では close 前に明示的に評価せず、close 後の 2026-12-26 12:39 JST に保存した報告に対して評価して permitted true を確認した (両 Issue の完了記録コメントに追記した)。判定が出力に含まれないため確認を忘れる余地がある。CLI の --json 出力に isCloseOperationPermitted の結果を含めることを検討する。
- **適用確認 (Root Case #4518、2026-12-26)**: Root Case #4518 の case-close では、最終本文の書き込み → 完了記録コメントの投稿 → 本文の再読取 → 機械工程 → 書き込みを挟まず close、の順序を最初から適用した。`isCloseOperationPermitted` は機械工程の報告の出力直後に評価して permitted true を確認し、close まで Issue への書き込みを挟まなかった。機械工程の失敗 2 回は入力の組み立ての誤りであり (learning `2026-12-26-case-close-4518-verify-generated-mechanical-input-before-heavy-run`)、失敗のたびに本記録へ追記してから本文を再読取し、対象版を更新して再実行した。機械工程の結果と close は完了記録コメントの投稿後に生じるため、コメントは close 後に最終更新が 1 回必要になる。
- **適用確認 (親 Epic #4528〔Root Case #4528 / RU-0357〕の最終 case-close、2026-12-27)**: 親 Epic の case-close でも同じ順序を適用した。本文の書き込み → 機械工程 (完了記録コメントの投稿前。受入評価の確認) → 完了記録コメントの投稿 → 本文の再読取 → 機械工程 (close の直前) → `isCloseOperationPermitted` の評価 (permitted true) → 書き込みを挟まず close。機械工程は pre-merge 2 回と post-merge 1 回 (終了判定記録の回収指定つき) であった。close 直前の再実行の結果と post-merge の結果は、close 後に完了記録コメントを 1 回更新して転記した (close 後の更新のため、判定対象版には影響しない)。`comment_update` の入力契約は `commentId` と `body_file` のみであり、親 Issue 番号を `number` として含む呼出は入力検証で拒否される (副作用なし。`number` を除いて再送して成功)。
- **想定反映先**: `agentdev-workflow-case-close` skill の SKILL.md、references/close-acceptance-evidence.md、scripts/src/close_mechanical_steps.ts
- **関連**: なし
- **タグ**: `#case-close` `#issue_close` `#revision` `#close-acceptance`

---
