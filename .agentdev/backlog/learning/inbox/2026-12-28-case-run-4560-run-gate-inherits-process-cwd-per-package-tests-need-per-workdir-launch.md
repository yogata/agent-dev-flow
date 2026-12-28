---
id: 2026-12-28-case-run-4560-run-gate-inherits-process-cwd-per-package-tests-need-per-workdir-launch
created_at: 2026-12-28T15:06:00+09:00
source: case-run capture (Root Case #4558〔RU-0360〕Wave 1 の 3 子 Issue の作業 PR #4564・#4563・#4565 の learning 候補を集約)
status: inbox
---

## 2026-12-28: run-gate 経由の package 単位の bun test は run-gate プロセスの cwd を継承するため、1 bash call = 1 workdir で起動する

- **問題事象**: `run-gate.ts run ... -- bun test ./` は `--` 以降のコマンドに process cwd を継承し、cwd を指定する option を持たない。複数 package の試験を 1 つの bash call に連結すると、意図しない package の試験が走り無効実行（別 package の試験実行、既知例外を含まない probe）を生んだ。`bun --cwd <dir> test` も package.json の `test` script の有無で bun run と bun test に分岐する（script 未定義 package では `Script not found "test"`）。
- **発生局面**: case-run の実行担当委譲内で、scripts package ごとの `bun test ./` を run-gate 経由で実行するとき。
- **検知方法**: run-gate の meta.json の command と stdout の件数が対象 package と一致しないこと、および PR 本文検証差分の無効行としての記録。
- **根本原因**: run-gate の契約に cwd 指定がなく、Bun.spawn が shell なしで子プロセスの cwd を親から継承するため。
- **自律対応内容**: package 固有 cwd の検証は bash ツールの workdir を対象 scripts dir に設定して 1 bash call = 1 workdir で実行し、無効実行を破棄して正規形態で再実行した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: worktree 配下の scripts package の試験は node_modules が未伝播のため main の node_modules への junction で供給する（bun install 不使用、終了後にエントリのみ削除）。integrity suite は repo（worktree）root cwd 前提（REQ-060 形態）で起動する。
- **再発条件**: 複数 package の試験を単一の bash call で連結して run-gate に渡すとき。
- **予防策候補**: 委譲 prompt の検証指示に「1 bash call = 1 workdir」を明記する。run-gate へ `--cwd` 相当の指定を追加するかは別途検討。
- **想定反映先**: `agentdev-workflow-case-run` references `delegation-and-result.md`「STEP-S4 委譲 prompt の必須指示一覧」
- **関連**: intake `2026-12-28-case-run-4560-integrity-suite-cwd-dependent-tests-scripts-dir-form-32-fail`、Root Case #4558
- **タグ**: `#case-run` `#run-gate` `#bun-test`
