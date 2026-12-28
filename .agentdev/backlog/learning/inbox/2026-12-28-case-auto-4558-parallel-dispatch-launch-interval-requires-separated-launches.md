---
id: 2026-12-28-case-auto-4558-parallel-dispatch-launch-interval-requires-separated-launches
created_at: 2026-12-28T15:06:00+09:00
source: case-auto capture (Root Case #4558〔RU-0360〕stage 3 の 3 子並列 dispatch。委譲開始時刻 13:42:35 / 13:44:41 / 13:47:29 JST で確認)
status: inbox
---

## 2026-12-28: 同一メッセージ内の複数 task() 起動は同時に始まるため、case-auto Design の起動間隔 10 秒は起動を分けて間に sleep を挟んで守る

- **問題事象**: 1 つの応答メッセージ内で複数の `task(run_in_background=true)` を発行すると同時に起動し、Design の起動間隔（10 秒）を守れない。
- **発生局面**: case-auto stage 3 の Wave 並列 dispatch。
- **検知方法**: 各委譲の開始時刻（実行担当が記録した JST 壁時計）の差が間隔未満にならないことの確認。
- **根本原因**: harness の task 起動はメッセージ単位で並列に開始されるため。
- **自律対応内容**: 起動ごとにメッセージを分け、`Start-Sleep -Seconds 11` を挟んでから次を起動した（結果: 3 件を 2 分強の間隔で起動、共有枠 3/5）。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 共有 active Issue task 枠（上限 5）の計上は dispatch 側で行う。委譲 result の受領は完了通知到達後に行う。委譲 result の本文は from_end の session_read で最終返却のみを読む（background_output は全メッセージを返し長大になる）。
- **再発条件**: 複数委譲を 1 メッセージで起動するとき。
- **予防策候補**: case-auto の references に「起動間隔は dispatch 側で sleep を挟んで守る」ことを明記する。
- **想定反映先**: `agentdev-workflow-case-auto` references（orchestration stage モデルの並列実行）
- **関連**: Root Case #4558
- **タグ**: `#case-auto` `#dispatch` `#parallel`
