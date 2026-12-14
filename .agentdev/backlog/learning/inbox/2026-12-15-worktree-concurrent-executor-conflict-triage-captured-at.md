---
id: 2026-12-15-worktree-concurrent-executor-conflict-triage-captured-at
created_at: 2026-12-15T05:25:30+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-3 report「Findings / Capture候補」由来)
status: unreviewed
---

# 同一 worktree に複数実行主体が並行した場合の競合切り分けは検証証跡の capturedAt と path 限定 commit の show --stat 確認で行う（前提崩れは所有ファイル内の追い commit と HEAD 再実測で確定する）

- **問題事象**: 同一 worktree で複数の実行主体が並行し、検証実行と commit の間に working tree が変化した（16:47:40 の pass 実績と 16:52:31 の fail 実測の対比が診断の根拠になった）
- **発生局面**: case-run の並行委譲（PR #4460）
- **検知方法**: 検証証跡の capturedAt と path 限定 commit の `show --stat` 確認
- **根本原因**: 並行変更が自分の成果物の前提（sidecar が参照するファイルの存在）を崩すと、検証時点と commit 時点で結果が変わる
- **自律対応内容**: 自分の所有ファイル内で追い commit により前提の付け替え（sidecar の参照先を統合先テストへ変更。commit `6df1957f9`）を行い、HEAD 状態での再実測で整合を確定した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 並行実行が前提を崩した場合の切り分けは時刻（capturedAt）とコミット内容（show --stat）の対比が根拠になる。他人の成果物を直接修正せず自分の所有ファイル内で追い commit する
- **再発条件**: 同一 worktree に複数の実行主体が並行して検証と commit を行う場合
- **予防策候補**: 前提が崩れたら自分の所有ファイル内で追い commit で前提を付け替え、HEAD 状態での再実測で整合を確定する手順を明記する
- **想定反映先**: case-run 並行委譲の手順、traceability sidecar 参照先の保守手順
- **関連**: PR #4460、Root Case #4458（DEL-4458-3 report、commit `6df1957f9`）
- **タグ**: `#並行実行` `#競合切り分け` `#capturedAt` `#sidecar`
