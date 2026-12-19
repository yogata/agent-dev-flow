---
id: 2026-12-19-case-close-4476-afterall-hook-timeout-count-plus-one
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: hook のタイムアウトはテスト本体の fail とは別の件数の増え方をする

- **問題事象**: bun 1.3.6 では、タイムアウトした afterAll hook が (unnamed) として 1 件計上され、テストの総数が +1 になった。baseline: 2026-12-19、c1534dfc69b381013a8435ffbf8e8f743ec32b9d の bun test ./src/（2026-12-19 11:17〜11:21 JST。3056 pass / 2 fail・総数 3058 に対し、健全時は 3057 pass・131 files）
- **発生局面**: 検証（case-close の bun test 再試験の件数の突合）
- **検知方法**: 総件数の突合（3058 対 3057）と fail の内訳（試験本体 1 件と afterAll hook 1 件〔8437 ms・(unnamed)〕）の照合。同じ構成の hook で再現した
- **根本原因**: bun 1.3.6 がタイムアウトした hook を 1 件の試験として集計する
- **自律対応内容**: 総数差 1 件の由来を hook の計上と特定し、expect() 呼出数 11324 と対象ファイル数 131 が健全時と同じであることで試験の欠落・追加がないことを確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 総件数の突合だけでは fail の由来を分類できないため、件数差の説明には hook の成否を含める
- **再発条件**: bun 1.3.6 で afterAll 等の hook がタイムアウトする場合
- **予防策候補**: 件数を突合せる規定に hook の成否の確認を含める
- **想定反映先**: agentdev-quality-gates QG-4（bun test 正規形の件数の突合）
- **関連**: learning: 2026-12-19-case-close-4476-parallel-heavy-verification-wallclock-timeout.md（.agentdev/backlog/learning/inbox/）、intake: 2026-12-19-case-close-4476-bun-afterall-hook-timeout-unnamed-count.md（.agentdev/backlog/intake/inbox/）。記録: Issue #4476 の判断変更の記録コメント 7866662433
- **タグ**: `#bun-test` `#hook` `#件数突合`

---
