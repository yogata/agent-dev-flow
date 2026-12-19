---
id: 2026-12-19-case-close-4476-bun-test-wallclock-timeout-load
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# bun test の wall-clock タイムアウトが負荷時にほかの検証と無関係の fail を生む

- **課題**: bun test の wall-clock タイムアウトは、負荷時にほかの検証と無関係の fail を生む。case-close の再試験で accept_definition_checks_git.test.ts「削除後の再実行でも…」、projection-entrypoints.test.ts の afterAll hook、alloc-decision-number.test.ts「別 branch で発行・削除された番号も再発行しない」が既定 5000 ms を超えて fail したが、単独実行は数秒で pass した（テストコード・タイムアウト値は変更していない）。タイムアウトの fail を検証不合格として扱うか、重い検証を並行して流さない逐次実行を QG-4 の実行形態へ明示する候補
- **期待する処分**: タイムアウトによる fail の取り扱いと、重い検証を並行させない逐次実行の QG-4 実行形態への明示
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: c1534dfc69b381013a8435ffbf8e8f743ec32b9d（2026-12-19 11:17〜11:21 JST）の bun test ./src/ は 3056 pass / 2 fail・総数 3058、11:42 JST の独立再試験は 1 fail。fail は上記の順に 5953 ms・8437 ms（(unnamed)）・6891 ms で、いずれも既定 5000 ms の wall-clock タイムアウト。単独実行（junit 計測）は上記の順に 2.562 s・0.156 s（hook を除く試験本体）・1.297 s。最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の健全時 5 回（アイドル時 4 回と分割②）は 3057 pass / 0 fail・131 files。記録: Issue #4476 の判断変更の記録コメント 7866662433、PR #4478 本文「bun test の初回失敗と原因（記録）」
