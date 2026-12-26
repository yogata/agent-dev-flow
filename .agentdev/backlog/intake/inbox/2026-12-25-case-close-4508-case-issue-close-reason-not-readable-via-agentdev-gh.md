---
id: 2026-12-25-case-close-4508-case-issue-close-reason-not-readable-via-agentdev-gh
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。終了操作後の Issue の読取と完了記録コメントの観測から回収)
status: unreviewed
---

# case role の Issue の close 理由は `agentdev_gh` の issue_read では読み取れない（closeReason は null）

- **課題**: `issue_close`（reason: completed）で閉じた case role の Issue は、close 後の `issue_read` では state が `closed` として返るが、`closeReason` は null で返る（Root Case #4508 の close 後の読取で確認。子 #4510〜#4513 の完了確認時も同じだった）。Tool は close reason を追跡Issue（role: tracking）のみを対象に導出し、Case Issue は null を返す設計であるため、case-close の完了を理由込みで Tool だけで確認する経路がない。今回は読み取り専用の `gh issue view <番号> --json state,stateReason` の `COMPLETED` で確認した。
- **期待する処分**: case role の Issue の close 理由を読み取る入力を Tool の操作契約に加えるか、case-close の完了確認の手順に close 後の読取方法（`gh issue view` の `stateReason`）を明記するかの要否判断。判断は backlog-review に委ねる。
- **出典**: Issue #4508 の case-close の終了操作と close 後の読取。Issue #4508 の工程記録コメント 8067840911（観測 6）。
- **実証根拠**: `src/common/tools/agentdev-gh/contracts.ts` の 314 行と 492 行（`closeReason: "completed" | "not_planned" | null`）。`src/common/tools/agentdev-gh/tracking-schema.ts` の 94〜112 行（`deriveCloseReason` は追跡Issue 以外では null を返す）。`src/common/tools/agentdev-gh/specs-issue.ts` の 96 行（issue_read の closeReason の導出）。Issue #4508 に対する `issue_read` の成功結果（state closed、closeReason null）と `gh issue view 4508 --json state,stateReason,closedAt` の結果（`{"state":"CLOSED","stateReason":"COMPLETED","closedAt":"2026-12-25T13:56:45Z"}`）。
- **再発 (2026-12-26、Root Case #4518 の case-close)**: `issue_close` (reason: completed) の後の `issue_read` で state は `closed`、`closeReason` は null だった (updatedAt 2026-12-26T05:10:33Z)。今回は `gh issue view` による確認を実施していない。直接の `gh api` による読取は agentdev-gh-write-guard に block され (rule `gh api ambiguous`、副作用なし)、入力を変えた別コマンドで代替しなかった。close の事実は agentdev_gh の issue_close の読戻しの state で確認し、close 理由の独立確認の要否は利用者の判断に委ねた。同時登録の learning `2026-12-26-case-close-4518-github-read-route-upfront-no-alternative-route-after-guard-block` と intake `2026-12-26-case-close-4518-write-guard-blocks-labels-containing-gh-api-by-segment-tokenizer` を参照。
