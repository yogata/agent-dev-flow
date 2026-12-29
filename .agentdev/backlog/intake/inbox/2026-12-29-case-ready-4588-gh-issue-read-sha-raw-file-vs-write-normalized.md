---
id: 2026-12-29-case-ready-4588-gh-issue-read-sha-raw-file-vs-write-normalized
created_at: 2026-12-29T15:20:00+09:00
source: case-ready capture (Epic #4588〔RU-0363〕の case-ready STEP-6 で、issue_update 直後の issue_read の bodySha256 が送信本文と byte 一致であるのに書き込み時の sha256 と一致しない事象を観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# agentdev_gh の issue_read の bodySha256 は出力本文ファイルの raw hash であり、issue_create / issue_update の正規化後 sha256 と同一の規約でないことが agentdev-issue-management に明記されていない

- **課題**: `agentdev_gh` の `issue_read`（body_out_file 指定）の成功結果 `bodySha256` は、出力した本文ファイルの raw 内容（末尾の改行を含む）の sha256 である。`issue_create` / `issue_update` の成功結果 `bodySha256` は「CRLF を LF へ置換し末尾の改行を除去」した正規化後の本文の sha256 である。agentdev-issue-management は書き込み系操作の VERIFY 手順（成功結果の sha256 と、送信本文ファイルに同一の正規化を施して計算した値の機械比較）のみを定め、読み戻し結果の sha256 の正規化規約を定義しないため、呼出側が読み戻し sha256 を書き込み時の sha256 と突合させると、byte 一致の本文でも MISMATCH と誤検出する。
- **実証根拠**: Epic #4588 の更新（issue_update の bodySha256 `a30b7514a4051ab2a2539bee1153e84b770307332541431e60af9d79e156abe3`）と直後の issue_read（bodySha256 `9b44bbb1cd77d75eaada456d9d63441ba8f6fb58bf17ada9fe157de0c0b29c26`）。読み戻しファイルと送信本文ファイルは byte 一致（Buffer.equals true、27591 文字、163 行、行 diff 0 件）。読み戻しファイルを同一の正規化にかけると `a30b7514…` に一致し、raw のままでは `9b44bbb1…` に一致する。子 #4590 も同一の関係（書き込み `13934cff80a06c28aac6cca5e6f6bd684157def5e37c428dbf7ab857348a20e9`、読み戻し `23a79d2b9da23ae194126c12afcdad61095acb4eff15153ff70f813d1b55e55f`、byte 一致）。Epic と子 10 件の読み戻し 11 ファイルすべてで raw hash が tool 報告値と一致し、送信本文ファイルと byte 一致した（case-ready の検証記録）。
- **期待する処置**: backlog-review で、(1) agentdev-issue-management の「read-back 確認」手順へ、issue_read の bodySha256 が body_out_file の raw 内容の sha256 である旨と、読み戻しの検証は本文ファイルとの byte 比較または raw hash 比較で行う旨を明記する、(2) Tool の issue_read の bodySha256 を書き込み系と同一の正規化に揃える、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Epic #4588 の case-ready STEP-6（Root Case 本文更新と子 Issue 10 件の読み戻し検証）。
