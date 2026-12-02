---
id: 2026-12-03-explicit-stage-before-cli-full-run-order
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」learning A-2)
status: unreviewed
---

# 新規ファイルを伴う変更では「明示パス stage → cli.ts 全量」の順序が正（検証一式 → stage の順序では untracked 検出にすり替えが生じる）

- **問題事象**: 新規 references/ ファイルを未 stage のまま `cli.ts` 全量を実行すると、REQ-010-084 の未追跡検出が NG になる。検証の一式を先に実行してから stage する順序では、未追跡残存の検出結果が実変更と無関係な順序依存で変わる
- **発生局面**: case-run（DEL-4273-1 中断側 → DEL-4273-2/3 回収側。Issue #4273 / PR #4342）
- **検知方法**: 中断側 handoff の手順案（検証一式 → stage）に対し、回収側の cli.ts 全量実行で untracked-residue NG として検出
- **根本原因**: cli.ts 全量の untracked 検出（REQ-010-084）は作業状態に依存するため、stage 前の実行では新規ファイルが「未追跡残存」として数えられる
- **自律対応内容**: 実行順序を「明示パス stage → cli.ts 全量」へ是正し、回収側の全検証をその順序で再実行して OK 24 / NG 0 / Error 0 を取得。この順序を PR 本文の実行記録へ明記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（実行順序の運用知見の記録まで）
- **横展開観点**: 機械工程や gate 実行の順序を設計するとき、git 作業状態に依存する検査（untracked 検出・鮮度検査）は「対象の確定（stage / commit）」の後段に置くのが安全。依存状態が前提の検査（bun install 後の suite）と逆の制約を持つ検査（IR-016 は node_modules 不在を要求）が同一 run 内で共存する場合は gate 順序と環境整備の分割を明示する
- **再発条件**: 新規ファイルを含む変更で cli.ts 全量や untracked 検出を伴う gate を実行する場合
- **予防策候補**: case-run / case-close の gate 実行手順における「stage 確定 → 全量検査」の順序明記（既存の gate 順序契約との整合確認を含む）
- **想定反映先**: case-run workflow（gate 実行順序）、case-close 機械工程（close_mechanical_steps の gate 順序）
- **関連**: learning: 2026-11-29-verification-node-modules-ir016-reclaim-order.md（.agentdev/backlog/learning/inbox/、逆制約を持つ検査の共存）、Issue #4273 完了記録コメント 7354599025
- **タグ**: `#実行順序` `#untracked検出` `#cli-full` `#stage`
