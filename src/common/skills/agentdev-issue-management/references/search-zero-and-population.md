# 検索 0 件の二重確認・population 実測

本ファイルは agentdev-issue-management SKILL.md の補助資料 issue-operation-safety.md の分担資料であり、search 0 件帰着の二重確認、server-side search の偽陰性に対する呼出側規律、population の実測、issue_update の引数制約を扱う。
呼出形式・絞り込み規律は [call-form-and-search-discipline.md](call-form-and-search-discipline.md) を参照する。

## search 0 件帰着の二重確認と population 実測

### search 0 件帰着の二重確認

`issue_list` の `search` 結果が 0 件でも、対象 Issue が存在しないとは直ちに判断しない。検索 index 遅延等で実在と検索結果が不一致となることがあるため、次のいずれかで対象の存在を二重確認する。

1. 対象が特定できる場合は `agentdev_gh` の `issue_read` で対象を直接参照する
2. 対象番号が不明な場合は `gh issue list` の読み取りで存在を確認する（gh CLI による書込みには使用しない）

gh CLI は読取専用の確認に限り、GitHub 書込みを代替しない。search index の反映を待つ sleep・ポーリングは行わず、観測事象は[「観測 known-issues」節](issue-operation-recovery.md#観測-known-issues運用時発見事象の蓄積)へ記録する。

### server-side search の偽陰性に対する呼出側規律

`issue_list` の server-side search はタイトル検索限定（`in:title`）の tokenized 照合であり、本文検索ではない。Tool は search/issues エンドポイントへ `in:title` qualifier 付きで推送する。このため、タイトルに識別子がなく本文にのみ実在する Issue は、トークン正規化とは無関係に search の一致対象から除外される。加えて、GitHub search は検索クエリをトークンへ正規化して一致判定するため、ハイフン入り識別子（REQ 番号等のハイフンを含む識別子）はハイフンを区切りとしたトークンへ分割された正規化形で解釈される。この正規化形の不一致により、タイトルに識別子が実在しても search で 0 件帰着する偽陰性が発生し得る。

- **本文実在識別子は search の一致根拠にならない**: タイトルに識別子がなく本文にのみ実在する場合の 0 件帰着は、index 遅延等の一時的な偽陰性ではなく、`in:title` 限定の仕様による構造的な除外である。本文の識別子実在を確認する場合は `issue_read` の直接参照で本文を取得して照合する

- **空配列成功応答は不存在の証拠としない**: `issue_list` の server-side search が成功応答で空配列を返しても、それを対象 Issue の不存在の証拠として扱わない。成功応答は検索条件に一致した件数が 0 であったことのみを示し、対象の不存在を保証しない
- **unfiltered fallback（フィルタを外した一覧取得での再確認）**: 冪等検証（重複生成の防止等、不在確認を目的とする検証）では、フィルタを外した一覧取得での再確認を行う。`search` を外した `issue_list`（`state` 等の他の条件は維持）または `gh issue list` の読み取りで候補を列挙し、目的の識別子の実在・不在を実測で判定する（gh CLI による書込みには使用しない）。偽陰性疑いの対象が特定できる場合は「search 0 件帰着の二重確認」の `issue_read` 直接参照を先に用いる

### population の実測

closed 等の広範囲な population を実測する場合は、`search` なしで `state` 単位の `issue_list` を実行し、必要に応じて `role` 等の論理軸 labels で絞り込む。`search` トークン方式は、検索対象を実効的に絞り込む必要がある検索用途に限定する。選択性の低いトークンを使った population 実測は、0 件帰着を不在と誤解するリスクがある。

### issue_update の引数制約

- `issue_update` は `role` を受理しない（`unknown-field` 失敗）。`role` の設定は `issue_create` 専用である。kind と trackingState も Tool 操作契約から削減済みであり、`unknown-field` 失敗となる（本文標準構造への集約。追跡Issue状態の遷移は本文の状態保持節の更新として呼出側が行い、Tool は機械適用しない）。`issue_update` で `labels` を省略した場合は追跡軸（role）の現行値が維持される
- `invalid-input`（`unknown-field`）の構造化失敗は同一引数で再試行せず、不正な引数を修正してから再実行する
