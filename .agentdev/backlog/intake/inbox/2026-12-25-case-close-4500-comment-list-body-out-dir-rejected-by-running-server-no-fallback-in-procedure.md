---
id: 2026-12-25-case-close-4500-comment-list-body-out-dir-rejected-by-running-server-no-fallback-in-procedure
created_at: 2026-12-25T03:49:01+09:00
source: case-close capture (Issue #4500〔Root Case、Epic〕の case-close。完了記録コメントの「読取の実施方法」と「理由・根拠」から回収)
status: unreviewed
---

# comment_list の本文の出力先指定が稼働中の Custom Tool サーバで拒否された場合に、comment_update の本文ファイル作成手順に読取の代替経路の規定がない

- **課題**: agentdev-issue-management の呼出形式は、comment_update の本文ファイルを comment_list の本文の出力先ディレクトリ（body_out_dir）指定で得た当該コメントの本文ファイルを機械的に編集して作る手順を定める。稼働中の Custom Tool サーバが起動時の build のままの場合、comment_list への body_out_dir の指定は未知の field として拒否され（invalid-input、処置継続可）、手順どおりに本文ファイルを得られない。手順には、この局面で読取をどう代替するかの規定がない。
- **期待する処分**: 稼働中サーバが入力を受理しない局面の読取の代替経路（読み取り専用の gh による取得と本文ファイルの機械的な作成）を呼出形式に明記するか、Tool の入力を加える変更の反映後にサーバを再読込する手順を用意するか等の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: Issue #4500 の完了記録コメント（検証証拠）。src/common/skills/agentdev-issue-management/references/call-form-and-search-discipline.md（「comment_update の本文ファイルの作成」節）。
- **実証根拠**: comment_list へ body_out_dir を指定した呼出しが unknown-field の invalid-input を返したこと（Issue #4500 の case-close で Epic 配下の Issue のコメント一覧を取得した際）。同じ入力が main の操作契約では comment_list の任意入力として定義され、契約テストで受理が確認されていること。稼働中サーバでは issue_read の body_out_file は受理されたこと。
