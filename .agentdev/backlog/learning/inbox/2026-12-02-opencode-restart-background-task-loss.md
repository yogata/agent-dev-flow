---
id: 2026-12-02-opencode-restart-background-task-loss
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の learning 候補。root 25 最終報告)
status: unreviewed
---

# OpenCode サーバー再起動で background task の参照が失われ完了通知が来ない

- **問題事象**: OpenCode サーバー再起動 (2026-12-02 15:56) で background task の参照が失われる (Task not found・404)。親セッションは完了通知を待ち続けたまま停止する
- **発生局面**: 実行 / case-run の回復委譲 (DEL-4302-3) 実行中
- **検知方法**: セッション稼働状況の監視 (親が待機中に委譲子が不在・task 参照 404)
- **根本原因**: background task の参照がサーバーの in-memory 状態に依存しており、再起動で消失する
- **自律対応内容**: 監督が停滞を検知し、事実 (サーバー再起動・子の消失・worktree の残存) を添えた継続指示で親を再開させた。並行の Epic #4244 のセッションも同じ再起動で子を失い、機械工程を自前で実行して回復した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲成果物は worktree の未コミット状態に置かず commit・run-gate の証跡など恒久状態に置くと、消失後も回復できる
- **再発条件**: OpenCode サーバーの再起動・高負荷停止
- **予防策候補**: 委譲途中の成果物の恒久化 (途中 commit) と、監視側での「ルートも子も不在」停滞判定
- **想定反映先**: 委譲と監視の運用手順
- **関連**: Issue #4302、PR #4332、Epic #4244
- **タグ**: `#opencode` `#background-task` `#restart` `#recovery`
