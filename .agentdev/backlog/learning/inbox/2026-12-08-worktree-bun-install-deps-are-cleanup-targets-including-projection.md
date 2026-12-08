---
id: 2026-12-08-worktree-bun-install-deps-are-cleanup-targets-including-projection
created_at: 2026-12-08T16:46:33+09:00
source: case-close capture (PR #4407 の Findings/learning。Epic #4389 Wave 2 #4403。同型観測を PR #4405 の Findings/learning #4395 から統合)
status: unreviewed
---

# worktree・投影領域への bun install は IR-016 を違反化させ、掃除対象に投影側整備物を含める必要がある

- **問題事象**: worktree 検証で自前 `bun install` した投影 node_modules/bun.lock が IR-016 (stale projection) を一時発生させる。#4395 側の観測では全 scripts ディレクトリへの一括 bun install が src 側 repo-agentdev-integrity に node_modules を生やし、投影比較 (IR-016) を違反化させた。remove 前退避ファイル掃除の対象は `.agentdev/tmp/` に加え、投影側の依存整備物 (node_modules・bun.lock 等 gitignore 対象の整備実体) も含める必要がある
- **発生局面**: PR #4407 (#4403) の case-run 検証 (worktree 内 bun install → IR-016 一時発生 → 除去後再実行)。PR #4405 (#4395) の case-run 検証 (full suite 実行のための依存整備)
- **検知方法**: self-sync check (IR-016 違反の検出) と pre-push 再実行
- **根本原因**: 依存整備が main root の投影鮮度検査の前提を変える (整備実体の追跡状態が投影鮮度に干渉する)。#4395 分: フル suite 実行に必要だった外部依存は project-extensions scripts のみであり、全ディレクトリへの一括整備は不要だった
- **自律対応内容**: 除去済み (PR 本文「逸脱・補足記録」に実例として記録)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし (既存の worktree-cleanup「remove 前退避ファイル掃除」規則の適用範囲の学び)
- **横展開観点**: worktree で bun install 等の整備をした場合、STEP-6 の掃除手順は `.agentdev/tmp/` + node_modules/vendor 等の整備物を明示パスで列挙・削除する。依存導入は必要になったディレクトリに限定する
- **再発条件**: worktree・投影領域での bun install・vendor 整備を伴う検証を case-run が行い、掃除をせず worktree remove に進んだ場合。全ディレクトリへの一括依存整備
- **予防策候補**: worktree 検証手順に「整備した依存実体の列挙と掃除」を前置チェックとして明記する。依存導入の最小化 (必要になったディレクトリ限定) を検証手順に明文化する
- **想定反映先**: learning-promote workflow、worktree bun test 環境前提の Design・references
- **関連**: #4403・PR #4407、#4395・PR #4405、worktree-operations.md「remove 前退避ファイル掃除」節
- **タグ**: `#worktree` `#bun-install` `#ir-016` `#cleanup`
