# agentdev-traceability scripts

- `src/check.ts`: sidecar・インライン宣言の 12 項目検証（`--root <repo>`）。
- `src/coverage.ts` / `src/impact.ts` / `src/links.ts` / `src/inventory.ts` / `src/derivations.ts` / `src/reuse.ts` / `src/relied-diff.ts`: 各種照会・解析 CLI。
- `lib/`: 共通パーサー・検証ロジック。
