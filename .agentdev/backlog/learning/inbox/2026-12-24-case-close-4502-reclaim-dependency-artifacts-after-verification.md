---
id: 2026-12-24-case-close-4502-reclaim-dependency-artifacts-after-verification
created_at: 2026-12-24T23:32:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: worktree で検証用の bun install を行う場合は検証後に依存整備物を明示パスで回収する

- **問題事象**: worktree で検証用の bun install を行う場合、検証後に依存整備物（node_modules・bun.lock）を明示パスで回収してから全量整合性検査を実行する必要がある。src 側・copy 側のいずれか一方だけの整備は IR-016 を違反として検出し、テストスイートの実行が src 側 scripts 配下へ node_modules を残すこともある（観測事象: follow-up fix 実行時、copy 側のみ整備で IR-016 643 件・テスト実行由来の src 側 node_modules でも IR-016 違反。両側回収後に NG 0 を確認）
- **発生局面**: case-run の follow-up fix（DEL-4502-2）の検証
- **検知方法**: 全量整合性検査の IR-016 違反件数（643 件）
- **根本原因**: 依存整備物の残存状態が copy 投影整合の突合に含まれる。片側だけの整備・回収は両側突合の不整合として検出される
- **自律対応内容**: 両側の node_modules・bun.lock を明示パスで回収し、回収後の clean 状態で全量整合性検査・配布境界 gate を再実行して exit 0 を確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 依存整備 → 検証 → 明示パス回収 → 全量整合性検査の順序を固定する。既存 entry（2026-12-24-case-close-4490-worktree-bun-install-node-modules-reclaim-before-push）と合わせ、整備対象は src 側・copy 側の両方
- **再発条件**: worktree で bun install を実行した後、回収せずに全量整合性検査を実行するとき
- **予防策候補**: 検証手順に回収ステップを組み込む。回収対象の明示パス（node_modules・bun.lock）を手順に列挙する
- **想定反映先**: `repo-agentdev-integrity` スキル、`agentdev-git-worktree`（worktree 構造的制約）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4502、PR #4505、既存 entry 2026-12-24-case-close-4490-worktree-bun-install-node-modules-reclaim-before-push、2026-12-24-case-close-4502-copy-projection-side-bun-install-for-ir016
- **タグ**: `#case-run` `#worktree` `#bun-install` `#IR-016` `#回収`

---
