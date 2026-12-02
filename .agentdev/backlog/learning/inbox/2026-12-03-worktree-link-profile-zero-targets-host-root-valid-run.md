---
id: 2026-12-03-worktree-link-profile-zero-targets-host-root-valid-run
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4340 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# worktree では checker の link profile が junction 未伝播により zero-targets の無効実行になる（有効実行は host root で行う）

- **問題事象**: worktree 環境では `check_distribution_boundary_cli.ts --profile link` が junction 未伝播のため zero-targets（無効実行）になる。--profile source は worktree で有効
- **発生局面**: 検証（配布依存境界 check・PR #4340 の case-run）
- **検知方法**: worktree での link profile 実行結果が zero-targets になることの確認
- **根本原因**: link profile は junction の伝播状態を前提とするため、git 管理対象のみ伝播する worktree では列挙対象が存在しない
- **自律対応内容**: case-run では無効実行として記録し、case-close で host root（junction 伝播環境・detached）での有効実行で補完した（2026-12-02・走査 1667 files・検出 1025 件は main baseline 80cc4c43f と完全同一集合）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: link profile の有効実行は host root で行い、worktree の zero-targets は検査見逃しではなく環境制約として区別する
- **再発条件**: worktree 内で link profile を実行した場合
- **予防策候補**: worktree での link profile 実行を手順上避け、host root 有効実行を環境ラベル付きで記録する運用
- **想定反映先**: 配布依存境界 checker の実行契約、case-close workflow（最終 gate 手順）
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-30-dist-scanned-counts-vary-by-env.md`（件数の環境差と failures 内訳判定・既存学び）、Issue #4333、PR #4340
- **タグ**: `#checker` `#link-profile` `#worktree` `#zero-targets`
