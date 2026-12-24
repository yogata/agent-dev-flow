---
id: 2026-12-25-case-close-4500-read-only-gh-api-body-files-when-running-server-rejects-comment-list-output-dir
created_at: 2026-12-25T03:49:01+09:00
source: case-close capture (Issue #4500〔Root Case、Epic〕の case-close。完了記録コメントの「読取の実施方法」と「理由・根拠」から回収)
status: inbox
---

## 2026-12-25: 稼働中サーバが comment_list の本文の出力先を拒否した場合は読み取り専用の gh api で本文ファイルを作り、書き込みは Tool に閉じる

- **問題事象**: 稼働中の Custom Tool サーバが comment_list の本文の出力先ディレクトリ（body_out_dir）を未知の field として拒否し、comment_list の出力から comment_update の本文ファイルを作る手順をそのまま実行できなかった
- **発生局面**: 運用（Epic #4500 の case-close。Epic 配下の Issue のコメント一覧の確認、PR 本文の読取、子 Issue の完了記録コメントに残った一時資材への参照の訂正）
- **検知方法**: comment_list の呼出しが invalid-input（unknown-field、処置継続可。代替として gh による読取と Web UI の利用を案内）を返した
- **根本原因**: サーバプロセスは起動時の build のまま動き、main に反映済みの操作契約と稼働中の実装が分離している。サーバの再起動は実行境界で禁止されている
- **自律対応内容**: ツールの処置案内に挙げられた読み取り専用の gh による取得（gh api の GET）でコメント一覧と PR 本文を取得し、UTF-8（BOM なし）・LF の本文ファイルを node の fs.writeFileSync で機械的に作成して、証拠の照合と comment_update の本文ファイルの作成に用いた。GitHub への書き込みはすべて Custom Tool agentdev_gh で行い、代替読取を使った旨と理由を完了記録コメントに記録した。稼働中サーバが受理する issue_read の body_out_file はそのまま用いた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（運用上の回避であり、要件と Design の変更は不要。手順への明記の要否は intake として起案）
- **横展開観点**: Tool の読取操作が稼働中サーバで受理しない入力に依存する手順は、読み取り専用の gh による取得と本文ファイルの機械的な作成で代替できる。書き込みは Tool に閉じ、検証証跡には代替読取を使った旨とその理由を記録する。代替読取で作った本文から comment_update の本文を作る場合は、変更が意図した行のみであることを投稿前に機械的に確認し、更新後は手順どおり sha256 を比較する
- **再発条件**: Tool の読取操作に任意入力を加える変更が main に反映された直後の工程を、反映前の build のサーバプロセスで実行するとき
- **予防策候補**: Tool の入力を加える変更の反映後、当該入力に依存する手順の実行前に稼働中サーバがその入力を受理するかを確認する。受理しない場合の読取の代替経路を呼出形式に明記する
- **想定反映先**: `agentdev-issue-management`（comment_update の本文ファイルの作成手順）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4500、learning `2026-12-25-case-close-4503-running-server-keeps-start-build-close-verification-with-runner`（検証境界について同じ原因を扱う）
- **タグ**: `#case-close` `#custom-tool` `#comment-list` `#運用回避`

---
