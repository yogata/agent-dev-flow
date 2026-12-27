---
id: 2026-12-28-case-close-4546-worktree-does-not-inherit-gitignored-node-modules
created_at: 2026-12-28T02:00:00+09:00
source: case-close capture (Epic #4546 / RU-0359 の case-auto stage 4 の取りまとめでの観測から)
status: inbox
---

## 2026-12-28: git worktree は gitignore 対象の node_modules を伝播しないため依存を要する gate は worktree 側 junction 作成を前提にする

- **問題事象**: #4548（PR #4555）の case-close 機械工程の初回実行で、worktree 上の分割② `bun test ./src/` が終了コード 1 で fail し、機械工程の full-integrity-suite が fail（機械受理: `machine-acceptance-record-missing`・failedGateNames=["full-integrity-split-2"]）。main repo の `src/common/skills/agentdev-project-extensions/scripts/node_modules`（zod）は git 管理対象外のため worktree へ checkout されず、zod を import する scripts 配下の試験が module not found で fail した。
- **発生局面**: case-auto stage 4（case-close 機械工程）の worktree 上の gate 実行。
- **検知方法**: 機械工程報告の full-integrity-suite fail と failedGateNames で分割② を特定。fail 詳細の stderr は機械工程報告が保持しないため、worktree 上での直接実行により node_modules 不在（zod の module not found）と特定した。
- **根本原因**: git worktree は tracked ファイルのみを checkout する。gitignore 下の依存 install 状態（node_modules）は main 側にしか存在せず、worktree 側のスクリプト・試験から解決できない。
- **自律対応内容**: 5 worktree の同一パスへ main 側 node_modules への junction を作成して機械工程を冪等再実行し全 gate の pass を確認（分割② の直接実行も終了コード 0）。失敗証跡は fail 状態のまま退避（`premerge-4548/report-run1.json`）。cleanup 時は junction を先に削除してから worktree を除去し、main 側 node_modules の無傷を確認した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: worktree 上で依存 install を要する gate を実行する際、node_modules の非伝播を前提に junction 作成を準備手順へ含める。失敗証跡は回復前後で突き合わせ可能な形で退避する。
- **再発条件**: git worktree 上で node_modules 依存の script・試験を実行する場合。
- **予防策候補**: 機械工程実行前の依存 available 確認（worktree 側 junction 作成）を case-close 機械工程の実行前提へ明記する。
- **想定反映先**: `agentdev-workflow-case-close` skill（機械工程の実行前提）、`agentdev-git-worktree` skill（worktree 作成時の依存確認）
- **関連**: Issue #4548（PR #4555）、Epic #4546（RU-0359）
- **タグ**: `#case-close` `#git-worktree` `#node_modules`

---
