---
id: 2026-11-30-rebase-push-force-with-lease-old-tip
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。launch-log.txt 13:24:56 (expected old tip 276918922)・13:51:35 (old tip 0980d4e27)、Issue #4254/#4268 検証証拠コメント)
status: unreviewed
---

# rebase 後の push は --force-with-lease=<branch>:<旧 tip> を使う (non-fast-forward 拒否を回避しつつ remote 更新を検知)

- **問題事象**: 先行 PR の merge により main が進んだ結果、#4254 と #4268 の branch を rebase したところ remote 履歴と分岐し (non-fast-forward)、通常 push は拒否される。bare force push は remote が動いていた場合の上書きリスクがある
- **発生局面**: case-close (rebase 後の push)
- **検知方法**: push 時の non-fast-forward 状況の確認 (merge-tree 競合なし・range-diff 同一の確認後に push)
- **根本原因**: rebase により commit を作り直した branch は remote 履歴と分岐する
- **自律対応内容**: #4254 は --force-with-lease (expected old tip 276918922)、#4268 は同 (old tip 0980d4e27) で push し、pre-push hook 通過後に成功した。remote が動いていたら失敗する安全な形式
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: rebase 後の push は --force-with-lease=<branch>:<旧 tip> を既定にする (bare --force は使わない)
- **再発条件**: 先行 merge により rebase した branch を push する場合
- **予防策候補**: push 手順に --force-with-lease と旧 tip の記録を含める
- **想定反映先**: case-close workflow (rebase → push 手順)
- **関連**: 2026-11-23-worktree-prepush-workaround-refspec-push.md、launch-log.txt 13:24:56・13:51:35、Issue #4254 検証証拠コメント 7269532468 (rebase 前置の記録)
- **タグ**: `#git` `#push` `#rebase`
