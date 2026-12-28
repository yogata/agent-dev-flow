---
id: 2026-12-29-case-close-4566-mechanical-gate-spec-from-stale-precedent-positional-root
created_at: 2026-12-29T01:45:00+09:00
source: case-close capture (Epic #4566〔RU-0361〕stage 3 の case-close #4568。機械工程入力の gate 仕様を過去の証跡から写した際に checker の CLI と乖離し、1 回の機械工程が失敗した運用から)
status: unreviewed
---

# close_mechanical_steps の gate 仕様（配布依存境界 checker の root 指定）を過去の証跡から写すと現行 CLI と乖離する。既知 gate 引数契約の事前検証は配布依存境界 checker の引数を検証していない

- **課題**: `close_mechanical_steps.ts --validate-input` の既知 gate 引数契約（preValidateGateSpec）は、全量整合性チェックの cli.ts と traceability check の check.ts の引数を検証するが、配布依存境界 checker（`check_distribution_boundary.ts`）の引数は検証対象外である。過去の case-close の証跡（.agentdev/tmp/case-close-4469）に残っていた positional の root 指定をそのまま写すと、checker は「This command does not take positional arguments」で終了コード 2 となり、`full-integrity-suite` と `verification-scope-selection` の 2 step が fail として機械工程が exit 1 で終わる（validate-input は pass するため事前に検出できない）。
- **実証根拠**: Issue #4568 の case-close（2026-12-29 00:46 JST）。初回の pre-merge 機械工程が exit 1。原因は gate 仕様の `--profile source --json <worktree>`（positional）。`--root <worktree> --profile source --json` へ修正して再実行し exit 0・success。PR 側の不備ではなく機械工程入力の組立側の誤りだった。
- **期待する処置**: 配布依存境界 checker を既知 gate 引数契約に加え、`--root` の必須・positional の拒否を `--validate-input` の段階で検出する。または case-close の references に同 checker の gate 仕様の正規形（`--root`・`--profile`・`--json`）を明記し、過去の証跡から写さない運用を規定する。
- **出典**: `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts`（KNOWN_GATE_ARG_CONTRACTS・preValidateGateSpec）、`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts`、Issue #4568 の完了記録コメント（https://github.com/yogata/agent-dev-flow/issues/4568#issuecomment-8155944480）。
