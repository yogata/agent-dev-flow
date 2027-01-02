# case-close scripts

- `src/close_mechanical_steps.ts`: 完了判定の機械工程（必須ゲート検査・試験範囲選択検査・契約状態記録検査・終了判定）。
- `src/final-acceptance.ts`: 最終受入判定（偽陽性シナリオ拒否・母集団突合）。
- `src/verification-evidence-record.ts`: 検証証拠 7 要素の構築・読み戻し検証。
- `lib/gate-execution.ts` / `lib/definition-traceability-gate.ts`: ゲート実行・トレーサビリティ判定の共通部品。
- 試験実行: `bun test scripts/tests/`
