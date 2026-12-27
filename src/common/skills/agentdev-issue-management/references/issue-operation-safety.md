# Issue 操作安全性手順

## 目次

- [起動環境障害の診断・回復](issue-operation-recovery.md)
- [委譲接続点と呼出形式・検索規律](call-form-and-search-discipline.md)
- [検索 0 件の二重確認・population 実測](search-zero-and-population.md)
- [作成後確認・リンク確認・内容検証・履歴保持](verification-and-history.md)
- [Epic 表更新・前後比較・全文置換・取りまとめ反映](update-and-reconcile.md)
- [安全ページ上限到達時の contingency](#安全ページ上限到達時の-contingency)
- [操作・role 別の受理フィールド対応表](#操作role-別の受理フィールド対応表)
- [gh CLI 読取補完の規律](#gh-cli-読取補完の規律ラベルなし列挙タイトル本文確認)
- [禁止事項](#禁止事項)

GitHub Issue の作成、更新、リンク、確認を安全に行うための手順。
本書は Custom Tool `agentdev_gh`（書き込みは Tool 内部の読み戻し検証で完了）と連携し、Issue 操作特有の安全性要件を補完する。
各手順の読み取りは Custom Tool `agentdev_gh` の読み取り操作に従うこと。
呼出形式・検索規律、検索 0 件・population 実測、作成後確認・リンク確認・内容検証・履歴保持、Epic 表更新・前後比較・全文置換・取りまとめ反映の詳細は、目次の各分担ファイルを参照する。

## `agentdev_gh` 標準呼出形式

Issue 本文、タイトルを書き込む操作（issue_create、issue_update、comment_create）は、標準呼出形式に従う。
本節は実測された呼出制約の手順化であり、Tool 操作契約の引数定義と併せて読む。書式参照、二重引用符回避、labels 引数、tracking 軸 3 規則、絞り込み規律、search トークン選択性、再試行判断、state 指定境界の詳細は [call-form-and-search-discipline.md](call-form-and-search-discipline.md) を参照する。

## 安全ページ上限到達時の contingency

安全ページ上限到達（operation-failed）時は、次の順で contingency 補完する。Tool 正規経路を第一とし、gh CLI による手動読取は operation-failed 時の補完手段として位置づける（読み取り系操作の gh 直接記述禁止を operation-failed 補完の範囲で緩和するものではない。書込み系は引き続き Tool 正規経路に限定する）。

1. **絞り込みの推送（Tool 正規経路）**: operation-failed 応答を受け取ったら、`search` 引数の絞り込みキーを見直して Tool 正規経路で再実行する。
2. **手動読取（operation-failed 時限定の補完手段）**: 絞り込み推送後も上限到達が解消しない場合に限り、`gh issue list --search <絞り込みクエリ> --json labels,number,title` の形式で手動読取し、Tool 操作で取得できなかった対象を補完する。読み取り限定であり、要求フィールドを目的に必要な範囲へ限定する。
3. **補完結果の確認**: 手動読取を使った場合は、search 条件と取得件数を検証記録へ残し、欠落の疑義を検証結果に残す。
4. **補完結果の機械検証（read-back 目視断定の禁止）**: 手動読取した本文や識別子の破損疑いは、read-back 目視の再読で断定せず、機械検証へ置き換える。検証対象トークン（識別子・パス）の filesystem 実在性を `fs.existsSync` で照合し、REQ/DEC 等の ID digit（数値）を本文と正規参照先で突合する。手順の正は知識文書 `llm-body-verification-filesystem-truth`「知識内容」節（LLM 送信本文の識別子破損疑いは read-back 目視で断定せず filesystem 実在性と ID digit 突合で検証する）であり、本節は contingency 補完結果への適用形を定める。

## 操作・role 別の受理フィールド対応表

`agentdev_gh` の受理フィールドは操作・role 別に異なる。呼び出し側は本対応表で受理可否を確認してから呼び出す（原本は SKILL.md「論理スキーマ（要約）」節と Tool 操作契約の受理仕様。物理ラベル写像の機械適用は Tool 内実装の責務であり、本表は呼出側の運用規律のみを扱う）。

| フィールド | issue_create | issue_update | issue_list | 備考 |
|---|---|---|---|---|
| `role` | 受理（tracking / case） | **不受理**（unknown-field 失敗） | 受理（絞り込み論理軸） | role の設定は起票時のみ。既存 Issue の role は変更しない |
| `kind` | **不受理**（unknown-field 失敗。本文標準構造の kind 項目として本文へ表現する） | **不受理**（unknown-field 失敗） | **不受理**（unknown-field 失敗） | kind の Tool 操作契約上の受理・導出・絞り込みは行わない |
| `trackingState` | **不受理**（unknown-field 失敗。起票時の状態は本文標準構造の状態保持節の初期値 起票 として本文へ生成する） | **不受理**（unknown-field 失敗。状態遷移は本文の状態保持節の更新として呼出側が行う。クローズは `issue_close` を使用） | **不受理**（unknown-field 失敗） | 追跡Issue状態の Tool 機械適用は行わない |
| `labels` | 必須（空配列も明示） | 省略時は追跡軸（role）ラベル維持 | tracking 論理軸写像入力専用 | Case Issue の work_type（maintenance 等）を通常ラベル（物理ラベル）として `labels` へ指定できる運用は任意であり、付与義務と起票時の既定付与は設けない |
| `role` と `labels` の同時指定 | tracking のとき可 | 不可（`role` が不受理のため） | 可（tracking 軸） | `role: case` と `labels` の組み合わせは起票時に Case Issue の work_type を指定する形として受理される |

## gh CLI 読取補完の規律（ラベルなし列挙＋タイトル・本文確認）

gh CLI による読取補完は、**ラベルフィルタなしの列挙**と**タイトル・本文確認**で行う。Case の正規識別に `case` ラベルを使用せず、`gh issue list --label case` 等のラベルフィルタの結果の完全性は保証されない。

- **ラベルなし列挙**: `gh issue list --state <state> --search <絞り込みキー> --json number,title` の形式で列挙する。Case Issue の絞り込みに `--label` を使用しない。絞り込みキーは search トークンの選択性指針に従う
- **タイトル・本文確認**: 列挙結果から目的の対象を特定した後は、`gh issue view <number>` または `agentdev_gh` の `issue_read` でタイトル・本文を取得して確認する。番号の近さ・部分一致だけでは対象を確定しない
- **gh CLI は読取専用**: gh CLI による補完は読み取りに限定し、GitHub 書込みを代替しない（既存の禁止事項どおり）

## 禁止事項

- GitHub Issue 操作は Custom Tool `agentdev_gh` へ委譲（gh コマンド直接記述禁止）
- Issue番号を確認せずに後続操作へ進むこと禁止
- Parent/Child リンクの片方向のみ確認して完了とすること禁止（双方向確認が必須）
- Epic テーブル更新後に VERIFY 操作を省略すること禁止
- `#{TBD}`/ `#{TBD_Wn}` 等のプレースホルダーが残存している状態で Issue 作成、更新を完了とすること禁止
- 更新前スナップショットを取得せずに `agentdev_gh` の issue_update 操作を実行すること禁止
- **子状態更新を closing 書き込み（case-close(#epic)）と取りまとめ反映、再試行の pending 戻し（case-auto、repairReady 確認後・再 dispatch 前）の 3 系統以外の経路（case-run の実行経路、再試行の pending 戻し〔repairReady 確認後・再 dispatch 前〕を除く case-auto の Wave 反復制御）が直接行うこと禁止**（per-Epic 単一書き手制約）。取りまとめ反映は「取りまとめ反映の部分成功区別と読み戻し再試行」節に従う
- 取りまとめ経路の複数対象の反映を、読み戻し突合なしで完了扱いにすること禁止（部分成功は成功扱いにしない）
- 読み戻し突合で反映済みと確認できた対象を再試行（再書込み・再投稿）すること禁止（重複投稿・重複実行の防止）
- 更新回復用のローカル記録に未反映内容と識別情報以外（作業定義、進行状態、判定結果等）を含めること禁止。回復記録を第二の作業定義・恒久状態源として扱うこと禁止
