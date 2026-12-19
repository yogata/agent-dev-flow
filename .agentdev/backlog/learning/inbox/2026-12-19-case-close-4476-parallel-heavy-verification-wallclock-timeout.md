---
id: 2026-12-19-case-close-4476-parallel-heavy-verification-wallclock-timeout
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: 重い検証を並行して流すと wall-clock タイムアウトを作る

- **問題事象**: bun test のフル suite の実行中にほかの検証を重ねたところ、単独では数秒のテストと afterAll hook が既定 5000 ms を超えて fail し、失敗する試験は実行ごとに変わった（3 回で 3 つの異なる試験）。baseline: 2026-12-19、c1534dfc69b381013a8435ffbf8e8f743ec32b9d の bun test ./src/（2026-12-19 11:17〜11:21 JST は 3056 pass / 2 fail・総数 3058、11:42 JST の独立再試験は 1 fail）。証跡は一時領域にあり保持されないため、数値は Issue #4476 の判断変更の記録コメント 7866662433 と PR #4478 本文「bun test の初回失敗と原因（記録）」に記録
- **発生局面**: 検証（case-close の再試験で bun test の実行中にほかの検証が並行）
- **検知方法**: 3 件とも既定 5000 ms の wall-clock タイムアウトで断言の失敗ではないことの確認。単独実行（junit 計測で 2.562 s・0.156 s〔hook を除く試験本体〕・1.297 s）と健全時の実行（c1534dfc6 の分割②、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 のアイドル時 4 回と分割②はいずれも 3057 pass / 0 fail・131 files）との照合
- **根本原因**: ほかの検証との並行実行による負荷で、テストの実時間が bun の既定 5000 ms を超えた
- **自律対応内容**: 重い検証を重ねずに再実行し、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の健全時 5 回（アイドル時 4 回と分割②）で 3057 pass / 0 fail・131 files を確認した。テストコードとタイムアウト値は変更していない
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: タイムアウトによる fail はまず負荷を疑い、同一リビジョンでの単独実行とアイドル時の再実行を照合してから由来を分類する。重い検証は重ねて並行実行しない
- **再発条件**: bun test のフル suite の実行中に、ほかの検証（checker・型検査・別の bun test）を並行して実行する場合
- **予防策候補**: QG-4 の実行形態に逐次実行（重い検証の並行の禁止）を明示する
- **想定反映先**: agentdev-quality-gates QG-4（bun test 正規形）、agentdev-workflow-case-run scripts README
- **関連**: learning: 2026-12-03-bun-test-parallel-suite-load-timeout-serial-normal-form.md・2026-11-30-mechanical-step-not-run-under-parallel-load.md（同種。.agentdev/backlog/learning/inbox/）、intake: 2026-12-19-case-close-4476-bun-test-wallclock-timeout-load.md（.agentdev/backlog/intake/inbox/）
- **タグ**: `#bun-test` `#タイムアウト` `#並行実行`

---
