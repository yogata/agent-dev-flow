---
id: 2026-12-26-case-close-4528-post-rebase-reverification-scope-range-diff-and-regates
created_at: 2026-12-26T23:36:00+09:00
source: case-close capture (子 Issue #4531〔Epic #4528 / RU-0357〕の統合前の rebase と再実行の観測から)
status: inbox
---

## 2026-12-26: 直列に統合する 2 件目以降の子は、rebase 後に独立検証をやり直さず range-diff と gate の再実行で補える (patch が同一の場合)

- **問題事象**: Wave 1 の子 #4531 (PR #4533) は、独立検証を head 467312a40 (base 6677f2b4d) で完了していたが、先に統合した子 #4530 (PR #4532) により main が 2ee7170b2 へ進み、マージ前の head が古い base のままになった。
- **発生局面**: case-auto 第 3 工程の 2 件目の子の統合前。
- **検知方法**: 1 件目の子のマージ後、2 件目の子の merge-base と origin/main の差分 (git merge-base、git diff --name-only) を確認した。
- **根本原因**: 並列単位を直列に統合するため (設計どおり。変更ファイルの交差は 0 件)。
- **自律対応内容**: main へ rebase し (衝突なし)、`git range-diff 6677f2b4d..467312a40 origin/main..HEAD` が `=` (同一 patch) であることと diff の一致 (4 ファイル、99 行) を確認して push した。rebase 後の head 3db4018eb で、完了条件 5 の検証方法に列挙した検査 (pre-push の Step 1 と Step 2、配布依存境界 gate、targeted docs guard、トレーサビリティ検査) を再実行し、すべて終了コード 0 を確認した。独立検証の実施済み head と rebase 後の head の関係、再実行の結果は PR #4533 のコメントと Issue #4531 の完了記録コメントに記載した。独立検証担当への再検証の委譲は行わなかった。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: rebase が patch を変えないこと (range-diff が `=`、diff が一致) を証明できれば、独立検証の対象 (patch の内容) は不変であり、base の移動による影響は gate の再実行で確かめられる。検証済み head と rebase 後 head の両方を記録に残す。range-diff が `=` でない場合は独立検証をやり直す。
- **再発条件**: 並列単位を直列に統合し、2 件目以降の head の base が進む場合。
- **予防策候補**: agentdev-workflow-case-close の references の Wave 内の直列統合の手順に「rebase 後は range-diff と diff の一致を証拠として残し、子の完了条件が列挙する検査を再実行する。range-diff が `=` の場合は独立検証の再実行を省略できる」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-close` skill の references/epic-wave-close.md、`agentdev-workflow-case-run` skill の references/delegation-and-result.md
- **関連**: `2026-12-25-case-run-4508-serial-merge-needs-rebase-and-regates-per-child` (learning inbox。rebase と gate の再実行が必要な事例)、`2026-12-26-case-run-4522-delta-verification-starts-on-pushed-head-pr-body-reconciled-after` (learning inbox)
- **タグ**: `#case-close` `#rebase` `#integration` `#independent-verification`

---
