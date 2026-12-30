---
id: 2026-12-30-case-close-4600-worktree-bun-install-modifies-bun-lock
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-run で、作業ツリーで bun install を実行すると bun.lock が変化し得ることの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: 作業ツリーで `bun install` を実行すると bun.lock が変化し得る。tracked 変更として残さず `git restore` で戻す

- **問題事象**: 作業ツリーで `bun install` を実行すると bun.lock が変化し得る（Epic #4600 の stage3 記録コメント 8206251017 の Findings）。本実行では残存なし。
- **発生局面**: 作業ツリーでの依存インストール（子 Issue の case-run で typecheck 等の依存を用意する場合）。
- **検知方法**: `git status --porcelain` で bun.lock の変更を検出。
- **根本原因**: 作業ツリーの package 環境で `bun install` が lock を再計算する。作業ツリーは gitignore 対象の node_modules を伝播しないため、依存を用意するために install を実行する局面がある。
- **自律対応内容**: 変化を検出した場合は `git restore` で戻し、残存なしを確認した。commit へ含めていない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する。
- **横展開観点**: 作業ツリーで `bun install` を実行するすべての子 Issue。
- **再発条件**: 作業ツリーで `bun install` を実行する場合。
- **予防策候補**: (1) 作業ツリーでの `bun install` 後に bun.lock の変化を確認し `git restore` で戻すことを手順へ明記する。(2) 何もしない（現行の対応で済む）。
- **想定反映先**: `agentdev-git-worktree` references（作業ツリーの構造的制約）、`agentdev-workflow-case-run` の検証手順。
- **関連**: learning `2026-12-26-case-close-4521-bun-autoinstall-strays-break-ir016`、learning `2026-12-28-case-close-4546-worktree-does-not-inherit-gitignored-node-modules`、Epic #4600 の stage3 記録コメント 8206251017。
- **タグ**: `#worktree` `#bun-install` `#bun-lock` `#case-run`
