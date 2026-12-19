---
id: 2026-12-20-case-close-4477-case-run-contract-test-enumeration-method-gap
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

# 契約試験の列挙手順が import による参照・値の pin・fixture 参照を検索対象にしていない

- **課題**: 変更した配布物を参照する契約試験の列挙を path・basename の文字列検索で行うと、変更 file を直接 import する試験、変更 README を規則で参照する試験、変更 .ts の値を pin する試験、変更 README の path を fixture として使う試験が漏れる。Issue #4477・PR #4479 では 4 file が漏れ、case-close の独立列挙で追加した。
- **期待する処分**: case-run の契約試験の特定・列挙の手順に、import graph（`from "…<変更 file>"`）と値の pin（toContain / toBe / toMatch に変更 file の値）と fixture 参照の検索を加える。
- **出典**: case-close の最終検証（Issue #4477 の検証証拠の記録コメント）。
- **実証根拠**: baseline: 2026-12-20、PR HEAD 5d4d29e92 で追加特定した 4 file（tim_declarations_contract.test.ts 5 tests・rules.test.ts 46 tests・assemble-draft-section.test.ts 29 tests・check_distribution_boundary.test.ts 29 tests）はすべて exit 0（証跡 `.agentdev/tmp/4477/close/run-gate/cc-contract-extra-*`）。
