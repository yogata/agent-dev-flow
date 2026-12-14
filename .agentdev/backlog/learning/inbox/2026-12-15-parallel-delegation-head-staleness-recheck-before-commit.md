---
id: 2026-12-15-parallel-delegation-head-staleness-recheck-before-commit
created_at: 2026-12-15T05:25:00+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-1 report §8 由来)
status: unreviewed
---

# 並行委譲の委譲プロンプトに埋め込んだ worktree HEAD 記載は実行時点で失効する（commit 前に git log / git status で再確認し path 限定 commit で自分の範囲のみを扱う）

- **問題事象**: 並行委譲は同一 worktree で逐次 commit するため、委譲プロンプトの worktree HEAD 記載（structured_context の 94a36fc86）は実行時点では失効していた（実行時点では DEL-4458-2 の commit `8c2c97e61` が HEAD）。記載どおりの状態を前提に commit・証跡記録をすると別委譲の成果物を巻き込む
- **発生局面**: case-run の並行委譲実行（PR #4460、Root Case #4458）
- **検知方法**: commit 前の `git log` で HEAD を確認した時点（プロンプト記載と実測の乖離）
- **根本原因**: 同一 worktree を複数の委譲単位が共有して逐次 commit する構成では、プロンプトへ埋め込んだ HEAD 値は参考値にすぎず、実行時点の実測値とは一致しない
- **自律対応内容**: commit 前に `git log` で HEAD と `git status` で他人の未コミット変更の有無を再確認し、path 限定 commit で自分の範囲のみを commit した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 同一 worktree を複数委譲で共有する実行全般。HEAD を前提値として参照する処理（commit・証跡の targetRevision 記録等）は実行時点での再確認を前置する
- **再発条件**: 並行委譲の実行主体が委譲プロンプト記載の HEAD を前提に commit・検証証跡記録を行う場合
- **予防策候補**: 委譲プロンプトの HEAD 記載は参考値と明示し、commit・証跡記録前に `git log` / `git status` の再確認を手順化する。path 限定 commit を原則とする
- **想定反映先**: case-run の委譲プロンプト様式、並行委譲の実行手順
- **関連**: PR #4460、Root Case #4458（DEL-4458-1 report §8）、learning: 2026-12-05-case-close-delegation-area-partition-zero-conflict.md（領域分割による競合予防・補完関係）
- **タグ**: `#並行委譲` `#HEAD失効` `#path限定commit`
