# 委譲接続点と呼出形式・検索規律

本ファイルは agentdev-issue-management SKILL.md の補助資料 issue-operation-safety.md の分担資料であり、委譲接続点と本文受け渡し、`agentdev_gh` 標準呼出形式の適用形、issue_list の絞り込み規律、search トークンの選択性、再試行判断、state 指定の適用境界を扱う。
検索 0 件の二重確認・population 実測は [search-zero-and-population.md](search-zero-and-population.md)、安全ページ上限到達時の contingency は issue-operation-safety.md を参照する。

## 委譲接続点と本文受け渡し

case-open がサブエージェントへ本文生成を委譲する接続点（STEP-2、STEP-4）では、本文候補をメッセージ本文ではなくファイルパスで受け渡す。

- サブエージェントは生成した本文候補をファイルへ保存し（UTF-8 BOM なし・LF。ファイル I/O の実装詳細は Custom Tool `agentdev_gh` が所有）、親エージェントへはファイルパスを返す
- 親エージェントは受領したファイルの内容を変更せず Custom Tool `agentdev_gh` の操作引数として渡す。本文テキストをメッセージ本文で再送、再構成（空行圧縮、見出し前後のスペース化、改行正規化）してはならない
- これにより、サブエージェント→親エージェント間のメッセージ本文圧縮、Markdown レンダリング正規化による LF・空行欠損を構造的に排除する
- 親エージェントが本文修正（変数置換漏れ、進行状況日時の設定等）を行う場合も、修正後の本文を改めてファイル保存し、そのファイルをファイル経由で渡す（同一のファイル経由規定）

## `agentdev_gh` 標準呼出形式

Issue 本文、タイトルを書き込む操作（issue_create、issue_update、comment_create）は、次の標準呼出形式に従う。
本節は実測された呼出制約の手順化であり、Tool 操作契約の引数定義と併せて読む。

### タイトル書込みの書式参照

- issue_create、issue_update の title 引数で Issue タイトルを書き込む際は、Issue の役割に応じた書式（`<workflows/issue-title-policy>` Design〔Issue タイトル記述規則〕を参照。追跡Issueは Tracking 接頭辞書式）に従う。本手順は書式を複製せず、書式の具体と付与・更新の場面は同 Design を参照する

### 本文・タイトルの二重引用符回避

- 本文・タイトルは二重引用符を含めない。引用を表す箇所はバッククォート引用に統一する
- 二重引用符を含む超長の本文は、ハーネス側の JSON 解析で失敗する（JSON Parse error）
- 呼出が JSON Parse error で失敗した場合は、引用符置換（本文・タイトル内の二重引用符をバッククォートへ置換）→ 本文短縮 の順で再試行する

### issue_create の labels 引数の明示

- issue_create 操作の labels 引数は操作契約上必須である。ラベルを付けない場合も `labels: []` を明示して呼び出す

### tracking 軸操作の 3 規則（labels 省略・read-back 確認・論理値指定）

追跡Issue（role: tracking）の操作では、次の 3 規則を標準呼出形式に重ねて適用する。規則の正は `agentdev-issue-tracking` SKILL.md「Tool 呼出の 3 規則（tracking 軸限定）」節であり、本節は安全手続き側の適用形を定める（agentdev_gh 内部実装の変更は前提としない）。

- **labels 省略**: `issue_create` は labels 必須（空配列も明示）。`issue_update` で labels を省略した場合、Tool は追跡軸（role）のラベルを維持する
- **read-back 確認**: 書き込み系操作の成功応答は Tool 内部の読み戻し検証済みであり、成功応答をもって反映確認として扱う。機械的な同一内容の再読込を重複実行しない
- **論理値指定**: role は Tool 操作契約の論理値で指定し、物理ラベル名を呼出側から指定しない。kind と追跡Issue状態は本文標準構造の項目として本文へ表現する

verification-incomplete（読み戻し検証失敗）時は、Tool は検証失敗として成功を返さない（fail-closed）。同一内容リトライ → 読み取り操作で現在状態を確認しての内容再生成 → 停止とユーザー報告、の順で復帰する（自動的な代替手段へ切替えない）。

### issue_list の絞り込み規律と上限到達時 contingency

`issue_list` 操作を Issue 検索に使う場合、次の 2 規律を標準呼出形式に重ねて適用する。規律の正は `agentdev-issue-tracking` Design「確定事項」の物理写像表（issue_list の labels 引数の規律）であり、本節は安全手続き側の適用形を定める。

- **search 併用必須**: `issue_list` を closed 等の広範 filter で実行する場合、`search` 引数（冪等キー語、REQ 番号、topic_slug 等の絞り込みキー）を必ず併用する。広範 filter を `search` なしで実行すると、closed Case 群等の累積 population の増加により、Tool 完全一覧契約の安全ページ上限へ構造的に到達して operation-failed となる
- **labels 引数は tracking 論理値専用（規律と受理能力の区別）**: `labels` 引数は ADF 呼出側の使用規律として追跡Issue論理軸（role）の物理マッピング入力に用いる。Tool の受理能力としては、Case 物理ラベル名（enhancement、bug、docs 等の通常ラベル）を `labels` 引数へ指定した絞り込みも有効であり（クライアント再フィルタ）、0 件帰着や無効にはならない。Case Issue は role: case と機械判定されるため、通常ラベルでは Case Issue を論理軸で絞り込めない。受理能力の存在は ADF 呼出側の使用規律の解禁を意味せず、新たな拒否機構も設けられていない。Case Issue の絞り込みは `labels` 引数を使用せず、`search` 引数と state の組み合わせで行う

### search トークンの選択性指針

`search` 引数に指定するトークンは、検索対象を実効的に絞り込める選択性を持つ語（冪等キー語、REQ 番号、topic_slug 等）を用いる。同一バッチの Case 群本文に頻出する相互参照トークン（兄弟 Case の RU 番号等）は選択性が低いため、単独の絞り込み根拠として用いない。search トークン単独で目的の絞り込みが満たせない場合は、`state` と role（tracking / case）の指定を併用して母集団を先に限定してから search トークンを適用する。**二段検証（Case #4093）**: ヒット 0 件で目的の対象を検出できなかった場合は、合意済み対象・目的から導出した主題語と対象 REQ 番号を併用した複数トークン再検索（topic_slug + 主題語 + REQ 番号）で母集団を再構成して再検索する。選択性の低い単独トークンでのヒット 0 件を「重複なし」の根拠としない（Case #3989/#3988 の重複 Root Case・重複設計 PR 作成実害の再発防止規律）。

### 決定的違反と一時的 API エラーの区別と再試行判断

operation-failed / API 失敗応答を再試行するか否かは、失敗の分類に応じて判断する。

- **決定的違反**: 絞り込み規律違反（search なしの広範 filter、labels への Case 物理ラベル指定、非選択的 search トークンの単独使用等）に由来する operation-failed は、同一呼出の再試行で解消しない。再試行せず、規律に適合するよう呼出側（絞り込み条件、search トークン選択性）を修正してから再実行する
- **一時的 API エラー**: network error、timeout、5xx 等の一時的な API 障害に由来する失敗は、同一呼出の再試行で解消し得る。分類の根拠がない場合はまず1回の同一呼出再試行を許容し、再試行でも失敗する場合は決定的違反として呼出側の修正へ戻す。再試行上限到達時は「Issue 内容検証」節の3段階リトライ（同一内容リトライ → 内容再生成 → 停止、ユーザー報告）に従う

### state: open 限定の適用境界

- `state: open` の指定は、既存 Case / Issue の冪等検出（重複生成の防止）を目的とする検索に限定して用いる
- クローズ済み Issue への参照後続検索（完了 Case の結果確認、過去判断の参照等）には state: open を付与しない。付与すると目的の対象（closed Issue）が母集団から除外される。closed を含む検索では search トークンの選択性をより高く保つ
