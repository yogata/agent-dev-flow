# 決定的処理 script の公開操作契約

> **文脈**: 本ファイルは `agentdev-phase-theme-collaboration` の詳細契約であり、SKILL.md の要約に対する script ごとの引数（入力）と出力の一覧を定義する。実行方法と出力 JSON の詳細は `scripts/README.md` を参照する。
## 決定的処理 script（公開操作契約）

| script | 操作 | 入力 | 出力 |
|---|---|---|---|
| `scripts/src/handoff-check.ts` | 持出し文書の構成検証 | `--input`（持出し文書パス。`-` で stdin） | 必須4要素と機密検出の結果（JSON） |
| `scripts/src/receive.ts` | 戻り入力の受理・採否記録生成 | `--input`（戻り入力。`-` で stdin）、`--adopt`（明示採用、repeatable）、`--prior`（JSON）または `--prior-received`（受領記録、repeatable。`--prior` と併用不可）、`--prior-label`、`--provenance`（repeatable。全体既定または項目別） | 採否記録（JSON） |
| `scripts/src/revision-record.ts` | 完了済み過去工程の改訂実行記録の生成 | `--impact`（依拠版基準の影響評価の入力。省略可）、`--items`（下流対象ごとの処置結果。`-` で stdin）、`--approval`（承認の対象・内容・範囲。必須）、`--notice`（通知の時点区分、repeatable） | 改訂実行記録（JSON） |
| `scripts/src/themes.ts` | テーマ一覧の導出・旧新解決・未決連携・採用主張の照合 | `--themes-file`、`--pending-file`、`--resolve-old`、`--assess-adoption true` | 導出結果（JSON。`--assess-adoption true` で採用主張の分類を含める） |
| `scripts/src/received.ts` | 受領済み知見の照会 | `--dir`（received ディレクトリ）、`--theme` | 受領情報の一覧（JSON） |
| `scripts/src/reflection.ts` | 採用項目と正規成果物の機械照合（反映済み・未反映の列挙） | `--items`（採用項目 JSON。`-` で stdin）または `--received`（受領記録ファイル）、`--artifact`（正規成果物パス、repeatable） | 項目ごとの照合結果と件数（JSON） |
