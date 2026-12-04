---
id: 2026-12-04-bun-e-relative-paths-resolve-against-cwd
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4361 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# bun -e（bun eval）の相対パス import・指定は実行 cwd 基準で解決される

- **問題事象**: worktree root を cwd に `.worktrees/{N}-feature` を相対指定しても兄弟 worktree は解決されない（兄弟はメインリポジトリの .worktrees/ 配下に存在し、自 worktree 直下には存在しないため）
- **発生局面**: bun -e による検証補助スクリプト実行（兄弟 worktree の状態取得）
- **検知方法**: モジュール解決エラー・期待しないパスの観察
- **根本原因**: bun -e の相対パス解決は実行 cwd 基準であり、worktree 間の相対位置は自 worktree からは解決できない
- **自律対応内容**: 兄弟 worktree の状態取得はメインリポジトリ root 起点の絶対パス指定へ変更
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree をまたぐ参照は必ず絶対パス（またはメインリポジトリ root 起点の解決）で行う
- **再発条件**: bun -e・node -e 等のインライン実行で worktree 間参照を行う場合
- **予防策候補**: インライン実行内のパスは絶対パスに統一する規約化
- **想定反映先**: 検証補助スクリプトの手順・worktree 操作系 references
- **関連**: 2026-12-04-complex-inline-node-e-scripts-break-in-powershell-quoting.md（インライン実行クラス）
- **タグ**: `#bun-e` `#相対パス` `#worktree` `#cwd`
