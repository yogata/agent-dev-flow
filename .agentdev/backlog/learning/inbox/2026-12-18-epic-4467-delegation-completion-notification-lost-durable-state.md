---
id: learn-20261218-epic-4467-delegation-completion-notification-lost-durable-state
created_at: 2026-12-18
source: case-close capture (Root Case 4467 の case-close Epic クローズ工程)
status: unreviewed
---

## 2026-12-18: 委譲の完了通知欠落時に durable state から継続できた事例

- **問題事象**: 子 Issue 4470 の case-close 委譲は 2026-12-18 22:58 JST に完了したが、親セッションへ完了通知が届かなかった
- **発生局面**: case-auto stage 3（Wave 2 の case-close 委譲）
- **検知方法**: 監督が 23:02 JST に正規の永続状態（PR MERGED / merge commit `23373979f`、Issue CLOSED / COMPLETED、main == origin/main、worktree 回収）を確認し、親へ完了の事実を伝達した
- **根本原因**: 未特定（実行ハーネス側の通知経路。リポジトリ外）
- **自律対応内容**: 親は委譲セッションの最終返却と正規の永続状態を読取で照合し（23:03〜23:04 JST）、完了を確定して次の工程（Epic の case-close）へ進んだ。委譲の再実行や重複起動は行わなかった
- **ユーザー確認有無**: なし（照合のみで継続）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 再開点の判定は一時会話や通知ではなく durable state を正とする設計（REQ-031-028〜030、再開点 5 区分）が通知欠落にも機能した事例。完了通知の欠落は再開経路の入力を変えない
- **再発条件**: 未特定
- **予防策候補**: 特になし（設計どおりの回復経路）
- **想定反映先**: なし（運用知見）
- **関連**: Issue #4470、Epic #4467、PR #4472
- **タグ**: `#委譲` `#通知欠落` `#durable-state` `#再開`

---
