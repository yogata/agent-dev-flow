---
id: 2026-12-07-worktree-prepush-ir016-copy-projection-node-modules-junction-after-self-sync-apply
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# worktree で pre-push hook の全量整合性検査を通すには self-sync.ps1 -Mode apply の後に copy projection 側へ node_modules junction を張る

- **問題事象**: worktree で pre-push hook の全量整合性検査 (TS-005 (2)) を canonical 側 junction 2 個のみの状態で実行すると IR-016 で NG 1 件となり (exit 1 / OK 22 / NG 1。canonical の `node_modules` 配下が copy projection に存在しない)、copy projection 側 `.opencode/skills/repo-agentdev-integrity/scripts/node_modules` へ node_modules junction 1 件を追加して初めて exit 0 / OK 23 / NG 0 となった (検証 cwd は worktree root `.worktrees/4383-refactor`。環境修正でありコード変更ではない)
- **発生局面**: 検証（case-run #1、worktree での TS-005 pre-push 同等検査）
- **検知方法**: TS-005 (2) 全量整合性検査の対比実行 (`bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <worktree>`。canonical 側 junction 2 個のみ) で IR-016 の NG 1 件を検出 (基底 pregate C3 から継続)
- **根本原因**: worktree の copy projection に node_modules がなく、canonical と copy projection が同じ node_modules 実体を見る状態 (成立条件) が成立していない環境起因。`self-sync.ps1 -Mode apply` は copy projection を再構築するため junction は apply の後に張る必要がある
- **自律対応内容**: copy projection 側 `.opencode/skills/repo-agentdev-integrity/scripts/node_modules` から main リポジトリの `src/common/skills/repo-agentdev-integrity/scripts/node_modules` へ node_modules junction 1 件を追加した (IR-016 対応。環境修正でありコード変更ではなく git 管理外)。再実行手順では `self-sync.ps1 -Mode apply` の後に junction を張る順序とし、case-run #2 では case-run #1 で張った junction をそのまま使用した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: pre-push hook (全量整合性検査、IR-016) を worktree で通すには `self-sync.ps1 -Mode apply` の後に copy projection 側への node_modules junction が必要であり、canonical と copy が同じ実体を見る状態が成立条件である
- **再発条件**: worktree で `self-sync.ps1 -Mode apply` を実行した後に copy projection 側の node_modules junction を張り直さず、全量整合性検査 (IR-016) を実行する場合
- **予防策候補**: 再実行手順に apply 後の copy projection 側 node_modules junction 作成 (apply は copy projection を再構築するため apply の後に作る) を明記する
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、IR-016、TS-005 (2)、`scripts/self-sync.ps1`、`.opencode/skills/repo-agentdev-integrity/scripts/node_modules`
- **タグ**: `#worktree` `#ir016` `#pre-push` `#junction`
