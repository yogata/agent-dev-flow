---
id: 2026-12-11-prepush-push-unit-full-validation-align-before-push-same-worktree
created_at: 2026-12-11T00:41:00+09:00
source: case-close capture (PR #4418 の Findings/learning。Epic #4411 Wave-1 Issue #4413)
status: unreviewed
---

# pre-push 検証は push 単位の全量検査であり、依存整備・文言修正は push 前に同一 worktree で整合させておく

- **問題事象**: pre-push 検証はコミット単位でなく push 単位の全量検査のため、コミットをまたぐ依存整備・文言修正の不整合は push 時に一括で顕在化する
- **発生局面**: 実装（Epic #4411 Wave-1 Issue #4413 の case-run、pre-push 検証）
- **検知方法**: pre-push 検証での実観測（PR #4418 本文 Findings/learning の記録）
- **根本原因**: pre-push hook は push 対象コミット群に対して全量検査を実行するため、コミット単位では整合していても push 系列全体として不整合な状態が検出される
- **自律対応内容**: 依存整備・文言修正を push 前に同一 worktree で整合させ、本実行では 2 コミットで解消した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: pre-push ゲート下での作業では、中間コミット単位の完結性より push 時点の系列全体の整合を優先して整える
- **再発条件**: push 前の複数コミット間で依存整備・文言修正が未整合のまま push する場合
- **予防策候補**: push 前に同一 worktree で依存整備・文言修正を整合させてから push する手順を確認する
- **想定反映先**: agentdev-git-worktree の commit・sync 共通 git 手順（git-common-procedures）の注意書き候補
- **関連**: PR #4418、Issue #4413、Epic #4411
- **タグ**: `#pre-push` `#全量検査` `#worktree`
