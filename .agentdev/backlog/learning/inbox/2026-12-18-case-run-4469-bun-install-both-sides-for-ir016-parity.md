---
id: 2026-12-18-case-run-4469-bun-install-both-sides-for-ir016-parity
created_at: 2026-12-18T19:52:53+09:00
source: case-run capture (PR #4471 本文 Findings / learning。Wave 1 の全量整合性チェック初回 exit 1 の回復)
status: unreviewed
---

# worktree で依存整備が必要な場合は src 側と copy 投影側の両方に bun install を前置する

- **問題事象**: worktree で依存整備（bun install --frozen-lockfile）を src 側のみに前置すると、全量整合性チェックの IR-016 が node_modules の存在差を報告する（初回 exit 1）
- **発生局面**: case-run Wave 1（DEL-4469）の全量整合性チェック（worktree --root）
- **検知方法**: integrity-full の IR-016 違反（exit 1）
- **根本原因**: IR-016 は copy 投影（.opencode/skills/repo-*）と原本（src/common/skills/repo-*）の node_modules 存在を比較する。片側だけの作成は存在差として検出される
- **自律対応内容**: copy 投影側にも bun install --frozen-lockfile を前置して解消。worktree-bun-test-environment「対象ディレクトリ集合」がこの運用を既に規定していた（規定の先読み不足が発端）。再実行 exit 0
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 既存学習（2026-12-14-worktree-bun-install-pollutes-integrity-scan.md）は「依存不要なら作らない・作ったら削除」の観点。本学習は「依存が本当に必要な場合（typecheck の型解決など）は両側に前置する」の対偶。対象ディレクトリ集合の規定を先に読む
- **再発条件**: worktree で型解決を必要とする検査（typecheck 等）を実行する場合
- **予防策候補**: worktree での依存整備手順は src 側と copy 投影側の両方を明示する
- **想定反映先**: 特になし
- **関連**: Issue #4469、PR #4471、2026-12-14 の既存学習、`src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md`
- **タグ**: `#IR-016` `#worktree` `#bun`
