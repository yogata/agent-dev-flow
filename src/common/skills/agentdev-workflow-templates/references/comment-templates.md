# コメントテンプレート

### コメントテンプレート


**分析・技術検討・レビューNG・対応記録テンプレート（投稿契機別）**

| テンプレート | 用途 | 対象コマンド | タイミング |
|---|---|---|---|
| `issue_comment_bug_analysis.md` | バグ分析結果 | case-open | Issue作成後コメント (バグ修正、軽微変更/リファクタリング、保守作業/ドキュメント、雑務) |
| `issue_comment_feature_technical.md` | 技術検討結果 | case-open | Issue作成後コメント (機能追加) |
| `issue_comment_review_ng.md` | レビューNG記録 | - | レビューNG時コメント |
| `issue_comment_feature_implementation.md` | 実装記録 | case-close | PRマージ後コメント (機能追加) |
| `issue_comment_bug_record.md` | 対応記録 | case-close | PRマージ後コメント (バグ修正、軽微変更/リファクタリング、保守作業/ドキュメント、雑務) |

**工程記録コメントテンプレート（Case Issue 記録契機）**

| テンプレート | 用途 | 対象コマンド | タイミング |
|---|---|---|---|
| `issue_comment_record_hold.md` | 工程記録（停止） | case-run | 記録契機「停止」: 確定した停止を報告された時点（途中報告を含む） |
| `issue_comment_record_decision_change.md` | 工程記録（判断変更） | case-run | 記録契機「判断変更」: 確定した判断変更・判断待ちを報告された時点 |
| `issue_comment_record_completion.md` | 工程記録（検証証拠） | case-run / case-close | 記録契機「検証証拠」: 検証のみで完了する Issue の証拠を記録する時 |

着手・引き渡し・再開を契機とするコメントは生成せず、対応するテンプレート実体は持たない。記録対象の正は `workflows/issue-lifecycle-records` Design「コメント種別と実装語彙」節である。

コメントテンプレートの本文は Read tool で読み込んで変数置換し、置換後の本文を UTF-8（BOM なし）の本文ファイルへ保存して、Custom Tool `agentdev_gh` の comment_create 操作の body_file で投稿する。テンプレートファイル名 `issue_comment_*.md` は用途識別子であり、Tool 操作名を指さない。同じ記録単位の内容の訂正（投稿の再試行による修正を含む）は、その記録単位のコメントの `comment_update` で行い、更新対象の特定と本文ファイルの作成の規律は `agentdev-issue-management` の Comment 利用規律に従う。
