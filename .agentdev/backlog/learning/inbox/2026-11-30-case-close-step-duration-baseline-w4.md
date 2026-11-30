---
id: 2026-11-30-case-close-step-duration-baseline-w4
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。launch-log.txt 21:34:45・21:51:24・22:02:19・22:23・22:30:12・22:42・22:52:47・23:03:45・23:19、mech-premerge-summary.json x4)
status: unreviewed
---

# case-close の各工程の子タスク所要時間の目安 (計測前提: 2026-11-30、Windows、論理 20 核、bun 1.3.6。base 5a099baa3 → 最終 main 79d769d53、計測範囲は QG-4 独立検証 V1〜V4・Design 昇格評価 V5・機械工程 M1〜M4・マージ後検証 P1/P2/P4・pre-push hook)

- **問題事象**: case-close の工程設計で子タスクの所要時間の見積り根拠がなく、並行実行の計画と待ち間隔の設定が経験頼みだった
- **発生局面**: case-close (Epic #4244 Wave-4、4 Issue 連続処理)
- **検知方法**: launch-log.txt に記録した各子タスクの起動時刻と完了時刻の計測
- **根本原因**: 所要時間の実測値が波ごとに記録されておらず、次波の計画の参照材料がない
- **自律対応内容**: Wave-4 の実測値を記録した。計測 baseline: 2026-11-30、Windows、論理 20 核 (i7-12700)、bun 1.3.6、base main 5a099baa3、最終 main 79d769d53。計測範囲と実測: QG-4 独立検証の子 10〜15 分/Issue (V1 10m22s、V2 14m02s、V3 10m55s、V4 14m49s、4 並行)、Design 昇格評価の子 6 分 (V5 5m57s、単独)、マージ後検証の子 10〜14 分 (P1 15分、P2 10分、P4 14分、単独)、機械工程 pre-merge 395〜493 秒 (M1 422s、M2 395s、M3 464s、M4 493s、いずれも単独実行)、pre-push hook 約 30 秒。bun test は直列に 1 本ずつ実行した (並行負荷依存の flaky 回避、Wave-3 の学びの運用)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 次波の case-close 計画では、QG-4 を 4 並行で約 15 分、機械工程を単独スロットで約 6.5〜8.5 分、マージ後検証を約 15 分として待ち間隔を設計する。所要時間の記録は launch-log.txt に残す
- **再発条件**: 同程度の規模の Epic Wave の case-close を実行する場合 (Issue 規模や suite 変化で変わる)
- **予防策候補**: launch-log.txt に各子タスクの所要を自動記録する運用を続け、波ごとの実測を蓄積する
- **想定反映先**: case-close workflow (並行実行計画と待ち間隔の設計)
- **関連**: launch-log.txt、learning: 2026-11-30-mechanical-step-not-run-under-parallel-load.md (直列実行の前置)、2026-11-30-squash-merge-verification-checklist.md
- **タグ**: `#所要時間` `#計測` `#case-close` `#工程設計`
