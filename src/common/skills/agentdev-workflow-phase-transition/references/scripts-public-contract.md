# 決定的処理 script（公開操作契約）

## 決定的処理 script（公開操作契約）


遷移記録の保存・照会・後続候補の判別は、本スキル配下 `scripts/` の決定的処理 script が担う。

| script | 操作 |
|---|---|
| `scripts/src/lookup.ts` | 遷移記録の照会と identity 照合（mismatch・確認不能は非ゼロ終了で保留） |
| `scripts/src/apply.ts` | 遷移記録の保存（冪等。新規記録・既存検出を区別した JSON） |
| `scripts/src/resolve-successor.ts` | 後続候補の判別（終端・一意・複数の判別結果） |

実行は bun 起点で `bun ./.agents/skills/agentdev-workflow-phase-transition/scripts/src/apply.ts ...` 形式（配布投影側）または原本パス直指定。入出力引数と I/O 契約の詳細は `scripts/README.md` を参照する。
