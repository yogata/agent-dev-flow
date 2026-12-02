---
id: 2026-12-03-src-full-test-requires-textlint-engine-build
created_at: 2026-12-03T08:47:00+09:00
source: case-close capture (CC-4275-A: Issue #4275 の case-run DEL-4275-7 前後の実観測)
status: unreviewed
---

# `bun test ./src/` は textlint engine 未構築のまま実行すると 81 errors で落ちる。integrity gate 系には不要だが full suite の前に `bun install && bun run build:engine` が必須

- **問題事象**: `bun test ./src/`（full suite）を textlint engine 未生成の checkout で実行すると 81 errors で失敗する。engine を構築した後の同一 suite は pass する（case-run 最終検証では 4,158 pass / 2 skip / 0 fail）。一方、`cli.ts` 全量・`lint_skills.ts`・traceability check・freshness・distribution gate（source profile）・`bun test ./src/common/skills/ ./src/antigravity/`・integrity tests は engine 構築なしで pass する
- **発生局面**: 実装・検証（DEL-4275-7 前後、2026-12-03 朝 JST、revision 44a38779312a200e15aa003806e4a692e9f7a629、worktree `.worktrees/4275-feature/`、対象 `bun test ./src/`）
- **検知方法**: bun test の失敗件数（81 errors）と、engine 構築後の再実行での全 pass の対比
- **根本原因**: `agentdev-textlint-guard` plugin は third-party 依存の実体（`vendor/`）を git 管理に含めず、`src/opencode/plugins/agentdev-textlint-guard/` 配下での `bun install && bun run build:engine` による依存生成が前提。full suite は plugin テストを含むため、未生成 checkout では依存解決・ビルド成果物の欠落が bulk の test 失敗として現れる
- **自律対応内容**: engine を構築してから full suite を実行する順序に固定し、engine 不要な gate 群（本 Issue の完了条件の検証コマンド）では構築を省略して実行時間を抑制。README「開発者セットアップ（textlint 依存の生成）」の手順と突合して整合確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（既存の手順文書どおり。手順の追加変更なし）
- **横展開観点**: full suite を実行する case-close 検証・CI 相当の作業では、81 errors という fail signature を見たら依存不備を疑い、テストコードの修正をしない。engine 構築は tracked 変更を生まないため checkout を汚さない
- **再発条件**: クリーン checkout・worktree で `bun test ./src/` を engine 構築前に実行した場合
- **予防策候補**: full suite 実行手順に前置コマンド（`cd src/opencode/plugins/agentdev-textlint-guard/ && bun install && bun run build:engine`）を明記する。fail 件数が特定の依存欠落 signature（81 errors）と一致したら環境起因として分類する判断基準の文書化
- **想定反映先**: 検証手順文書（case-close の検証 gate 手順）、関連 learning（`2026-12-03-worktree-dependency-prerequisites-bun-install-and-byproduct-cleanup`）の promote 統合
- **関連**: Issue #4275、`src/opencode/plugins/agentdev-textlint-guard/`、README 開発者セットアップ節、`.agentdev/backlog/learning/inbox/2026-12-03-worktree-dependency-prerequisites-bun-install-and-byproduct-cleanup.md`
- **タグ**: `#textlint` `#environment` `#full-suite`
