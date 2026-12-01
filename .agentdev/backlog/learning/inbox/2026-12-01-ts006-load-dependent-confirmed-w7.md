---
id: 2026-12-01-ts006-load-dependent-confirmed-w7
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。post-merge-final/01-post-merge-buntest-report.md §4・buntest-retries.json・pm-buntest-flaky-ts006-final-rerun-summary.json、launch-log.txt 13:20:18、Issue #4269 完了記録コメント 7300679850)
status: unreviewed
---

# TS-006 の負荷依存失敗は 3 度目の観測で負荷依存と確定した。「同一 HEAD 単独 5 連続再実行合格 + readsChangedFiles=false」の分類手順が再観測を確定に転換した

- **問題事象**: TS-006 (pipeline-integration の「case-run の docs 変更時最終検査 (final)」) の負荷依存失敗を、マージ後の最終 main HEAD 検証 (P-b の bun test 分割 3) でも再観測した (5 秒 per-test timeout を 16ms 超過の 5016ms で失敗)。同一 HEAD の単独 5 連続再実行ではすべて 1 秒未満で合格。base (cbdb3da0a) でも観測済みで 3 度目の観測
- **発生局面**: case-close (STEP-5 マージ後検証の bun test 正規 3 分割)
- **検知方法**: bun test 分割 3 の fail 1 件と per-test timeout メッセージ (this test timed out after 5000ms)
- **根本原因**: P-a (checker 群) と P-b (bun test 3 分割) の並行実行が負荷源。並行負荷下で 5 秒の per-test timeout が僅かに超過する
- **自律対応内容**: stage_gate_verification_classification が検証する規則に従い、(1) 同一 HEAD での単独 5 連続再実行の全合格 (各 1 秒未満、証跡 pm-buntest-flaky-ts006-final-rerun1〜5)、(2) 変更ファイル依存の確認 (テスト本体と import 先 ../lib/config.ts・../lib/runs.ts が merged-files 165 件に非含有、readsChangedFiles=false) で「環境 (負荷依存)」と分類し、status pass-with-flaky とした
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01 13:08〜13:19 +0900、main HEAD 6fae6173c (tree は PR head b632a546c と同一)、bun 1.3.6、bun test ./.opencode/plugins/ ./scripts/ (分割 3、807 tests・274 秒)。flaky 候補の負荷依存の確定は「同一 HEAD 単独 5 連続再実行 + 変更ファイル非含有」の 2 条件で行える (3 度の観測で手順が機能した)
- **再発条件**: bun test 正規 3 分割を他の分担と並行実行する運用で、5 秒 per-test timeout の測定系試験を実行したとき
- **予防策候補**: flaky の再観測は必ず分類手順 (単独再実行 5 連続 + readsChangedFiles=false) を踏んで確定まで行う。timeout 緩和・測定系試験の隔離など恒久対策は既存 intake (load-dependent-flaky-list-additions-w6) の対象であり本学びでは扱わない
- **想定反映先**: 検証エンジンの flaky 分類規則 (stage_gate_verification_classification)、case-close workflow (マージ後検証の分担並行の負荷配分)
- **関連**: intake: 2026-12-01-load-dependent-flaky-list-additions-w6.md (.agentdev/backlog/intake/inbox/、既知の負荷依存 flaky 一覧。TS-006 は既知候補に含まれる)、learning: 2026-11-30-mechanical-step-not-run-under-parallel-load.md・2026-11-30-bun-test-timeout-per-test-dependency-first.md (.agentdev/backlog/learning/inbox/、並行負荷の運用側)
- **タグ**: `#flaky` `#負荷依存` `#bun-test` `#分類手順`
