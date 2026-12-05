---
id: 2026-12-05-case-ready-worktree-src-node-modules-junction-ir016
created_at: 2026-12-05T12:36:00+09:00
source: case-ready capture (Root Case #4377 の case-ready STEP-1)
status: unreviewed
---

# worktree の src 側 repo-agentdev-integrity/scripts/node_modules への junction は全量整合性検査の IR-016 を NG にする

- **問題事象**: bun test の依存整備として main 側 node_modules への junction を worktree の `src/common/skills/repo-agentdev-integrity/scripts/node_modules` と `src/common/skills/agentdev-project-extensions/scripts/node_modules` に作成した状態で `cli.ts --root <worktree>` (全量) を実行すると、IR-016 (canonical source → copy projection) が node_modules 配下のファイルを比較対象にして NG を大量に出し、終了コード 1 となった (OK 22 / NG 1)。baseline: 対象 653fbaa00 (definition/issue-4377)、2026-12-05T03:28Z、`bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root C:/Users/ogatay/work/agent-dev-flow/.worktrees/4377-definition` (走査 1299 件、ルール 22 件)
- **発生局面**: 実装 (case-ready STEP-1 品質検査、pre-push 相当 3 検査の worktree での実行)
- **検知方法**: 全量整合性の stdout の違反詳細がすべて node_modules 配下であることを読み、設計PR 本文の同一 HEAD の証跡 (ok 23 / violations 0) と突合した
- **根本原因**: 依存整備の正規手段 (main 側 node_modules への junction) の張り先が reference では「配置先配下の worktree 実体」と述べられ、src 側と .opencode 側の区別がない。src 側に張ると IR-016 の比較対象に gitignore 領域が現れる
- **自律対応内容**: bun test (1184 pass / 2 skip / 0 fail) の実行後に src 側の repo-agentdev-integrity の junction を外して (node fs.rmdirSync) 全量整合性を再実行し、OK 23 / NG 0 / Warning 0 / Error 0 を確認した。NG ありの 1 回目は実行形態由来の証跡として保存した。検証後に残りの junction も削除した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree で依存整備後に整合性検査を含む gate を実行する工程 (case-run の QG-4、case-close) 全般で同じことが起きる
- **再発条件**: worktree の src 側 scripts ディレクトリに node_modules の junction または bun install 済み node_modules がある状態で全量整合性検査を実行した場合
- **予防策候補**: reference に張り先 (.opencode 側 copy 投影、または整合性検査前に src 側 junction を外す手順) を明記する。IR-016 の比較対象から node_modules を除外する
- **想定反映先**: agentdev-git-worktree references/worktree-bun-test-environment.md、agentdev-quality-gates references/qg-4-full-suite-cwd-split.md (依存パッケージ前置)、repo-agentdev-integrity の IR-016
- **関連**: Root Case #4377、設計PR #4378、`.agentdev/tmp/4377/quality-check-integrity-full-stdout.txt` (NG あり)、`.agentdev/tmp/4377/quality-check-integrity-full-clean-stdout.txt` (NG 0)
- **タグ**: `#case-ready` `#worktree` `#check-integrity` `#IR-016`
