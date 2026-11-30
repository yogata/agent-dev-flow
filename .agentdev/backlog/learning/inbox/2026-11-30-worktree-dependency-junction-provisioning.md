---
id: 2026-11-30-worktree-dependency-junction-provisioning
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt P1b・R1、.agentdev/tmp/case-close-epic4244-w2/trace-fix-pr/REPORT.md、PR #4281 本文 Findings)
status: unreviewed
---

# worktree には junction・node_modules・textlint vendor が伝播しない (正規整備手段で前置整備が必要)

- **問題事象**: worktree には `.opencode/skills/agentdev-*` の junction と package 単位の `node_modules`、textlint guard の `vendor/` が伝播しない。pre-push hook の IR-068 と copy 投影の cli.ts は junction がないと失敗する (場外修正 PR #4284 の pre-push 相当検証 p1/p2 の 1 回目が module 解決失敗で exit 1、junction 54 件作成後に exit 0)。host 側でも `src/common/skills/agentdev-project-extensions/scripts/node_modules` が空のことがあり、bun test の分割 2 が 1 fail する (zod 未解決)。
- **発生局面**: 検証 / rebase (環境整備)
- **検知方法**: checker・bun test の依存解決失敗 (IR-068、ir-067 の module 解決失敗、zod 未解決 fail)
- **根本原因**: worktree は git 管理対象のみ引き継ぎ、git 管理外の環境資材 (junction・node_modules・vendor) は再整備が必要であることの手順上の前置がない
- **自律対応内容**: 正規整備手段 (worktree skill の「bun test 実行の環境前提」、package 単位の `bun install --frozen-lockfile`、一時 junction の作成・削除スクリプト) で整備。#4257 の rebase (R1) では 119 junctions・依存・textlint vendor を整備して hook を通過させた
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree 作成直後に環境整備を前置手順として行い、検証記録の環境ラベルに整備状態を含める
- **再発条件**: 新規 worktree、または依存実体が変化した環境で checker・bun test・pre-push hook を実行する場合
- **予防策候補**: worktree skill の整備手順を rebase・検証の前置として必須化する
- **想定反映先**: agentdev-git-worktree skill、case-run の検証前置
- **関連**: 2026-11-21-worktree-prepush-junction-unpropagation.md、2026-11-23-worktree-machine-step-gate-zod-resolution.md、2026-11-25-worktree-env-setup-before-buntest.md、2026-11-29-worktree-src-full-prep-deps-vendor.md (同系統の既存学び)。baseline: PR #4284 pre-push 相当検証 2026-11-30 (junction なしで p1/p2 exit 1・54 件作成後 exit 0)、#4251 マージ後検証 2026-11-30 (split2 初回 4013 pass / 1 fail zod 未解決、bun install --frozen-lockfile 後 4034 pass / 0 fail)
- **タグ**: `#worktree` `#junction` `#依存整備` `#IR-068`
