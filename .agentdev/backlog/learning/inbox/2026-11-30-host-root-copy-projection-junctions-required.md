---
id: 2026-11-30-host-root-copy-projection-junctions-required
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。case-close-4253/post-merge/REPORT.md §2・§6、launch-log.txt 13:23:34、Issue #4253/#4254/#4268 検証証拠コメントの所見)
status: unreviewed
---

# host root の copy 投影 (repo-agentdev-integrity) は .opencode/skills/agentdev-* の junction がないと起動できない。pre-push hook を通すには junction 整備済み cwd から git -C で push する

- **問題事象**: host root の copy 投影 (.opencode/skills/repo-agentdev-integrity) は rules/ir-067.ts と scripts/generate_indexes/markers.ts が ../../agentdev-artifact-validation/ を相対 import しており、.opencode/skills/agentdev-* の junction がなければ起動不能 (Cannot find module)。pre-push hook は REPO_ROOT=$(git rev-parse --show-toplevel) の copy 投影を使うため、host root を cwd とする push は hook の Step 1 で失敗する。ただし junction 依存は scripts/generate_indexes と rules/ 配下のモジュール解決に限り、trusted-distribution-gate は依存を持たず copy 投影でも起動可能。計測 baseline: 2026-11-30、main 69fec0ff3 / 2af42245c / a6c06f4e3 (host root での copy 投影実行のエラー実測)
- **発生局面**: case-close (マージ後検証 P1〜P3 の host root 実行、push の hook 通過)
- **検知方法**: host root での checker 実行の Cannot find module エラーと post-merge 検証レポート
- **根本原因**: copy 投影の相対 import が隣接投影 (.opencode/skills/agentdev-artifact-validation) を前提とする一方、host root では旧配置を作らない契約により .opencode/skills/agentdev-* の junction が配置されない
- **自律対応内容**: freshness/cli は host root では src 側原本で代替実行した。push は junction を整備した worktree を cwd とする git -C <worktree> push で実施し、hook が worktree の copy 投影を使って通過した (3 PR とも)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: host root を cwd とする push は hook Step 1 で失敗する前提で、junction 整備済み worktree からの git -C push を既定経路にする。host root での検証は src 側原本を使う
- **再発条件**: host root を cwd として git push する、または host root の copy 投影 checker を起動した場合
- **予防策候補**: copy 投影の旧配置の相対 import 2 件の解消 (intake に記録)。push 経路の運用規則化
- **想定反映先**: docs/knowledge (git push と hook の環境要件)、case-close workflow
- **関連**: 2026-11-21-worktree-prepush-junction-unpropagation.md、2026-11-24-worktree-local-skills-junction-prepush-gate.md、2026-11-30-worktree-dependency-junction-provisioning.md、2026-11-30-host-root-copy-projection-stale-imports.md (相対 import 2 件の intake、.agentdev/backlog/intake/inbox/)
- **タグ**: `#pre-push` `#copy投影` `#junction` `#worktree`
