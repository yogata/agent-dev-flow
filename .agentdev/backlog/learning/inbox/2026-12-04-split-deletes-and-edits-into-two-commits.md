---
id: 2026-12-04-split-deletes-and-edits-into-two-commits
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4365 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# 削除と編集が混在する commit は削除分（staged 済み）と編集分（明示パス add）の 2 コミットに分けるのが安全

- **問題事象**: 削除済みファイルは `git add -- &lt;path&gt;` に pathspec エラーを起こす（staged delete 済みなら commit は通る）
- **発生局面**: PR branch への削除型変更（テスト 24 ファイル削除等）と編集の混在 commit
- **検知方法**: git add の pathspec エラー出力
- **根本原因**: 削除は既に stage 済み（rm 済み）であり、add の pathspec として削除済みパスを渡すとエラーになる
- **自律対応内容**: 削除分（staged 済み）と編集分（明示パス add）を 2 コミットに分割
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 削除型変更を含む commit 構成は、削除と編集の分割を既定にする
- **再発条件**: ファイル削除と他ファイル編集を同一 commit にまとめる場合
- **予防策候補**: commit 手順に「削除分 → 編集分」の分割を明記する
- **想定反映先**: case-run の実装手順・commit 構成の参照（git-master / conventional-commits 運用）
- **関連**: 2026-12-04-deletion-type-changes-need-sidecar-follow-up-at-source.md（削除型変更の追随クラス）
- **タグ**: `#git` `#削除` `#pathspec` `#commit分割`
