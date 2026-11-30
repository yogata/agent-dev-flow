---
id: 2026-12-01-case-close-step-duration-baseline-w5
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。launch-log.txt 01:15:40〜02:12、case-close-4259/mech-premerge/mech-premerge-summary.json、case-close-4264/mech-premerge/mech-premerge-summary.json、Issue #4259/#4264 完了記録コメント 7287549816/7287634563)
status: unreviewed
---

# case-close の工程所要の Wave-5 実測 (計測前提: 2026-12-01 01:15〜02:12 +0900、base main 6bbf9081c → 最終 main 5b1f4cc77、計測範囲は QG-4 独立検証 V1/V2・機械工程 pre-merge M1/M2・マージ後検証 P1)。子の完了待ち 60 秒間隔で成果物ができた時点で次へ進める方式

- **問題事象**: Wave-4 の baseline に加え、Wave-5 (2 Issue) の工程設計の参照材料として実測を記録した。子の完了待ちの間隔は 60 秒に短縮し、成果物 (verdicts.json、レポート) ができた時点で次へ進める方式を取った
- **発生局面**: case-close (Epic #4244 Wave-5、2 Issue 連続処理)
- **検知方法**: launch-log.txt に記録した各子タスクの起動時刻と完了時刻の計測
- **根本原因**: 所要時間の実測値を波ごとに蓄積しないと、次波の並行計画と待ち間隔の設計が経験頼みになる (Wave-4 と同根)
- **自律対応内容**: 実測を記録した。計測 baseline: 2026-12-01 01:15〜02:12 +0900、Windows、論理 20 核 (i7-12700)、bun 1.3.6、base main 6bbf9081c、最終 main 5b1f4cc77。実測: QG-4 独立検証 2 本並行 21.7 分 (V1 01:15:40 起 → 01:37:21 受領) と 22.6 分 (V2 01:16:06 起 → 01:38:40 受領)。機械工程 pre-merge は #4259 が 377 秒 (2 回目。1 回目は入力ミスで fail、421 秒)、#4264 が 422 秒 (単独実行)。マージ後検証は checker と bun test 3 分割が 02:03〜02:12 (P1。レポート作成前に提供元の利用上限で中断したため P1' がレポートのみ作成、証跡を再利用)。pre-push hook は #4264 push 時に通過
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 次波の case-close 計画では、QG-4 を 2 本並行で約 22 分 (分割 3 の重なりの所要を含む)、機械工程を単独スロットで約 6〜7 分とする。完了待ち 60 秒間隔の成果物起点進行は QG-4 と機械工程の間の待ち時間を削るのに有効だった
- **再発条件**: 同程度の規模の Epic Wave の case-close を実行する場合 (Issue 規模や suite 変化で変わる)
- **予防策候補**: launch-log.txt に各子タスクの所要を記録する運用を続け、波ごとの実測を蓄積する
- **想定反映先**: case-close workflow (並行実行計画と待ち間隔の設計)
- **関連**: learning: 2026-11-30-case-close-step-duration-baseline-w4.md、2026-12-01-parallel-qg4-verification-buntest-split3-overlap.md、2026-12-01-mech-input-verdicts-structured-grounds.md (.agentdev/backlog/learning/inbox/)
- **タグ**: `#所要時間` `#計測` `#case-close` `#工程設計`
