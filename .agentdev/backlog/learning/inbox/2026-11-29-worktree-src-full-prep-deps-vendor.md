id: 2026-11-29-worktree-src-full-prep-deps-vendor
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4279 本文 Findings/learning・case-run DEL-4256-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
worktree で src 全量テストを実行する前提整備: package 単位の依存復元と textlint-guard vendor 生成が必要
**問題事象**: worktree（.worktrees/4256-feature）で `bun test ././src/` を実行すると、依存未復元 package（zod 等の外部依存を持つ scripts・plugin）と textlint-guard の vendor 未生成により、環境依存 fail が大量発生する（実測 79 fail / 4055 件中・2026-11-29 case-close 再現。case-run では 82 fail + 1 error）。
- **発生局面**: QG-4 checker 実測・機械工程 full suite gate（worktree 実行・2026-11-28〜29）
**検知方法**: src 全量の fail 明細（Cannot find / vendor ENOENT）
**根本原因**: gitignore 対象の node_modules・vendor が worktree に伝播しない worktree 構造的制約。host root は bun auto-install が効くが、worktree でも auto-install は機能するため、実際の fail は vendor 未生成（生成物を import する plugin 試験）と一部 package の解決境界に集中する。
- **自律対応内容**: 正規整備手段（qg-4 契約の対象ディレクトリ集合: package 単位 `bun install --frozen-lockfile`＋textlint-guard で `bun install && bun run build:engine`、README 導入手順どおり）を適用して 4024 pass / 0 fail を確認。検証後に IR-016 を拾う node_modules は回収（別学び参照）。
- **ユーザー確認有無**: なし（取りまとめ判断 7249551329 の TEMP/TMP 既定値許可と同一方向）
**Decision/REQ/spec影響**: なし（既存手順の適用）
- **横展開観点**: worktree で full suite を回す全工程（case-run STEP-S5・case-close STEP-3/機械工程）に共通の前置。
- **再発条件**: worktree 新規作成直後・vendor 回収後の src 全量実行。
- **予防策候補**: worktree 作成直後の依存・vendor 整備を workflow 手順の前置として明文化（worktree 構造的制約 Knowledge との統合候補）。
- **想定反映先**: `agentdev-git-worktree` references（worktree 構造的制約）、qg-4 依存パッケージ前置の手順接続
**関連**: `.agentdev/backlog/learning/inbox/2026-11-23-worktree-machine-step-gate-zod-resolution.md`（隣接）、`.agentdev/backlog/learning/inbox/2026-11-23-textlint-vendor-worktree-unpropagation.md`（同主題の先行記録・本件は実測の追認）
**タグ**: `#worktree` `#vendor` `#bun` `#full-suite` `#依存整備`
