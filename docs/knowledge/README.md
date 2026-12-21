<!-- ADF-COVERS(implementation): REQ-010-078 -->
<!-- ADF-COVERS(implementation): REQ-056-001 -->
<!-- ADF-COVERS(implementation): REQ-060-004 -->
<!-- ADF-COVERS(implementation): REQ-091-004 -->
# 知識（Knowledge）

docs/knowledge/ はプロジェクト知識（プロジェクト固有の再利用可能な判断材料）の正規配置領域である。
所有と workflow 利用の契約は [REQ-056](../requirements/REQ-056.md) が正、配置基準の執筆時判断は [document-type-responsibilities Design](../designs/responsibilities/document-type-responsibilities.md) を参照する。
本 README は領域の案内であり、知識文書そのものではない。

## 配置規約

- 1知識1 Markdown ファイルとする（REQ-056-001）
- ファイル名は kebab-case の slug とし、固定 ID 採番を持たない（REQ-056-001）
- frontmatter は title、created、updated を必須とする（patterns Design「Knowledge frontmatter 規約」）
- 本体は知識内容、適用条件、適用対象、根拠、関連知識の5項目を備える（REQ-056-003）
- 知識文書は独立文書種別であり、REQ/Decision/Design への ADF-COVERS 宣言を持たない（patterns Design「Knowledge frontmatter 規約」）

規約の詳細は上記の正規参照先を確認し、本 README では複製しない。

## 現在の知識文書

46件。

- [windows-powershell-bulk-io-corruption.md](windows-powershell-bulk-io-corruption.md)
- [checker-cli-stdout-loss-on-windows-bun.md](checker-cli-stdout-loss-on-windows-bun.md)
- [external-dependency-major-version-compatibility.md](external-dependency-major-version-compatibility.md)
- [baseline-substitution-vocabulary-crosscheck.md](baseline-substitution-vocabulary-crosscheck.md)
- [bun-offline-bundle-placement-independent-build.md](bun-offline-bundle-placement-independent-build.md)
- [bun-test-junit-reporter-evidence.md](bun-test-junit-reporter-evidence.md)
- [distribution-concrete-id-placement.md](distribution-concrete-id-placement.md)
- [windows-bun-test-spawn-timeout-classification.md](windows-bun-test-spawn-timeout-classification.md)
- [bun-test-execution-form-drift-signals.md](bun-test-execution-form-drift-signals.md)
- [expanded-readme-sync-command-index-constraint.md](expanded-readme-sync-command-index-constraint.md)
- [grep-zero-criteria-legacy-term-quotation.md](grep-zero-criteria-legacy-term-quotation.md)
- [checker-fixture-import-share-adversarial-test-pattern.md](checker-fixture-import-share-adversarial-test-pattern.md)
- [supervisor-bridge-credential-supply.md](supervisor-bridge-credential-supply.md)
- [powershell-console-stdout-crlf-bash-pipe.md](powershell-console-stdout-crlf-bash-pipe.md)
- [llm-body-verification-filesystem-truth.md](llm-body-verification-filesystem-truth.md)
- [qg4-baseline-detached-worktree-reproduction.md](qg4-baseline-detached-worktree-reproduction.md)
- [windows-git-bash-inline-content-corruption.md](windows-git-bash-inline-content-corruption.md)
- [sdk-replacement-request-schema-contract-enumeration.md](sdk-replacement-request-schema-contract-enumeration.md)
- [distribution-boundary-diff-normalized-matching.md](distribution-boundary-diff-normalized-matching.md)
- [worktree-preexisting-violation-main-crosscheck.md](worktree-preexisting-violation-main-crosscheck.md)
- [windows-rename-eperm-diagnosis-and-bounded-retry.md](windows-rename-eperm-diagnosis-and-bounded-retry.md)
- [structure-migration-followup-checklist.md](structure-migration-followup-checklist.md)
- [recursive-copy-root-relative-skip.md](recursive-copy-root-relative-skip.md)
- [windows-checker-msys-path-argument.md](windows-checker-msys-path-argument.md)
- [git-noninteractive-auth.md](git-noninteractive-auth.md)
- [windows-checker-observation-discipline.md](windows-checker-observation-discipline.md)
- [worktree-environment-fail-classification.md](worktree-environment-fail-classification.md)
- [temp-file-debug-residue-cleanup-criteria.md](temp-file-debug-residue-cleanup-criteria.md)
- [v5-baseline-confirmation-info-preservation.md](v5-baseline-confirmation-info-preservation.md)
- [fixture-req-placement-and-verification-policy.md](fixture-req-placement-and-verification-policy.md)
- [long-running-mechanical-step-background-execution.md](long-running-mechanical-step-background-execution.md)
- [phase-structure-and-development-scale.md](phase-structure-and-development-scale.md)
- [phase-themes-and-progress-judgment.md](phase-themes-and-progress-judgment.md)
- [upstream-change-impact-and-evidence-reuse.md](upstream-change-impact-and-evidence-reuse.md)
- [external-ai-collaboration-and-incremental-artifact-formation.md](external-ai-collaboration-and-incremental-artifact-formation.md)
- [gh-isolated-verification-repository.md](gh-isolated-verification-repository.md)
- [windows-junction-detection-not-symlink-in-dirent.md](windows-junction-detection-not-symlink-in-dirent.md)
- [test-analysis-logic-producer-import-over-reimplementation.md](test-analysis-logic-producer-import-over-reimplementation.md)
- [bun-test-output-accounting-pitfalls.md](bun-test-output-accounting-pitfalls.md)
- [run-gate-exit-code-interpretation.md](run-gate-exit-code-interpretation.md)
- [bun-yaml-structure-editing-pitfalls.md](bun-yaml-structure-editing-pitfalls.md)
- [git-and-search-evidence-pitfalls.md](git-and-search-evidence-pitfalls.md)
- [opencode-server-restart-and-task-recovery.md](opencode-server-restart-and-task-recovery.md)
- [opencode-cli-and-tool-behavior.md](opencode-cli-and-tool-behavior.md)
- [gh-write-guard-and-api-alternatives.md](gh-write-guard-and-api-alternatives.md)
- [windows-bun-node-and-native-tool-pitfalls.md](windows-bun-node-and-native-tool-pitfalls.md)

知識文書は learning から昇華されて成長する（REQ-056）。
登録経路と承認条件は REQ-056 を参照する。
