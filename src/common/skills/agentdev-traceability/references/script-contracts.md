# 公開操作契約（スクリプト一覧）

### 公開操作契約（スクリプト一覧）


| スクリプト | 能力 | 引数 |
|---|---|---|
| `src/coverage.ts` | coverage | `--root` + `--req` または `--artifact` |
| `src/impact.ts` | impact | `--root` + `--req` または `--artifact` |
| `src/relied-diff.ts` | impact 拡張（差分候補） | `--root`、`--relied`、`--head`、`--paths`、`--downstream`、`--evidence-basis`、`--basis-note` |
| `src/check.ts` | check | `--root`（任意: `--req`、`--artifact`） |
| `src/derivations.ts` | derivations（導出 checker） | `--root` |
| `src/links.ts` | links | `--root` + `--artifact` |
| `src/inventory.ts` | inventory | `--root` |
| `src/reuse.ts` | reuse | `--root` + `--evidence`（任意: `--revision`） |

出力 JSON・check の12種検査・対応宣言の導出の詳細は scripts/README.md 参照。要点:

- Decision 対応の欠落は不合格に計上しない（対応完全性規則の任意役割）
- links の完全性検査は存在しない。不在は不合格に計上せず missing-* 判定の入力にしない
- check は構造検査のみを担い、pass は要求内容の充足（意味的品質）の証明ではない。`structuralOnly: true` が境界を機械的に明示する。意味的品質検証の恒久的なゲートを追加しない
- 検証スコープポリシーは `traceability/policy.yaml` から解決する。ポリシー不在時は全現行要件行を検証対応必須として扱う（安全側既定）。読取不能・schema 不適合は当該検査を不合格にする（fail-closed）
