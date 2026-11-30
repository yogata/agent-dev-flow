---
id: 2026-11-30-subagent-timeout-recover-via-session-read
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。launch-log.txt 05:19:40・07:38:11 の記録)
status: unreviewed
---

# サブエージェントの harness timed-out 報告は即 retry せず session_read で完了を確認する

- **問題事象**: サブエージェントが harness で timed-out 報告されても、実際には処理が完了していることがある。即 retry すると重複実行になる。
- **発生局面**: case-close (監督工程の並列子管理)
- **検知方法**: harness の timed-out 報告後の session_read による状態確認
- **根本原因**: harness の待機タイムアウトとサブエージェントの処理完了時刻が独立している
- **自律対応内容**: session_read で完了を確認し、retry を省略した (V3・V5 の 2 件。どちらも completed を確認して結果を回収)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: timed-out 報告は即 retry せず session_read で状態を確認してから判断する
- **再発条件**: 長時間の検証サブエージェントが harness の待機時間を超えた場合
- **予防策候補**: 子管理手順に「timed-out 時は session_read で完了確認してから retry 判断」を明文化する
- **想定反映先**: 監督工程 (case-auto) の子管理手順
- **関連**: 2026-11-30-supervisor-decision-waiting-rule.md (待機ルールの学び)
- **タグ**: `#サブエージェント` `#タイムアウト` `#session_read`
