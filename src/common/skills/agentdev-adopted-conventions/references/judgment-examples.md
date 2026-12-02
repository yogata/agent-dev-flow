# 実行例

本参照は SKILL.md の「公開操作契約（スクリプト一覧）」節から到達する resolve / evaluate の実行例である。

```bash
# 解決（採用宣言の確認と基準の特定）
bun src/resolve.ts --root <project-root> [--file <declaration-path>] [--scope <process-id>]

# 判定（基準に対する対象成果物の有無と成立根拠）
bun src/evaluate.ts --root <project-root> [--file <declaration-path>] [--scope <process-id>] [--check-path <artifact-path>] [--exclude <process>:<artifact-path>:<reason>]
```
