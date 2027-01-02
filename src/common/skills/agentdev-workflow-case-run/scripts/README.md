# case-run scripts

- `run-gate.ts`: 検証コマンドを実行し、一行サマリ（`result=pass|fail`）を stdout へ出して生ログを退避する。
- `record-comments.ts`: 記録コメント 3 契機（停止・判断変更・検証証拠）の必須項目検証と Issue 本文セクション（進行状況・結果）の構築・適用を行う。
- 試験実行: `bun test scripts/tests/`
