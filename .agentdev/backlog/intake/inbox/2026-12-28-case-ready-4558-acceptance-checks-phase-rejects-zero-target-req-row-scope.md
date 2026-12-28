---
id: 2026-12-28-case-ready-4558-acceptance-checks-phase-rejects-zero-target-req-row-scope
created_at: 2026-12-28T12:56:00+09:00
source: case-ready capture (Root Case #4558〔RU-0360〕の case-ready。STEP-1 の受入検査の機械工程の script 呼び出しを組み立てた時点で判明。対象外のため登録のみ)
status: unreviewed
---

# case-ready の accept_definition_checks.ts（phase acceptance-checks）は対象 REQ 行 0 件の Case の正規の入力構成（traceability check の全体実行）を支持しない

- **課題**: `src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts` の受入検査 phase（acceptance-checks）は、traceabilityGate の結果を `consumeDefinitionTraceability`（`agentdev-workflow-case-open/scripts/lib/definition-traceability-gate.ts`）で消費する。この消費関数は `targetReqIds.length === 0` を `target REQ row scope is absent or invalid` として blocking fail にするため、REQ 行の変更を伴わない Case（case-open の prepare_definition_pr では `consumeDefinitionTraceabilityWholeScope` による対象 REQ 行 0 件の正規の入力構成として扱われる）では、case-ready 側の script に `--req` を含めない gate spec を渡すと traceability-check step が必ず fail になり、`--req` に対象行を渡すと意味のない対象集合を指定することになる。対象 REQ 行 0 件の Case では STEP-1 の機械工程を script 1 回の呼び出しで実行できず、3 ゲート（check_integrity・overlap・traceability check）を個別に実行して全体実行の結果を baseline と比較する手作業の代替経路を取ることになった。
- **期待する処置**: case-open と同一の消費経路（`consumeDefinitionTraceabilityWholeScope`、または main baseline との識別子集合比較）を case-ready の acceptance-checks phase へ接続する（対象 REQ 行 0 件の入力構成の受理）。script と scripts README の契約を更新し、対象 REQ 行 0 件の fixture による試験を加える。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts`（L541-567 の traceabilityGate の消費、L29 の import）、`src/common/skills/agentdev-workflow-case-open/scripts/lib/definition-traceability-gate.ts`（L168-172 の空対象集合の拒否、L261-271 の WholeScope 消費）、`src/common/skills/agentdev-workflow-case-ready/scripts/README.md`。
- **実証根拠**: Root Case #4558 の case-ready（2026-12-28）。本 Case は REQ 行の変更を伴わない（設計PR #4559 の REQ 行変更なし。traceabilityReqIds = []）。script を呼び出さずに 3 ゲートを個別に実行した結果: check_integrity（全量、--root に definition worktree を指定。8adeb31a2）は OK 24 / NG 0 / Warning 0 / Error 0。inspect_cross_dependencies（mode case-ready、population_count 1）は warnings 0 件・detection_unavailable 0 件。check.ts（--req なしの全体実行）は 8adeb31a2 と merge-base f921e96cc で 12 検査の status と findings の識別子集合が完全一致（pass 10・fail 2、missing-implementation 43 件・missing-verification 27 件）。消費関数の空対象集合の拒否はコード読取による（script の実行による再現は行っていない）。
