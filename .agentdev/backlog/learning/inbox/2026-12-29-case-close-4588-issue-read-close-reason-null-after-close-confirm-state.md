---
id: 2026-12-29-case-close-4588-issue-read-close-reason-null-after-close-confirm-state
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4592 の case-close と Epic の close で issue_read の closeReason が空の値を返したことについて case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: `issue_read` は close の直後に `closeReason` が null で返ることがある。close の確認は state が closed であること（と GitHub の stateReason）で行う

- **問題事象**: 子 #4592 の case-close で、`issue_close`（reason = completed）が成功した直後の `issue_read` が、state は closed を返しながら closeReason は null を返した。Epic #4588 の最終 close（2026-12-29T12:06:57Z）でも同じで、agentdev_gh の issue_read は state closed・closeReason null、GitHub の読み取り（`gh issue view 4588 --json state,stateReason`）は CLOSED / COMPLETED だった。
- **発生局面**: case-close（issue_close の直後の読み戻し確認）
- **検知方法**: issue_read の結果の closeReason と state の確認。GitHub の stateReason の読み取り。
- **根本原因**: Tool は close reason を追跡Issue（role: tracking）のみを対象に導出し、Case Issue（role: case）は null を返す設計である（既存 intake `2026-12-25-case-close-4508-case-issue-close-reason-not-readable-via-agentdev-gh` に記載）。
- **自律対応内容**: close の事実は issue_close の読み戻し（fail-closed）と issue_read の state = closed で確認し、close の理由は読み取り専用の `gh issue view <番号> --json state,stateReason` の COMPLETED で確認した。close 記録コメントに closeReason が null になり得る旨を明記した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Case Issue の close の確認は state = closed を証拠とし、closeReason = null を close の失敗や理由の欠落と誤読しない。理由の独立確認が必要な場合は `gh issue view --json state,stateReason` を使う。
- **再発条件**: case role の Issue を issue_close した直後に issue_read で closeReason を確認する場合。
- **予防策候補**: case-close の references の close の確認手順へ「closeReason は case role では null になり得るため state = closed で確認する」ことを明記する（既存 intake 4508 の処分に集約）。
- **想定反映先**: `agentdev-workflow-case-close` references、`agentdev-issue-management`（Issue の確認手順）
- **関連**: Epic #4588（close 記録コメント 8185042286）、子 #4592（close 記録コメント 8182381883）、intake `2026-12-25-case-close-4508-case-issue-close-reason-not-readable-via-agentdev-gh.md`
- **タグ**: `#agentdev-gh` `#issue_close` `#read-back` `#case-close`
