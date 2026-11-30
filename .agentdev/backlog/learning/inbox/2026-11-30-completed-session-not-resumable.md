---
id: 2026-11-30-completed-session-not-resumable
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。launch-log.txt 13:11:34「V1/V3 sessions not resumable (completed sessions disposed) -> fresh re-verify children」)
status: unreviewed
---

# 完了済みの子セッションは task_id で再開できないため、再検証は委譲書を自己完結させた新しい子で起動する

- **問題事象**: #4253 と #4268 の差し戻し修正後の再検証で、V1 と V3 の完了済みセッションを task_id で再開しようと Task not found となった (completed sessions disposed)
- **発生局面**: case-close (差し戻し修正後の再検証 V4/V5 の起動)
- **検知方法**: 再開試行の失敗 (Task not found)
- **根本原因**: 完了済みセッションは廃棄され、task_id での再開経路が残らない
- **自律対応内容**: 新しい子 (V4、V5) を起動し、委譲書を自己完結させた (前回の検証状況・修正内容・期待値・証跡の所在を委譲書に含めて独立に再検証可能にした)。V4/V5 とも pass を確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 差し戻し等の再検証が必要なときは、完了済みセッションの再開を試みず、自己完結した委譲書で新しい子を起動する
- **再発条件**: 完了済み子セッションの task_id での再開を試みた場合
- **予防策候補**: 委譲書は「再検証」を想定して単独で成立する情報 (対象、修正内容、期待値、証跡の所在) を最初から含める
- **想定反映先**: case-close workflow (差し戻しの再検証手順)、委譲書テンプレート
- **関連**: 2026-11-30-subagent-timeout-recover-via-session-read.md (タイムアウト時の復帰経路の既存学び)、launch-log.txt 13:11:34
- **タグ**: `#サブエージェント` `#再検証` `#委譲`
