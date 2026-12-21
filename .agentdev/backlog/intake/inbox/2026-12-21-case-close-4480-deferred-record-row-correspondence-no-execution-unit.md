---
id: 2026-12-21-case-close-4480-deferred-record-row-correspondence-no-execution-unit
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、実行記録コメント 7881230224 の Capture 候補〔case-close Wave 2 初回の記録〕)
status: unreviewed
---

# 定義PR が記録型の要件行の対応作成を case-run / case-close へ deferred する場合に、対応を作成する実行単位が存在しないことがある

- **課題**: 定義PR が、リポジトリのファイル変更を伴わない到達状態の要件行（記録型の要件行）について、implementation と verification の対応の作成を case-run / case-close へ deferred する場合、対応を作成する実行単位（子 Issue）が存在しないことがある。QG-2 の観点 9（対応先のない義務）は通過したが、実質は対応先のない義務だった。その結果、verify-only closure の子 Issue の case-close が QG-4 でトレーサビリティ check の missing-implementation / missing-verification を検出して停止し、Definition の再合意（req-define から case-revise、case-ready）まで戻る事態になった
- **期待する処分**: 実行構成の確定時（case-open の子 Issue 分割）または QG-2 で、deferred された対応の作成先を実行単位へ割り当てる規約を定める方針判断。割り当て先がない場合に QG-2 を不合格とする観点の追加
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、実行記録コメント 7881230224 の Capture 候補〔case-close Wave 2 初回の記録〕）
- **実証根拠**: 実行記録コメント 7881230224 の当該記録（識別子 865daa29bb88 時点の本文の 276 行目）。子 Issue #4484 と #4485 の停止記録コメント 7899403548 と 7899419310（再開条件は main の HEAD で当該行のトレーサビリティ check が終了コード 0）。解消は要件ドラフト `req-draft-req-133-traceability-declarations.md`（commit `7ff4f32419007ebbc78a778dfdfbd45a49e36d9d`）の再合意と設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）による
