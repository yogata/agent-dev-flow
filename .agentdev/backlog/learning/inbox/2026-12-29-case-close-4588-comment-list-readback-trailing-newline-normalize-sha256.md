---
id: 2026-12-29-case-close-4588-comment-list-readback-trailing-newline-normalize-sha256
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。子 #4597 の case-close と #4599 の case-run 検証、および Epic の close 記録コメントの読み戻しで agentdev_gh の comment_list の本文の sha256 について case-run の統括が記録した観察を監督指示により登録)
status: inbox
---

## 2026-12-29: `agentdev_gh` の `comment_list` の読み戻し本文には GitHub 保存時の末尾の改行が含まれることがある。sha256 の突合は CRLF から LF への変換と末尾の改行の正規化の後に行う

- **問題事象**: 子 #4597 の case-close と子 #4599 の case-run 検証で、`comment_create` の成功結果の `bodySha256` と、`comment_list`（body_out_dir 指定）で読み戻した本文ファイルから計算した生の sha256 が一致しなかった。読み戻し本文は送信本文と同じ内容で、GitHub での保存時に末尾の改行が付いていたためである。Epic #4588 の最終 case-close でも同じだった（close 記録コメント 8185042286: 書込み応答 c12bf049…、読み戻しの生ハッシュ c2e9cc00…、正規化後 c12bf049…で一致）。
- **発生局面**: case-close と case-run（GitHub コメントの読み戻し確認）
- **検知方法**: 書込み応答の `bodySha256` と読み戻し本文ファイルの sha256 の機械比較（不一致）。読み戻し本文のバイト長と末尾の改行の有無の確認。
- **根本原因**: `agentdev_gh` の書込み応答の `bodySha256` は「CRLF を LF へ置換し末尾の改行を除去」した正規化後の値で、`comment_list` の body_out_dir は GitHub の保存本文（末尾の改行を含む）を LF 正規化で保存する。呼出し側が生のハッシュを比較すると不一致になる。
- **自律対応内容**: 読み戻し本文に CRLF→LF の置換と末尾の改行の除去を施してから sha256 を比較し、一致を確認した（Epic #4588 の close 記録コメント 8185042286 で実施）。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（Tool 側の正規化規約の不統一は既存 intake 4561・4546・4518・4588 に登録済み）
- **横展開観点**: agentdev_gh の sha256 の突合は、書込み応答が正規化後（末尾の改行なし）、`comment_list` の body_out_dir の読み戻しが末尾の改行あり、`issue_read` の body_out_file の読み戻しが raw、と使い分ける。比較の前に呼出し側で CRLF→LF の置換と末尾の改行の正規化を行う。
- **再発条件**: 読み戻し本文の生の sha256 を書込み応答の `bodySha256` と比較する場合。
- **予防策候補**: agentdev-issue-management の read-back 確認の手順へ、comment_list の body_out_dir の読み戻しに関する正規化の規約を明記する（既存 intake の処分に集約）。
- **想定反映先**: `agentdev-issue-management` スキル（read-back 確認）、`agentdev-workflow-templates`（記録コメントの手順）
- **関連**: Epic #4588（close 記録コメント 8185042286）、子 #4597・#4599、intake `2026-12-28-case-close-4561-agentdev-gh-read-vs-write-sha256-normalization-differs.md`、intake `2026-12-27-case-ready-4546-issue-write-result-sha-excludes-trailing-newline.md`、intake `2026-12-26-case-ready-4518-issue-update-response-sha-differs-from-readback-sha.md`、intake `2026-12-29-case-ready-4588-gh-issue-read-sha-raw-file-vs-write-normalized.md`、intake `2026-11-28-comment-body-trailing-newline-dropped.md`
- **タグ**: `#agentdev-gh` `#sha256` `#read-back` `#comment`
