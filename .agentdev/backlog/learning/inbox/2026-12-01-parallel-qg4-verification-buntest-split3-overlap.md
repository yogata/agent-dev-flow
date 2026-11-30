---
id: 2026-12-01-parallel-qg4-verification-buntest-split3-overlap
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。launch-log.txt 01:15:40・01:16:06・01:37:21・01:38:40、qg4-4259/v1-buntest-split3-stderr.txt (Ran 807 tests across 43 files. [307.11s])、qg4-4264/qg4-test-split3-stderr.txt (Ran 807 tests across 43 files. [265.54s]))
status: unreviewed
---

# 独立検証の子 2 本をほぼ同時に起動すると bun test の分割 3 が重なって所要が伸びる (後ろに回った側 307.11 秒、単独実績 248〜267 秒に対して約 1.2 倍)。負荷依存の flaky は出なかった

- **問題事象**: Wave-5 の QG-4 独立検証 V1 (#4259) と V2 (#4264) を 10 秒間隔で起動したところ、両方とも bun test 分割 3 (plugins + scripts、807 tests / 43 files) が重なって実行された。分割 3 の所要は V1 307.11 秒、V2 265.54 秒で、単独実行の実績 (マージ後検証 248.20 秒、case-run 申告 255〜266.74 秒) に対して後ろに回った V1 が約 1.2 倍に伸びた
- **発生局面**: case-close (QG-4 独立検証の並行起動)
- **検知方法**: launch-log.txt の起動時刻と受領時刻の記録、v1-buntest-split3-stderr.txt と qg4-test-split3-stderr.txt の bun test 集計行の所要
- **根本原因**: 各子は独立したコンテキストで動くため、委譲書に「同時に複数起動しない」と指示しても子の間で起動順序を調整できない。CPU を分け合うため重なった bun test の所要が伸びる
- **自律対応内容**: 所要の伸びを baseline 記録として残し、flaky の有無を確認した (fail 0、負荷依存の flaky は出なかった)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01 01:15〜01:39 +0900、base main 6bbf9081c、V1 4259-feature (aef1b8399) と V2 4264-feature (b3e612c70) を 10 秒間隔で起動、bun test 正規 3 分割の所要実測 (分割 3 265.54s / 307.11s)。QG-4 を 2 本並行にすると分割 3 の重なりの所要を見込んで待ち時間を設計する (3 本以上では伸びが増えると見込む)
- **再発条件**: bun test を実行する複数の子を同時刻帯に起動する場合 (とくに分割 3 が長い suite)
- **予防策候補**: bun test 実行子の起動を時間差にするか、分割 3 の重なりを見込んだ所要見積りを行う。重なっても flaky にはならないことを確認済み (fail 0)
- **想定反映先**: case-close workflow (QG-4 の並行実行計画と待ち間隔の設計)
- **関連**: learning: 2026-11-30-case-close-step-duration-baseline-w4.md、2026-12-01-case-close-step-duration-baseline-w5.md (.agentdev/backlog/learning/inbox/)
- **タグ**: `#並行実行` `#buntest` `#所要時間`
