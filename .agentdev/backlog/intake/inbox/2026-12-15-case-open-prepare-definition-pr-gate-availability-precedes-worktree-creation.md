---
id: 2026-12-15-case-open-prepare-definition-pr-gate-availability-precedes-worktree-creation
created_at: 2026-12-15T00:41:00+09:00
source: case-open (Root Case #4458 の case-open STEP-4 での検出)
status: unreviewed
---

# prepare_definition_pr.ts の gate availability 検査が worktree 作成より先行し、caller による worktree 前置作成が暗黙前提になっている

- **課題**: `prepare_definition_pr.ts` は gate availability 検査（`evaluateGateAvailability` のゲート実行体 exists 確認）を worktree 作成より先行して実行する。ゲート実行体パスは gate spec の cwd（Definition worktree）基準で解決されるため、worktree が存在しない初回実行では 3 ゲートすべてが「実行体不在」となり fail-closed で終了する（`--validate-input` 経路・通常経路の双方）。一方、case-open workflow reference（definition-pr-and-idempotency.md STEP-4 冒頭）は「専用 worktree 作成…は工程別 script 1 回の呼び出しで実行する」と記述し、同 reference 項目 5 は `agentdev-git-worktree` 標準手順による worktree 前置作成を前提に記述しており、reference 内と script 実挙動の間で worktree 作成の担当が不一致のままになっている
- **期待する処分**: 別課題化の判断。STEP-4 冒頭の記述を実際の挙動（caller による worktree 前置作成が前提、script は branch 確認済み worktree を再利用）に整合させる、または script の gate availability 検査を worktree 作成後段へ移動する。いずれも既存の fail-closed 契約の緩和を伴わない最小修正でよい
- **出典**: Root Case #4458 の case-open（設計PR #4459 の検証記録。`.agentdev/tmp/case-open-qg2-simplify-and-epic-projection-guard-report.md`）
- **実証根拠**: 初回 `--validate-input` が `ok: false`・`missing: [generate_indexes, check_integrity, traceability-check]`（resolvedExecutable は worktree 内パス、worktree 未作成のため不在）で終了コード 1。worktree 前置作成（`.worktrees/4458-definition`、branch `definition/issue-4458`、base c8ca0b7f5）後に同一入力で `ok: true`・終了コード 0。再現手順と出力は case-open 実行記録の STEP-4 証跡を参照
