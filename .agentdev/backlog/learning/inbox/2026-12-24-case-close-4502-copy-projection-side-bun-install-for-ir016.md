---
id: 2026-12-24-case-close-4502-copy-projection-side-bun-install-for-ir016
created_at: 2026-12-24T23:32:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。PR #4505 本文の Findings / Capture候補 の learning から回収)
status: inbox
---

## 2026-12-24: worktree で repo-agentdev-integrity 関連の依存整備を行う場合は copy 投影側にも bun install が必要

- **問題事象**: worktree で repo-agentdev-integrity 関連の依存整備を行う場合、src/common 側に加え copy 投影側（.opencode/skills/repo-agentdev-integrity/scripts）にも `bun install --frozen-lockfile` が必要。copy 投影側の node_modules が欠けていると全量整合性検査の IR-016（copy 投影整合）が copy 側 node_modules の欠落を違反として検出する（観測事象: 初回全量整合性検査の IR-016 違反）
- **発生局面**: case-run の検証（bun install による依存整備と全量整合性検査の組み合わせ）
- **検知方法**: 全量整合性検査の IR-016 違反
- **根本原因**: src 側のみに node_modules を整備すると copy 投影整合の突合で copy 側の欠落が違反になる。main root では copy 側にも node_modules が存在する運用であり、worktree はその運用から欠落する
- **自律対応内容**: copy 投影側への bun install で解消。検証後の依存整備物回収は別観測（2026-12-24-case-close-4502-reclaim-dependency-artifacts-after-verification）で記録
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（worktree 環境整備差。配布物の変更に起因しない）
- **横展開観点**: src/common/skills/repo-agentdev-integrity/scripts と .opencode/skills/repo-agentdev-integrity/scripts の双方を整備対象とする。既存 entry（2026-12-24-case-close-4490-worktree-bun-install-node-modules-reclaim-before-push）の copy 投影側への拡張知見
- **再発条件**: worktree の src 側 integrity scripts に bun install を実行し、copy 投影側を未整備のまま全量整合性検査を実行するとき
- **予防策候補**: 依存整備手順に両側整備を明記する。または検証用依存整備をリポジトリ外で行う
- **想定反映先**: `repo-agentdev-integrity` スキル（worktree での実行節）、`agentdev-git-worktree`（worktree 構造的制約）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4502、PR #4505、既存 entry 2026-12-24-case-close-4490-worktree-bun-install-node-modules-reclaim-before-push
- **タグ**: `#case-run` `#worktree` `#bun-install` `#IR-016` `#copy-projection`

---
