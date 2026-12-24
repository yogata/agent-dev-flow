# Comment 利用規律（検討経過の更新と削除）

## Comment 利用規律（検討経過の更新と削除）


検討経過は Issue コメントを正規の時系列履歴とする。Comment 系操作のうち、検討経過の追加は `comment_create`、Comment の時系列読取は `comment_list` を使う。

Comment の更新（`comment_update`）と削除（`comment_delete`）は、時系列履歴の整合を損なわない訂正（誤記修正、機密情報の除去、重複コメントの統合、直前誤投稿の訂正等）に限って適用し、履歴の意味を書き換える更新・削除は行わない。

`comment_update` を適用する場合の本文ファイルは、`comment_list` の本文ファイル出力で得た当該コメントの本文ファイルを機械的に編集して作る（呼出形式は [call-form-and-search-discipline.md](call-form-and-search-discipline.md)「comment_update の本文ファイルの作成」節）。コメント本文を文字列から再構成しない。commentId は本文ファイル出力の成功結果から取得し、完了条件や Issue 本文に固定しない。

Comment 更新・削除の適用可否判断規律の正は SKILL.md「Comment 利用規律（検討経過の更新と削除）」節であり、本節はその詳細である。Comment 系操作を利用する workflow、skill は独自の判断基準を追加定義せず、本節へ従う。

この規律は Comment の可変性を禁止せず、検討経過の本文内二重保持のみを禁止する（論理スキーマの検討経過行）。ローカル版では git 管理により、削除済みコメントも履歴から復旧可能である。
