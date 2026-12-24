---
id: 2026-12-24-case-close-4490-worktree-bun-install-node-modules-reclaim-before-push
created_at: 2026-12-24T15:26:45+09:00
source: case-close capture (Root Case #4490〔RU-0353〕の case-close。PR #4497 本文の Findings / Capture候補の learning から回収)
status: inbox
---

## 2026-12-24: worktree の src/ 配下 package への bun install は push 前に node_modules を回収する

- **問題事象**: Issue #4494（PR #4497）の case-run で、worktree の src/ 配下の package へ `bun install` を実行したところ、copy projection の対象の canonical 側へ `node_modules` が生成され、初回 push の pre-push Step 1（全量整合性検査）で push が阻止された（PR #4497 本文の記録による）
- **発生局面**: CI（push 時の pre-push gate。Issue #4494 の case-run）
- **検知方法**: pre-push Step 1 の全量整合性検査の失敗。copy projection の欠落を検出する規則による
- **根本原因**: 依存解決のために package 配下へ置かれた `node_modules` が、copy projection による canonical と投影の突合で投影の欠落として検出された。どの経路で canonical 側へ生成されたか、どの規則が欠落と判定したかの詳細は PR 本文に記録がなく、本 entry では確認していない
- **自律対応内容**: 検証後に push 前へ `node_modules` を回収し、再 push で pre-push が通過することを確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: worktree で package 単位の `bun install` を実行する case-run は、push の前に `node_modules` を回収する。main root では gitignore 対象の `node_modules` が 7 箇所に存在し、全量整合性検査は OK 24 / NG 0 で通る（Root Case #4490 の case-close で確認）。worktree で阻止され main root で通る差の由来は確認していない
- **再発条件**: worktree の src/ 配下（copy projection の対象）の package へ `bun install` を実行し、そのまま push するとき
- **予防策候補**: case-run の push 手順に、依存解決で生成した `node_modules` の回収を前置する。または依存解決を worktree の外で行う
- **想定反映先**: `agentdev-workflow-case-run` スキル（worktree での依存解決と push の手順）、`agentdev-git-worktree` スキル。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4494、PR #4497、Issue #4490（Epic）、`scripts/git-hooks/pre-push`
- **タグ**: `#case-run` `#worktree` `#bun-install` `#pre-push`

---
