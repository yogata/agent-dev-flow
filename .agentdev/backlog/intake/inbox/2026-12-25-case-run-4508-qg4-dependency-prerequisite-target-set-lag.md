---
id: 2026-12-25-case-run-4508-qg4-dependency-prerequisite-target-set-lag
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 4 件の case-close を直列に実行した際に親が観測)
status: unreviewed
---

# QG-4 の依存パッケージ前置の対象ディレクトリ集合が、条件付き skip する型検査試験を持つ package と copy 投影側を含まない

- **課題**: QG-4 配布 references の「依存パッケージ前置」の対象ディレクトリ集合は `agentdev-project-extensions` の `scripts` と検査基盤の `scripts`（worktree 実体）の 2 つである。一方、full integrity suite には依存が未解決だと正式な skip になる型検査試験がある。子 Issue #4513 の PR #4516 で追加された `skill_scripts_typecheck.test.ts` は、agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の各 `scripts` の `node_modules` に `typescript` と `@types/bun` が無いと 3 件を skip する。新規 worktree で対象ディレクトリ集合の 2 つだけを整備するとこれらの試験は skip となり、skip は未実行として合格の根拠にできないため、full suite の合格には対象ディレクトリ集合を超える整備が必要になる。同じ参照は copy 投影側の `scripts`（`.opencode/skills/repo-agentdev-integrity/scripts`）も含まず、canonical 側だけを整備した worktree では全量整合性チェックの IR-016 が node_modules を copy 投影の欠落として計上する（構造上の課題は別 item 2026-12-25-case-run-4508-ir-016-counts-worktree-node-modules-as-missing-projection）。Wave 1 の case-close では、実行担当が各自の判断でこの 2 点を補った（子 Issue #4513 の case-close では worktree の 8 ディレクトリを整備、子 Issue #4510 の case-close では #4513 由来の 3 skill の scripts を整備し、canonical 側の整備物は copy 投影整合のために回収して両側なしで一致させた）。
- **期待する処分**: 依存パッケージ前置の対象ディレクトリ集合を、条件付き skip する型検査試験が参照する package と copy 投影側の `scripts` を含む形へ更新する（固定の列挙ではなく試験側の宣言から導出する方式も含めて検討する）。判断は backlog-review に委ねる。反映先候補は `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md` の「依存パッケージ前置」節（配布物のため agentdev-authoring Design の執筆基準に従う）。
- **出典**: 子 Issue #4512 と #4513 の case-close 実行時の依存整備の記録、PR #4514、#4515、#4516 の本文「Findings / Capture候補」の learning。
- **実証根拠**: `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md` の 335 行（対象ディレクトリ集合の定義）。`src/common/skills/repo-agentdev-integrity/scripts/tests/skill_scripts_typecheck.test.ts` の 38〜41 行（`node_modules` の `typescript` と `@types/bun` の実在で `test` と `test.skip` を切り替える）。観測日は 2026-12-25、main は c3c72e945。
