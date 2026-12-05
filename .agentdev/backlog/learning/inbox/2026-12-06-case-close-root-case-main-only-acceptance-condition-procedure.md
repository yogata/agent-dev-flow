---
id: 2026-12-06-case-close-root-case-main-only-acceptance-condition-procedure
created_at: 2026-12-06T00:33:40+09:00
source: case-close capture (Root Case #4377 の case-close STEP-5・STEP-6 の実施方法の記録)
status: unreviewed
---

# merge 後の main でのみ検証できる完了条件を持つ Root Case 単独構成の case-close は、承認を根拠に merge を先行させ、merge 後に main root で完了判定工程を再実行して閉じる

- **問題事象**: 完了条件 AC-009 (ローカル投影の junction の同期など main でのみ検証できる項目を含む) のため、merge 前の完了判定工程 (`close_mechanical_steps.ts` の phase pre-merge) が close を許可しない (12 step 中 fail 1、`isCloseOperationPermitted` は false)。親 Epic のない Root Case 単独の構成では、merge 後に判定工程を再実行する手順が本文にない
- **発生局面**: case-close (Root Case #4377、Phase 2b。worktree で実装し PR #4379 を squash merge)
- **検知方法**: merge 前の判定工程の報告 (final-acceptance-evaluation の fail と blockingUnmet に AC-009 の条件 ID)
- **根本原因**: 完了条件の検証タイミング (merge 後の main) と、判定工程の想定実行位置 (merge 前・worktree) が一致しない。Epic 最終 close 構成 (worktreeRoot == main root、対象 PR は merge 済み) と同じ機械工程の構成で対応できるが、Root Case 単独への適用が明文でない
- **自律対応内容**: 次の順序で実施して閉じた。(1) merge の先行は利用者承認 (出所・日時・文言を証跡へ記録) を根拠とし、merge 直後に停止して監督による main の確認を待つ。(2) 完了記録コメントと対応記録コメントを投稿し、Issue 本文を更新して、行単位の読み戻し比較で差分 0 を確認する。(3) 本文更新直後の `issue_read` の updatedAt を `issueUpdatedAt` に渡し、機械工程入力を worktreeRoot == repoRoot、branch main に組み替えて、phase pre-merge を main root で実行する (mergeable-polling は PR の state が MERGED で前提成立。AC-009 は main での検証結果で pass にする)。permitted=true と終了判定記録 accepted=true の生成を確認する。(4) 直後に `issue_close` を実行する (記録の targetRevision と Issue の updatedAt が一致している間に閉じる)。(5) phase post-merge の reclamation は CLI runner が deleteFile を持たないため fail-closed の報告になる。終了判定記録は case-close の scripts/README.md の手動回収経路 (実在確認、証拠退避、明示パス削除、不存在確認) で回収し、回収前の内容の転記は close 後に完了記録コメントへ `comment_update` で追記する (`comment_update` は commentId と body のみを渡す。number を含めると invalid-input で拒否され、副作用は発生しない)。(6) Capture の inbox への配置は判定工程の後に行う (判定工程の契約状態残存検査は repoRoot 全体の未追跡ファイルを検査するため、未コミットの Capture が検出され得る)。Capture は main の作業ツリーで新規 branch を切り、明示パスで commit し、pre-push hook を通して push し、PR を squash merge して main を `git pull --ff-only` で同期する (先例 PR #4376、PR #4380)
- **ユーザー確認有無**: あり (merge の先行と監督による main 確認の順序、2026-12-05 20:44。根拠の記録は Issue #4377 の検証証拠コメント 7439967192)
- **Decision/REQ/spec影響**: なし (手順の明文化は intake として起票)
- **横展開観点**: ローカル投影の junction の同期、main での self-sync など、merge 後の main でのみ検証できる項目を完了条件に含む Case で再現する。merge を先行させる根拠 (利用者承認) がないままこの順序を使わない
- **再発条件**: merge 後の main でのみ検証できる完了条件を含む Root Case を case-close で閉じる場合
- **予防策候補**: intake `2026-12-06-case-close-merge-only-acceptance-condition-blocks-premerge-close.md` (case-close の手順または case-ready の完了条件の作成規則での明確化)
- **想定反映先**: case-close workflow (`references/step5-issue-close.md`)、case-ready (完了条件の作成規則)
- **関連**: learning `2026-12-03-transcription-comment-after-issue-close-to-avoid-targetrevision-mismatch.md` (転記を含む記録コメントは close 後)、learning `2026-12-03-epic-close-mechanical-fresh-worktree-junction-avoid-untracked-false-positive.md` (Epic 最終 close 構成の機械工程)
- **タグ**: `#case-close` `#完了判定工程` `#main-root` `#squash-merge`
