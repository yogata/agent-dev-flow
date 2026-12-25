---
id: 2026-12-25-case-close-4508-comment-update-base-from-posted-body-when-list-output-rejected
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。完了記録コメントの更新時に親が観測)
status: inbox
---

## 2026-12-25: comment_list が本文の出力先を拒否し読み取り専用の gh api も guard で塞がれている場合は、投稿時の本文ファイルと sha256 で同一性を確認して comment_update の本文を作る

- **問題事象**: 稼働中の Custom Tool サーバが comment_list の本文の出力先の指定（`body_out_dir` と `body_out_file` のいずれも）を未知の field として拒否し、comment_list の本文ファイル出力から comment_update の本文ファイルを作る手順をそのまま実行できなかった。先行する learning が示す読み取り専用の `gh api` による代替は、本環境では `agentdev-gh-write-guard` により block されていた。
- **発生局面**: case-close（Root Case #4508 の完了記録コメント 8067840911 への機械工程の結果の反映）。
- **検知方法**: comment_list の呼出しが invalid-input（unknown-field [body_out_dir]）を返したこと。
- **根本原因**: サーバプロセスは起動時の build のまま動き、main の操作契約と稼働中の実装が分離している（learning `2026-12-25-case-close-4500-read-only-gh-api-body-files-when-running-server-rejects-comment-list-output-dir` と同じ原因）。`gh api` の block は `agentdev-gh-write-guard`（生 gh の WRITE 迂回検出 guard）による。
- **自律対応内容**: 出力先を指定しない comment_list で、対象コメントの updatedAt が createdAt と同一（`2026-12-25T13:45:55Z`、作成後の更新なし）であることを確認した。投稿時に body_file へ渡した本文ファイルに手順と同じ正規化（CRLF を LF へ置換し末尾の改行を除去）を施した sha256 が、comment_create の成功結果の bodySha256 と一致することを機械的に確認し、このファイルを comment_update の本文の基にした。編集は固定スクリプトによる置換・追記に限り、変更が意図した箇所のみであることを投稿前に確認した。更新後は手順どおり comment_update の成功結果の sha256 と編集後の本文ファイルの sha256 を比較した。GitHub への書き込みはすべて Custom Tool agentdev_gh で行い、代替の根拠は完了記録コメントに記録した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（運用上の回避。手順への明記の要否は intake `2026-12-25-case-close-4500-comment-list-body-out-dir-rejected-by-running-server-no-fallback-in-procedure` で起案済み）
- **横展開観点**: Tool の読取の本文ファイル出力が使えない場合でも、書き込みの成功結果の sha256 と作成後の更新がないこと（updatedAt と createdAt の一致）から、手元の投稿元ファイルが GitHub の本文と同一であることを機械的に証明できる。`gh api` が guard で塞がれている環境ではこの経路が最小の代替になる。書き込みは Tool に閉じ、代替の根拠を記録コメントへ明記する。
- **再発条件**: Tool の入力を加える変更が main に反映された直後の工程を、反映前の build のサーバプロセスで実行するとき。
- **予防策候補**: Tool の入力を加える変更の反映後、当該入力に依存する手順の実行前に稼働中サーバがその入力を受理するかを確認する。
- **想定反映先**: `agentdev-issue-management`（comment_update の本文ファイルの作成手順）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4508、learning `2026-12-25-case-close-4500-read-only-gh-api-body-files-when-running-server-rejects-comment-list-output-dir`、intake `2026-12-25-case-close-4500-comment-list-body-out-dir-rejected-by-running-server-no-fallback-in-procedure`、intake `2026-12-25-case-open-4508-gh-api-graphql-f-query-blocked-by-write-guard`
- **タグ**: `#case-close` `#custom-tool` `#comment-list` `#運用回避`

---
