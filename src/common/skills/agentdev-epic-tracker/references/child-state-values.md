# 子状態値定義

## 子状態値定義


子Issue 実行状態 enum（lifecycle-state-machine Design「二層状態モデル」「階層合成」参照）:

| 値 | 意味 | 設定主体 | 終端状態 |
|---|---|---|---|
| `pending` | 依存 Issue または前 Wave の完了待ち。異常ではない | case-ready（実行構成表初期値） | いいえ |
| `completed` | Issue の実装、検証、必要な case-close が完了した状態 | case-close | はい |
| `blocked` | 要件曖昧性、外部副作用、権限不足、矛盾等により自動継続できない状態 | case-close（実行結果から確定） | はい |
| `failed` | 実装、検証、CI、PR 作成などの実行結果として失敗した状態 | case-close（実行結果から確定） | はい |

`ready` と `running` は runtime 実行状態であり、子状態4値には含まれない。Epic自動クローズ判定では `completed` を終端として扱う（`blocked`/ `failed` は終端だが自動クローズ完了とはみなさない）。

**永続状態遷移**: Epic Issue 本文（永続状態）に書き込まれるのは `pending` → `completed`/ `blocked`/ `failed` の遷移と、再試行時の継続条件成立と旧実行終了確認による `pending` 戻しである（取りまとめによる記録契機別の状態反映を含む）。
