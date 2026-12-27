---
id: 2026-12-28-case-close-4546-issue-write-between-acceptance-record-and-close-invalidates-record
created_at: 2026-12-28T02:00:00+09:00
source: case-close capture (Epic #4546 / RU-0359 の case-auto stage 4 の取りまとめでの観測から)
status: inbox
---

## 2026-12-28: 終了判定記録の生成から issue_close までの間の Issue 書込み（コメント投稿を含む）は記録の targetRevision を無効化する

- **問題事象**: #4548 の case-close で、本文確定後の fresh revision（2026-12-27T16:07:01Z）で機械工程を再実行して終了判定記録を生成した後に完了記録コメントを投稿してから issue_close を実行したところ、コメント投稿が Issue の updated_at を 16:13:52Z へ更新した結果、`verifyCloseAcceptanceForClose` の targetRevision 一致検証が失敗（kind: verification-incomplete）し issue_close が失敗した（同一内容での再試行 2 回とも失敗・決定性のある失敗）。
- **発生局面**: case-auto stage 4 の issue_close 直前（機械工程再実行〜close 間）。
- **検知方法**: issue_close の fail-closed エラー詳細（"the close acceptance record targets revision X, but the current issue revision is Y; reusing a past acceptance result is refused — re-run the case-close mechanical steps"）。
- **根本原因**: 終了判定記録（`.agentdev/close-acceptance/issue-{N}.json`）の targetRevision は close 時点の Issue updated_at との一致を要求する。コメント投稿を含むあらゆる Issue 書込みが updated_at を更新するため、記録生成〜close 間の書込みは記録を無効化する。順序規律「Issue 書込みを挟まず直ちに issue_close」の「書込み」にコメント投稿が含まれることを実行時に再認識した。
- **自律対応内容**: 現行 revision（16:13:52Z）で機械工程を冪等再実行して記録を再生成し、書込みを挟まず直ちに issue_close を成功。close 後に comment_update で完了記録コメントの判定根拠が引用する targetRevision を最終値へ修正し、記録を回収した。以後の 4 子（#4549〜#4552）は「本文確定 → fresh read → 機械工程 → 直ちに close → close 後にコメント投稿 → 記録回収」の順序で再発なし。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（fail-closed 挙動は仕様どおり。運用順序の知見）
- **横展開観点**: 完了記録コメントは close 後に投稿する。判定根拠が終了判定記録の targetRevision を引用する場合は最終再実行の値を参照する。記録生成〜issue_close 間に comment_create 等の Issue・コメントへの書込みを挟まない。
- **再発条件**: 終了判定記録の生成〜issue_close の間に Issue 本文・コメントへの書込みを行う場合。
- **予防策候補**: case-close 手順文書へ「コメント投稿は close 後」の明示、fresh revision 取得を close 直前へ寄せる運用への整理。
- **想定反映先**: `agentdev-workflow-case-close` skill（close 手順の順序規律）
- **関連**: Issue #4548、完了記録コメント 8124722531、`src/common/tools/agentdev-gh/close-acceptance.ts`（verifyCloseAcceptanceForClose）
- **タグ**: `#case-close` `#agentdev-gh` `#終了判定記録`

---
