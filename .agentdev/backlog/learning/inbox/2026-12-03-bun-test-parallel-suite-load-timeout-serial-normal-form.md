---
id: 2026-12-03-bun-test-parallel-suite-load-timeout-serial-normal-form
created_at: 2026-12-03T06:05:00+09:00
source: case-close capture (CC-4274-A: Issue #4274 / PR #4345 本文 Findings C-6 + 機械工程 split2 適合再実行)
status: unreviewed
---

# bun test の複数スイート並列実行は Windows ホストで計時系・spawnSync 系テストを負荷で落とす。検証スイートの正規形は直列実行

- **問題事象**: bun test の複数スイート並列実行（4 スイート同時）で、spawnSync 5 秒上限系（projection-entrypoints、self-sync.ps1 scripts-behavior）・計時系（traceability_diff beforeEach、TS-009、textlint Temp dir）のテストが負荷で落ちる。case 4274 の機械工程 pre-merge 1 回目でも split2（`bun test ./src/`）が TS-009 計時系周辺で一過性 exit 1
- **発生局面**: 実装（case-run 検証ゲート）および case-close 機械工程
- **検知方法**: run-gate 証跡の fail と、単独（適合）再実行での解消確認
- **根本原因**: Windows ホストでの並列テスト起動による CPU・プロセス起動負荷が、spawnSync の 5 秒上限と計時アサーションを超過させる
- **自律対応内容**: 検証スイートを必ず直列実行へ切り替え、fail は単独再実行で解消を確認してから記録（c/d/e 系列の 1 回目 fail と再実行 label の対、および本件 split2 の適合再実行 4159 pass / 0 fail / exit 0）。execution-form 分類で記録しテスト弱体化はなし
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（agentdev-quality-gates の bun test 正規形〔3 cwd 分割・直列〕と既存整合の再確認）
- **横展開観点**: 検証実行は常に直列。1 回目 fail と再実行証跡の対を退避ファイルへ残す
- **再発条件**: 複数 bun test グループの並行実行、高負荷ホストでの計時系テスト実行
- **予防策候補**: 検証手順への直列実行規律の明記と並列実行の禁止
- **想定反映先**: agentdev-quality-gates QG-4 正規形の運用、run-gate 証跡運用
- **関連**: Issue #4274 完了記録コメント 7357909367、PR #4345 検証差分、`.agentdev/tmp/case-close-4274/stderr-split2-rerun.log`
- **タグ**: `#bun-test` `#直列実行` `#タイムアウト` `#windows`
