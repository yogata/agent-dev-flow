---
id: 2026-12-28-case-run-4560-integrity-suite-cwd-dependent-tests-scripts-dir-form-32-fail
created_at: 2026-12-28T15:06:00+09:00
source: case-run / case-close capture (Root Case #4558〔RU-0360〕の Wave 1 の 3 子 Issue #4560・#4561・#4562 の作業 PR #4564・#4563・#4565 の Findings と独立検証の証跡整合確認。3 PR で同一現象を観測したため 1 件に集約)
status: unreviewed
---

# repo-agentdev-integrity の scripts package の bun test は scripts dir を cwd とする実行形態で 32 fail する（REPO_ROOT = process.cwd() 前提のテスト）。実行形態の明記またはパス解決の固定化が必要

- **課題**: `src/common/skills/repo-agentdev-integrity/scripts/` の bun test を scripts dir を cwd とする `bun test ./` で実行すると、`tests/local_verification_gates.test.ts`・`traceability_policy_content.test.ts` 等の一部テストが `REPO_ROOT = process.cwd()` でパスを組み立てるため repo root 相対走査が ENOENT となり 32 fail / 1 error となる（Ran 1041 tests、1004 pass。base e1b335fa5 と編集後で同一）。repo（worktree）root を cwd とする REQ-060 形態（pre-push Step 2 と同一）では 1040〜1042 pass / fail 0。同一 Case の 3 つの並列 unit がいずれも初回に誤形態で実行し、無効実行として取り直した。実行形態の取り違えは誤検知・誤 green の原因になり得る。
- **期待する処置**: 次のいずれかに決める。(a) 当該テストの REPO_ROOT 解決を `import.meta.dir` 基準等の cwd 非依存へ固定する。(b) scripts package の README と pre-push・QG-4 の正規形記述へ「cwd = repo root」前提を明記し、scripts dir 形態を起動時に検出して fail させる。
- **出典**: PR #4564 本文（intake 候補・テスト結果表）、PR #4563 本文（learning 候補）、PR #4565 本文（learning 候補・base-test-integrity 行）、Issue #4560・#4561・#4562 の完了記録コメント
- **実証根拠**: Root Case #4558 の case-run（2026-12-28）。3 PR の base と編集後の両方で同数の fail が再現し、REQ-060 形態では fail 0。変更（Skill prose のみ）に由来しないことを各 PR 本文に由来記録済み。
