✅ inspect-docs 完了

完了ワークフロー:inspect-docs workflow（backlog-auto stage 1）
対象: docs全体（REQ {active_count}件/ Decision {decision_count}件/ Design {spec_count}件/ guides {guide_count}件）
結果:
 - レビュー観点: {観点リスト}
 - 検出事項: {finding_count}件
 - 推奨経路: {route_summary}
 - req-define入力案: {draft_count}件（{0件の場合は「該当なし」}）
 - 待ち行列滞留: {queue_retention_days}日（最古エントリの検出事項ファイル名 timestamp 起算。{0件の場合は「滞留なし」}）
検証結果: ✅ OK
git 永続化: commit: {hash}, push: {成功/失敗}
次のコマンド:
 - 要件変更が必要な場合:/agentdev/req-define
 - 実装逸脱の場合: 該当Issueを blocked 化し、Root Case 指定の正規再開経路（req-define / case-revise を再開入口とする）へ従う
 - 問題なしの場合: なし


