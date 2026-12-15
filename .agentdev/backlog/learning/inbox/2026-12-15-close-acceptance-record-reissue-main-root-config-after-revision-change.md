---
id: 2026-12-15-close-acceptance-record-reissue-main-root-config-after-revision-change
created_at: 2026-12-15T23:17:00+09:00
source: orchestrator の case-close 実行（Root Case #4461。PR #4463、merge commit 785cd961c。issue_close の revision 不一致での拒否と再発行実行)
status: unreviewed
---

# 機械工程の後に Issue revision が進んだ場合は、merge 済み main root 構成で pre-merge 機械工程を再実行して終了判定記録を再発行できる

- **問題事象**: 終了判定記録（`.agentdev/close-acceptance/issue-{N}.json`）は機械工程の実行時点の Issue revision を対象とする。機械工程の後に Issue 本文の更新や完了記録コメントの投稿を行うと Issue revision が進み、issue_close が「reusing a past acceptance result is refused」として fail-closed で拒否される（kind: verification-incomplete、retryable false）
- **発生局面**: case-close（Root Case #4461）。pre-merge 機械工程（revision 2026-12-15T12:29:15Z）から squash merge と post-merge 機械工程を経て、Issue 本文の更新（13:53:09Z）と完了記録コメントの投稿（13:54:03Z）を行った後に issue_close が拒否された
- **検知方法**: agentdev_gh issue_close の failure detail（record targets revision 2026-12-15T12:29:15Z, current 2026-12-15T13:54:03Z）
- **根本原因**: 記録の発行は pre-merge phase だけで行われ（post-merge phase は記録を書かない）、クローズ前の GitHub への書き込みはすべて revision を進める。既存の学び `2026-12-03-transcription-comment-after-issue-close-to-avoid-targetrevision-mismatch.md` の順序制約に反していた
- **自律対応内容**: worktree と branch を回収済みだったため、merge 済みの main HEAD 785cd961c を対象に pre-merge 機械工程を再実行した。tree が PR head 9ec4bc81f と同一であることを `git rev-parse HEAD^{tree}` で確認したうえで、入力を worktreeRoot = repoRoot（main working tree 構成）、branch = main、変更面は `git diff --name-only 785cd961c~1..785cd961c`（存続 117 件）から導出した。mergeable-polling は PR state = MERGED で merge 前提の成立として扱われる。main root で実行できるため配布依存境界 link profile を gate に追加した（16 gate）。結果は exit 0・全 step pass・全 gate exit 0・traceability check pass=12 fail=0、記録は revision 2026-12-15T14:04:22Z に対して accepted となり、issue_close が完了として受理された
- **ユーザー確認有無**: なし（オーケストレーターの自律解決として報告）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: (1) 機械工程の受領後は issue_close まで Issue への書き込み（本文・コメント・ラベル）を行わない。完了記録コメントはクローズ後に投稿する。(2) revision が進んだ場合は、merge 済みなら worktree の再作成は不要で、main root 構成（worktreeRoot == repoRoot・branch main・PR は MERGED）で pre-merge 機械工程を再実行して記録を再発行できる。main root には 4 配布スキルの scripts に node_modules（typescript）が必要。main root の integrity scripts 配下に事前既存の node_modules があっても cli.ts 全量は exit 0 だった（OK 21 / NG 0）。検証エンジン試験は main root で 1024 pass / 0 fail（worktree 実行時は 1031 tests / 1029 pass / 2 skip。件数差の内訳は未特定）
- **再発条件**: 機械工程の受領後に Issue 本文・コメント・ラベルを変更してから issue_close を呼ぶ場合
- **予防策候補**: case-close 手順の順序を「Issue 本文の完了状態への更新と完了記録コメントの投稿をクローズ後に配置する（機械工程から issue_close の間は書き込まない）」として明記する。comment_update の入力契約に number フィールドがない（commentId と本文のみ）点も手順に記載する
- **想定反映先**: case-close workflow（qg4-and-closing-steps.md のクローズ手順）、agentdev-issue-management の Comment 規律
- **関連**: `2026-12-03-transcription-comment-after-issue-close-to-avoid-targetrevision-mismatch.md`、`2026-12-06-case-close-root-case-main-only-acceptance-condition-procedure.md`、Root Case #4461（完了記録コメント 7737291114）
- **タグ**: `#case-close` `#targetRevision` `#終了判定記録` `#main-root構成`
