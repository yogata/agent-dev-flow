---
id: 2026-12-03-worktree-dependency-prerequisites-bun-install-and-byproduct-cleanup
created_at: 2026-12-03T06:05:00+09:00
source: case-close capture (CC-4274-A: Issue #4274 / PR #4345 本文 Findings C-7 + IR-016 投影差分の実観測)
status: unreviewed
---

# worktree 検証の依存前置は対象 package 単位の bun install が必須。加えて install 副産物は cli.ts 全量・IR-016 の前に canonical とコピー投影の双方から清掃する

- **問題事象**: worktree では gitignore 対象の依存（agentdev-project-extensions scripts の zod、repo-agentdev-integrity scripts の typescript/@types 系、textlint plugin の vendor）が未伝播で、bun install 前置なしに integrity suite・`bun test ./src/`・plugin テストが依存解決失敗で fail し得る。さらに install 副産物（node_modules・gitignored bun.lock）を清掃せず cli.ts 全量を実行すると、`.opencode` 側コピー投影と canonical の差分で IR-016 が大量 NG を出す（canonical のみ清掃すると差分が逆転）
- **発生局面**: 実装（worktree 検証ゲート）、case-close 機械工程
- **検知方法**: bun test の依存解決失敗、cli.ts full の IR-016 NG 嵐（1 回目 exit 1 → 清掃後 exit 0）
- **根本原因**: worktree は git 管理対象のみ伝播する構造的制約。IR-016 は .opencode コピー投影と canonical の実体差分を検査するため、install 副産物の残し方・消し方の非対称がそのまま検出違反になる
- **自律対応内容**: 対象 package 単位の bun install（--frozen-lockfile 相当・tracked 変更 0 を git status で確認）、実行後は node_modules と gitignored bun.lock を canonical と `.opencode` 投影の双方から削除して cli.ts を再実行し OK 24 / NG 0 を再証明。tracked lockfile（trusted-distribution-gate/bun.lock）は git ls-files で追跡確認のうえ保持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（worktree 構造的制約の既存契約に従う実例の追加）
- **横展開観点**: worktree 検証の前置（package 単位 bun install）と後置（副産物の双方清掃 → IR 再実行）を手順として順序どおり行う
- **再発条件**: 新規 worktree での検証、IR 系 checker 実行前の canonical/projection 片側だけの清掃
- **予防策候補**: worktree 検証手順の前置・後置チェックリスト化
- **想定反映先**: agentdev-git-worktree の worktree 構造的制約、checker 実行契約の運用実例
- **関連**: Issue #4274 完了記録コメント 7357909367、退避 `cli-full.log`（1 回目 IR-016 NG）と `cli-full2.log`（清掃後 OK 24 / NG 0）
- **タグ**: `#worktree` `#bun-install` `#IR-016` `#依存伝播`
