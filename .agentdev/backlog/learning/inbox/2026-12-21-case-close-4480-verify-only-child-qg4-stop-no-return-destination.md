---
id: 2026-12-21-case-close-4480-verify-only-child-qg4-stop-no-return-destination
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、実行記録コメント 7881230224 の Capture 候補〔case-close Wave 2 初回の記録〕)
status: unreviewed
---

## 2026-12-21: ファイル変更なしを契約とする子 Issue の case-close が QG-4 で停止しても差し戻し先がない。停止理由の分類と再開条件を停止記録に書いて Definition の再合意へ戻った前例

- **問題事象**: 子 Issue #4484 と #4485 は「リポジトリのファイル変更なし」を契約とする verify-only closure だった。case-close の QG-4 で、対象の要件行（REQ-133-003・007・008）のトレーサビリティ check が missing-implementation と missing-verification で不合格となり停止した。子 Issue 自体は修正する対象を持たず、実装を担う case-run にも再実行の対象がないため、停止の差し戻し先がなかった
- **発生局面**: Root Case #4480 の case-close Wave 2 の初回（2026-12-21。停止記録コメント 7899403548〔#4484〕と 7899419310〔#4485〕）
- **検知方法**: case-close の QG-4（完了条件と証拠の照合）とトレーサビリティ check の終了コード 2
- **根本原因**: 定義PR が記録型の要件行の対応の作成を case-run / case-close へ deferred したが、対応を作成する実行単位がなかった（intake の `2026-12-21-case-close-4480-deferred-record-row-correspondence-no-execution-unit`）
- **自律対応内容**: 停止記録に停止理由の分類と再開条件（main の HEAD で当該行のトレーサビリティ check が終了コード 0 になること）を記載した。解消は req-define による Definition の再合意、case-revise（設計修正PR #4489）、case-ready（再入）を経て、監督が case-close を投入し直した。再開時には、再合意の反映 commit と main の HEAD でのトレーサビリティ check の終了コード 0、旧実行の終了を確認したうえで、実行構成表の行を failed から pending へ戻してから closing へ進めた（監督の承認）
- **ユーザー確認有無**: あり（判断主体である利用者から委任を受けた監督が再合意の判断と再開を承認した）
- **REQ・Decision・Design影響**: なし（契約上の空白は intake へ記録）
- **横展開観点**: verify-only closure の子 Issue では、QG-4 不合格の原因が Definition 側にある場合に差し戻し先がない。停止記録には「どの工程なら解消できるか」と「再開条件」を書く。再開時には実行構成表の状態の戻しを先に行う
- **再発条件**: 記録型の要件行の対応宣言を Definition が猶予したまま、verify-only closure の子 Issue を case-close するとき
- **予防策候補**: なし（契約上の空白は intake へ）
- **想定反映先**: なし
- **関連**: intake の `2026-12-21-case-close-4482-post-merge-qg4-failure-handling-gap`、`2026-12-21-case-close-4480-failed-child-case-close-resume-route-missing`、`2026-12-21-case-close-4480-deferred-record-row-correspondence-no-execution-unit`
- **タグ**: `#case-close` `#qg-4` `#verify-only` `#hold`

---
