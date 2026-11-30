---
id: 2026-11-30-bun-test-timeout-per-test-dependency-first
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文 Findings/learning と検証差分分割② 行)
status: unreviewed
---

# bun test の --timeout は試験 1 件あたりの timeout (依存不在環境では先に依存生成を確認する)

- **問題事象**: bun test の `--timeout` は「試験 1 件あたりの timeout」であり、vendored 依存不在で待ち続ける試験を 300 秒待たせるとフル suite が長時間化する。依存不在環境では先に依存生成 (bun install + build:engine) を確認してから suite を回す方が短時間で確定する。
- **発生局面**: 検証 (case-run のフル suite 分割②)
- **検知方法**: 分割② 1 回目の長時間化と fail 内容 (vendor・zod・typescript 依存の未解決) の観測
- **根本原因**: 依存不在時に試験内の bun install が timeout まで待つ挙動と、suite 全体の実行時間の関係の誤認識
- **自律対応内容**: 依存生成を先に実施してから suite を再実行し、短時間で 0 fail を確定した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 依存不在環境では先に依存生成を確認する。timeout の単位 (試験ごと) を手順で明示する
- **再発条件**: 依存未生成環境で vendored 依存を含む suite を timeout 付きで実行する場合
- **予防策候補**: bun test 実行の前置に依存生成の確認を置く (worktree 環境整備の手順と統合)
- **想定反映先**: worktree 検証の前置手順
- **関連**: 2026-11-25-worktree-env-setup-before-buntest.md、2026-11-30-worktree-dependency-junction-provisioning.md。baseline: PR #4281 検証差分 (DEL-4257-3、2026-11-30)、分割② 1 回目 4059 pass / 1 fail / 1 error → 依存生成後 4080 pass / 0 fail
- **タグ**: `#bun-test` `#依存生成` `#timeout`
