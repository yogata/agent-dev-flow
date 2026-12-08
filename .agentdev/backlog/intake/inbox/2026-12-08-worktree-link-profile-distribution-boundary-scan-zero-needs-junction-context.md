---
id: 2026-12-08-worktree-link-profile-distribution-boundary-scan-zero-needs-junction-context
created_at: 2026-12-08T16:53:10+09:00
source: case-close capture (PR #4405 の Findings/intake。Epic #4389 Wave 2 #4395)
status: unreviewed
---

# worktree 環境では .opencode 側 link プロファイルの配布依存境界検査が scan 対象 0 件となり不成立

- **課題**: worktree 環境では `.opencode` 側 link プロファイルの配布依存境界検査が scan 対象 0 件となり不成立 (ジャンクションが伝播しないため)。検査義務として「ジャンクション伝播済み環境 (main root) での再実行」を含めるかの手順明確化候補
- **期待する変更**: 配布依存境界検査手順 (case-run STEP-S5・case-close STEP-3-1 / E4-1 周辺) に、worktree 実行時の link プロファイル不成立の扱いと main root 再実行の義務化・または既知環境差としての分類基準を明示する。所有判断による
- **出典・実証根拠**: PR #4405 検証差分 (worktree での link プロファイル scan 0 件・main root 再実行で成立の実測)、worktree-checker-execution.md (main root 実体 + --root 指定の既存手順)
- **スコープ注記**: Epic #4389 (Phase 3b-1) の対象外。本 Case では修正していない
- **関連**: #4395・PR #4405、#4403・PR #4407 (同系の worktree 環境差学び)
