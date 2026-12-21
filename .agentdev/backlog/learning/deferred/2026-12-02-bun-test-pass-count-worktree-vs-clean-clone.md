---
id: 2026-12-02-bun-test-pass-count-worktree-vs-clean-clone
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0334 / Issue #4298。root 24 最終報告 2026-12-02。型検査 2 件は RU-0338 で修正済み)
status: deferred
moved_at: 2026-12-21
---

# bun test の pass 件数が worktree と clean clone で差が出る (fail は両環境 0)

- **問題事象**: 同一 commit の検査で、worktree 上では 1518 pass、隔離 clean clone では 1507 pass と pass 件数に差が出る (fail は両環境とも 0、files 39)。
- **発生局面**: 検証 / bun test (pre-push 相当の独立検証)
- **検知方法**: 同一 commit を 2 環境で実行して件数を突合
- **根本原因**: 未特定 (起因試験の切り分け未実施)。`.agentdev/tmp` 配下の状態に敏感なデータ駆動試験が試験を変えている可能性が残る
- **自律対応内容**: 件数差を記録し、fail 0 をもって検証は成立として先へ進めた
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 件数差が出る試験の特定と、環境状態への依存の除去
- **再発条件**: worktree と clean clone で同一試験を実行する場合
- **予防策候補**: 試験が `.agentdev/tmp` を読む場合 worktree 固有の状態に依存しないよう固定入力にする
- **想定反映先**: 該当試験の切り分け (未特定)
- **関連**: なし。baseline: Issue #4298 の close 検証 2026-12-02 (1518 対 1507)
- **タグ**: `#buntest` `#件数差` `#環境依存`
