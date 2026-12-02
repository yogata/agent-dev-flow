---
id: 2026-12-03-epic-close-mechanical-fresh-worktree-junction-avoid-untracked-false-positive
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 case-close DEL-4333-C1 対応記録コメント 7361697851 の Epic 横断 learning。委譲 DEL-4333-C2 で永続化)
status: unreviewed
---

# Epic 最終 close の機械工程は host root 未追跡ファイル 1 件で構造的偽陽性になる。fresh worktree + junction 運用が正規回避経路

- **問題事象**: Epic 最終 close の機械工程（close_mechanical_steps pre-merge）は host root に未追跡ファイルが 1 件でもあると pre-merge-local-state-check / contract-state-residue-check が構造的偽陽性になる。worktreeRoot="."（host root）の機械工程実行は host root がクリーンな場合のみ使用できる
- **発生局面**: case-close（Epic #4333 最終 close の機械工程）
- **検知方法**: host root の別案件未追跡 1 件（RU-0339.md）により pre-merge local state check と contract-state-residue-check が構造的偽陽性になることの確認
- **根本原因**: 機械工程の local state 系検査は worktreeRoot の作業ツリーの状態を母集団とするため、並行案件の未追跡資産が検査対象に混入する
- **自律対応内容**: fresh worktree（.worktrees/4339-fresh と同一運用）+ junction 5 件の整備環境で機械工程を実行する経路を採用（host root は split 対照として分離・2026-12-02〜03・Epic #4333）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 並行セッションが未追跡資産を host root に残す環境では、機械工程の worktreeRoot は fresh worktree を既定とする（worktreeRoot="." は host root クリーン時のみ）
- **再発条件**: host root に未追跡ファイルが存在する状態で機械工程を host root 実行した場合
- **予防策候補**: 機械工程の手順に「host root 未追跡確認 → 未追跡ありなら fresh worktree 経路」の前置判断を追加する改善候補
- **想定反映先**: case-close workflow（機械工程手順）、close_mechanical_steps
- **関連**: `.agentdev/backlog/learning/inbox/2026-12-02-host-root-reporoot-residue-mixing.md`（--root 指定と並行工程資産混入・既存学び）、Issue #4333、Epic 対応記録コメント 7361697851
- **タグ**: `#機械工程` `#host-root` `#未追跡` `#fresh-worktree`
