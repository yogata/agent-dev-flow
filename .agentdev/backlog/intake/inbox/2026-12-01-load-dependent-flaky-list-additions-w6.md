---
id: 2026-12-01-load-dependent-flaky-list-additions-w6
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。PR #4295 本文テスト結果・検証差分、PR #4294 本文テスト結果・検証差分・Findings/learning、Issue #4262 完了記録コメント 7295539124 所見 (7)、qg4-4266/03-buntest-report.md)
status: unreviewed
---

# 既知の負荷依存 flaky の一覧への追加候補 3 系統 (TS-009 並列短縮、TS-008 pipeline-integration、accept_definition_checks の実 Git 試験)

- **課題**: Wave-6 の case-run・case-close で、並行負荷下で失敗し単独再実行で不発の負荷依存 flaky が 3 系統観測された。(1) agentdev-textlint-guard tests/parallel.test.ts (TS-009、全件実計算の並列短縮測定。base の事前測定でも発火実績あり、既知)。(2) tests/pipeline-integration.test.ts (TS-008、複数ゲート同時実行。PR #4295 の分割 3 初回は TS-009+TS-006、単独再実行は TS-009+TS-008 と変動。合成 tmpdir fixture + gate.ts CLI 測定系で当該変更ファイルを含まない)。(3) accept_definition_checks の実 Git 試験 (日本語・空白を含む複数削除対象、約 9 秒。PR #4294 に記録: 分割 2 の環境差異 1 実行で 1 件 fail 9438ms → 同一 HEAD 単独再実行で 3 pass。独立検証の単独実行では不発)。いずれも bun test 正規 3 分割を並行実行する運用で発火しやすい
- **期待する処分**: 既知の負荷依存 flaky の一覧への追加と恒久対策の検討 (性能測定試験の負荷耐性化、測定系試験の隔離、単独再実行を前提にした運用の整理)。Wave-3 の flaky 恒久対策 intake と同一方向
- **出典**: PR #4295 本文テスト結果・検証差分 (buntest-4266-split3*・buntest-base-4266-*・buntest-4266-pipe-int-rr* の証跡参照)、PR #4294 本文テスト結果・検証差分 (final-4262-split2-detail-*・final-4262-accept-retry-* の証跡参照)・Findings/learning、Issue #4262 完了記録コメント 7295539124 所見 (7)、qg4-4266/03-buntest-report.md (分割 3 の PR 申告と独立実行の突合)
- **実証根拠**: base 同一試験集合実行 (分割 3 807 pass / 0 fail) と同一 HEAD 単独再実行 (5 連続含む) の不発証跡、merge 後最終 main HEAD の単独・直列実行 3 分割 (1506 / 4172 / 807 pass、flaky 不発)。計測 baseline: 2026-12-01、bun 1.3.6、base main c3dc8c8dd、HEAD 39af7a1c5 / c40fef6ce、最終 main 68fcbed11
- **関連**: intake: 2026-11-30-bun-test-split2-flaky-permanent-fix.md (.agentdev/backlog/intake/inbox/、Wave-3 の flaky 恒久対策。TS-009 と同系統の並列測定試験を含む)、learning: 2026-11-30-mechanical-step-not-run-under-parallel-load.md、2026-12-01-parallel-qg4-verification-buntest-split3-overlap.md (.agentdev/backlog/learning/inbox/、並行負荷の運用側)
