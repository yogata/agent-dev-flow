---
id: 2026-12-21-case-close-4480-failed-child-case-close-resume-route-missing
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 3〔req-define から申し送られた契約上の空白〕)
status: unreviewed
---

# failed の子 Issue から case-close を再開する経路と、実行構成表の failed を pending へ戻す操作の所管が定められていない（case-run を再実行しない再開の場合）

- **課題**: case-auto の SKILL.md は stage 間の収束で failed を後続不能確定として扱い、Issue 入力について closed は再実行せず報告すると定めるが、failed の子 Issue の case-close を再開する入口と、実行構成表の failed を pending へ戻す操作の所管を定めない。子 Issue が「リポジトリのファイル変更なし」を契約とする verify-only closure で QG-4 不合格により failed になった場合、解消が Definition の再合意（req-define から case-revise、case-ready）で行われると case-run の再実行を伴わないため、どの工程が再開を担うかが定まらない
- **期待する処分**: failed の子 Issue の case-close 再開の入口（再開の判断主体、投入する工程、実行構成表の failed から pending への戻しの実施主体と時点）を case-auto または case-close のいずれかに正規の手順として記載する。case-run のやり直しで完了した子の戻しを扱う既存の intake `2026-12-21-case-close-4480-retried-child-needs-reset-before-closing` と併せて扱う
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 3〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 3。case-revise が関連文書（case-revise の references、req-file-manager の save-procedure.md、case-auto の SKILL.md）を読み、該当する手順の記載がないことを確認した記録がある。この Case では、子 Issue #4484 と #4485 が QG-4 不合格で停止したあと（停止記録コメント 7899403548 と 7899419310）、Definition の再合意と設計修正PR #4489 の merge を経て、2026-12-21 18:39 JST 以降の再開で監督が case-close を投入し直し、実行構成表の行を `reflect.ts reset` で failed から pending へ戻してから closing へ進めた（#4484 の完了記録コメント 7908468638。Design に手順の規定がないため監督が承認した）
