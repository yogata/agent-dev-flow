---
id: 2026-12-06-case-close-merge-only-acceptance-condition-blocks-premerge-close
created_at: 2026-12-06T00:21:46+09:00
source: case-close capture (Root Case #4377 の case-close STEP-5 で観測した逸脱)
status: unreviewed
---

# merge 後の main でのみ検証できる完了条件がある Case で、merge 前の完了判定工程が close を許可しなくなる構造

- **課題**: 完了条件に merge 後の main でのみ検証できる項目がある Case では、case-close の merge 前の完了判定工程 (close_mechanical_steps.ts の phase pre-merge) が必ず close 不許可となり、workflow の手順に merge を先行させる正規経路がない。Root Case 単独 (親 Epic なし) の構成で merge 後に main で判定工程を再実行する経路は、Epic 最終 close 構成 (worktreeRoot == main root、対象 PR は merge 済み) として機械工程の側には用意されているが、手順の本文に Root Case 単独への適用として明文でない
- **期待する処分**: 次のいずれかを判断する。(a) case-ready の完了条件の作成規則で、merge 後のみ検証できる項目を完了条件に入れる場合の取り扱い (検証タイミングの明記、別扱いなど) を定める。(b) case-close に merge 後の main での判定工程の再実行を正規経路として明記する
- **出典**: Root Case #4377 の case-close (STEP-5)。Issue #4377 の検証証拠の記録コメント 7439967192 と対応記録コメント 7439974436
- **実証根拠**: AC-009 (配布・投影・文書の同期) の検証方法と合格条件は、ローカル投影 `.agents/skills/` の junction の列挙と、main での self-sync の apply 後の -Mode check (廃止 15 スキルの orphaned junction の除去) を含む。merge 前の判定工程 (2026-12-05 23:01:51 - 23:08:44 JST、検証ヘッド `65dbbb6d8`) は 12 step 中 pass 11、fail 1 (final-acceptance-evaluation、AC-009 の 1 条件) で isCloseOperationPermitted は false だった。PR #4379 の merge は利用者承認 (2026-12-05 20:44) に基づいて先行した。merge 後に main root で判定工程を再実行し (worktreeRoot == repoRoot、branch main)、permitted=true と終了判定記録 accepted=true (targetRevision 2026-12-05T15:01:46Z) を生成して Issue を閉じた
- **関連**: learning `2026-11-29-mechanical-generate-indexes-dryrun-date-drift.md` (isCloseOperationPermitted を扱う既存の学び)。intake `2026-12-05-main-checkout-copy-projection-junction-divergence.md` (merge 後の main の投影に関する既存の記録)
