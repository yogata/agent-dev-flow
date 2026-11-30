---
id: 2026-11-30-squash-merge-verification-checklist
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt 06:56:24・08:10:05・08:39:56 の merge verified 記録)
status: unreviewed
---

# squash merge 後の確認項目 (親・tree・ファイル集合・auto-close 0・branch 削除・host 同期)

- **問題事象**: squash merge は origin/main への commit 追加であり、branch 状態・host の同期状態・auto-close の誤発火と乖離し得る。merge 後の確認を省略すると merge の実効性の不備が残る。
- **発生局面**: case-close (STEP-4 squash merge / STEP-5 マージ後検証)
- **検知方法**: merge verified 手続きの実施 (Wave-2 の 3 PR すべてで実施)
- **根本原因**: squash merge の実効性は複数の独立した状態 (親・tree・branch・host) から構成されるため、項目化した確認が必要
- **自律対応内容**: 確認項目: (1) squash commit の親、(2) tree が PR head の tree と同一、(3) 差分ファイル集合が PR と一致、(4) 自動クローズキーワード 0 件、(5) リモート branch の自動削除、(6) host の ff 同期。3 PR すべてで確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 機械 merge の後確認を checklist 化して手順に固定する
- **再発条件**: squash merge 実行後の検証を省略した場合
- **予防策候補**: case-close の機械手順に merge verified checklist を明文化する
- **想定反映先**: case-close workflow (STEP-4/5)
- **関連**: なし
- **タグ**: `#git` `#squash-merge` `#検証`
