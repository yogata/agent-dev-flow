# 決定的処理 script（公開操作契約）

## 決定的処理 script（公開操作契約）


公開操作は `scripts/src/` 配下の 6 script である。

- `handoff-check.ts`: 持出し文書の構成検証
- `receive.ts`: 戻り入力の受理・採否記録生成
- `revision-record.ts`: 改訂実行記録の生成
- `themes.ts`: テーマ一覧の導出・旧新解決・未決連携・採用主張の照合
- `received.ts`: 受領済み知見の照会
- `reflection.ts`: 採用項目と正規成果物の機械照合

実行は bun 起点で、配布投影側（`bun ./.agents/skills/agentdev-phase-theme-collaboration/scripts/src/...`）または原本パス直指定で実行する。script ごとの引数と出力は `references/script-contract.md`、I/O 契約の詳細は `scripts/README.md` を参照する。
