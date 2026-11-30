---
id: 2026-11-30-pr-update-title-param-overwrites
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。Issue #4268 検証証拠コメント 7269871689 (merge 前置に title 復元を記録)、fix-4268/REPORT.md 注記 2、launch-log.txt 12:28:10)
status: unreviewed
---

# agentdev_gh の pr_update は title を指定すると PR タイトルがその値へ変更されるため、title を指定しないか事前取得した現行 title を渡す

- **問題事象**: #4268 の差し戻し (DEL-4268-2) で実行担当が pr_update で本文だけを更新する目的で title を指定し (事前取得なし)、PR #4285 のタイトルが「fix(supervisor-bridge): 自己開発用認証補助の要否評価と値保全境界の是正 (Refs #4268)」から別の値 (feat(...) 系) へ変更された。実行担当自身は読み戻した現行 title と指定値の一致しか確認しておらず、変更前 title との差異は機械検証できていなかった。取りまとめが検出して元のタイトルへ戻してから merge した
- **発生局面**: case-close (差し戻し DEL-4268-2 の PR 本文更新)
- **検知方法**: 取りまとめの PR 状態確認と merge 前置記録 (検証証拠コメント、V5 再検証レポートの「F2 が誤って変更したタイトルは取りまとめが元へ戻した状態」の記述)
- **根本原因**: pr_update に title を渡すと明示更新として扱われる。指定値が現行 title と同一であることの保証がなかった
- **自律対応内容**: 取りまとめが元のタイトルへ戻した (agentdev_gh pr_update)。merge 前置の記録に title 復元を明記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: pr_update は title を指定しないか、事前取得した現行 title を渡す。更新後はタイトルを確認する (body だけでなく title も読み戻し検証に含める)
- **再発条件**: pr_update で title パラメータを渡した場合 (とくに事前取得なしの指定)
- **予防策候補**: pr_update の利用規約に「title 省略 (body のみ更新)」を明記する。実行担当への委譲書に title 更新の禁止または事前取得必須を書く
- **想定反映先**: agentdev-issue-management (PR 更新手順の VERIFY)、case-close の差し戻し手順
- **関連**: Issue #4268 検証証拠コメント 7269871689、fix-4268/REPORT.md 注記 2、launch-log.txt 12:28:10、2026-11-24-large-body-transcription-readback-hash.md (読み戻し検証の既存学び)
- **タグ**: `#PR更新` `#agentdev-gh` `#読み戻し`
