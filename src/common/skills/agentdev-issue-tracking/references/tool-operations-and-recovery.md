# Tool 操作と復帰手順の詳細

> **文脈**: 本ファイルは `agentdev-issue-tracking` の詳細手続きであり、SKILL.md が要約する操作別の Tool 操作契約と状態遷移、`issue_list` の絞り込み挙動、Tool 呼出の 3 規則、verification-incomplete 復帰手順を定義する。
> 分岐の入口は SKILL.md「状態遷移と Tool 操作の対応（要約）」節と「Tool 呼出の 3 規則（要約）」節である。

## 状態遷移と Tool 操作の対応

| 操作 | Tool 操作契約 | 状態遷移 |
|---|---|---|
| 起票 | `issue_create`（role: tracking。labels は必須引数のため空配列も明示する。本文標準構造の kind 項目と状態保持節の初期値を本文へ生成する） | （新規）→ 起票 |
| 更新 | `issue_update`（title、body、labels。本文の状態保持節の更新は本文更新として行う） | 状態不変 |
| 検討経過の追加 | `comment_create`（number、body 付き） | 状態不変 |
| 検討中への遷移 | `issue_update`（本文の状態保持節を検討中へ更新） | 起票/保留/実行準備完了 → 検討中 |
| 保留 | `issue_update`（本文の状態保持節を保留へ更新。保留理由と再評価条件を本文へ整備） | → 保留 |
| 実行準備完了 | `issue_update`（本文の状態保持節を実行準備完了へ更新） | → 実行準備完了 |
| 解決 | `issue_update`（本文の状態保持節を解決済みへ更新。解決結論を本文へ記録） | → 解決済み |
| クローズ | `issue_close`（reason: completed / not_planned） | 解決済み等 → クローズ済み |
| 再オープン | `issue_reopen` | クローズ済み → 検討中 |
| 検索・参照 | `issue_list`（絞り込み軸 role、state、labels、search を Tool へ指定して列挙）、`issue_read`、`comment_list`（Comment の時系列読取） | - |

クローズの reason は、反映完了によるクローズで `completed`、対応不要の確認完了を経由したクローズで `not_planned` を使う。

再オープンはクローズ済みから検討中（in-discussion、再検討）へ遷移させる。再オープンによって role と通常ラベルを失わない。追跡状態の遷移は本文の状態保持節の更新として呼出側が行い、Tool は状態ラベルの再付与による遷移を機械適用しない。ローカル版は role: case のローカルIssueに対する reopen を拒否する（role: case の状態遷移は終端状態からの遷移を定義しないため）。

`issue_list` の絞り込み軸（role、state、labels、search）は呼出引数として指定し、Tool がサーバ側の絞り込みクエリとして解決する。Tool は必要なページをすべて取得して完全一覧として返すため上位層はページングを指定せず、安全上の上限によって完全取得できない場合は不完全な一覧を成功結果として返さない。

## Tool 呼出の 3 規則（tracking 軸限定）

追跡Issue（role: tracking）の操作で、Tool 呼出形式に起因する失敗と検証漏れを予防するため、次の 3 規則を適用する。本節の規則は追跡軸の操作に限定する（Case Issue の操作手続きは case-open / case-run / case-close 側の参照先に従う）。Tool 内部実装の変更を前提とせず、呼出形式の運用で予防・復帰する。

1. **labels 省略の取扱い**: `issue_create` の labels 引数は操作契約上必須であり、ラベルを付けない場合も空配列を明示する。`issue_update` で labels を省略した場合、Tool は追跡軸（role）のラベルを維持する。呼出側で追跡軸の物理ラベル名を指定・除去して写像を再実装しない
2. **read-back 確認**: 書き込み系操作（`issue_create`、`issue_update`、`comment_create`、`issue_close`、`issue_reopen` 等）の成功応答は Tool 内部の読み戻し検証済みである。呼出側は成功応答をもって反映確認として扱い、機械的な同一内容の再読込を重複実行しない（状態遷移の意味確認など、読み取りに独立の目的がある場合はこの限りでない）
3. **論理値指定**: role は Tool 操作契約の論理値で指定する。kind と追跡Issue状態は本文標準構造の項目として本文へ表現し、物理ラベル名を呼出側から指定しない（物理ラベル写像は Tool 内実装の責務）

### 操作・role 別の受理フィールド対応表と gh 読取補完規律への参照

操作別の受理フィールド差異（`role` は issue_create / issue_list 専用、kind と trackingState は Tool 操作契約から削減済みで本文標準構造へ集約、Case Issue の work_type は物理ラベルを `labels` へ指定）は、受理フィールド対応表として安全手続き側の `agentdev-issue-management` references `issue-operation-safety.md`「操作・role 別の受理フィールド対応表」節へ集約する。呼出側はその対応表から受理可否を確認する。

gh CLI による読取補完（Case の正規識別に `case` ラベルを使用せず、ラベルフィルタの結果の完全性を保証しない）は、ラベルなし列挙＋タイトル・本文確認の規律で行う。正は同 reference「gh CLI 読取補完の規律（ラベルなし列挙＋タイトル・本文確認）」節である。

### verification-incomplete 復帰手順（fail-closed）

書き込み操作の読み戻し検証に失敗した場合、Tool は検証失敗として成功を返さない（fail-closed）。呼出側は verification-incomplete を成功扱いせず、次の順で復帰する。

1. 同一内容での再試行（一時的な書き込み・検証失敗の吸収）
2. 読み取り操作（`issue_read`、`comment_list` 等）で現在状態を確認し、不足している節・コメントのみを再生成して再試行する
3. 再試行上限に到達した場合は停止し、失敗した操作・試行段階・再試行回数をユーザーへ報告する（自動的な代替手段へ切替えない）
