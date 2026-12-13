---
id: 2026-12-14-worktree-bun-install-pollutes-integrity-scan
created_at: 2026-12-14T06:20:00+09:00
source: case-close for Issue 4451 の検証実行（PR #4454・worktree 4451-refactor での checker 実行時に実際に発生し回復した体験）
status: unreviewed
---

worktree 内の scripts ディレクトリで `bun install --frozen-lockfile` を前置すると、canonical 側（src/common/skills/repo-agentdev-integrity/scripts/）に node_modules が実在し、全量整合性 checker（cli.ts）の copy projection 一致検査（IR-016）が「canonical に存在し投影にない」違反を大量検出する（OK 22 / NG 1 に悪化。走査件数も変動）。依存が不要な checker・テスト実行では node_modules を作らずに実行し、作成してしまった場合は検査前に削除して再実行するのが正しい手順。

観点: worktree での検証依存整備を指示する brief・手順は、「bun install を前置する」だけでなく「全量整合性 checker や配布境界 checker の実行前に canonical ツリーへ node_modules を残さない」ことを明記するかの整理候補。bun は TypeScript を native 実行するため本リポジトリの checker・bun test は node_modules 不要で動作する（pre-push gate は node_modules なしで 1109 tests を通過）。
