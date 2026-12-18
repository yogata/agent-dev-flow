---
id: 2026-12-18-pr-4472-integrity-suite-cwd-dependent-tests-enoent
created_at: 2026-12-18T22:53:00+09:00
source: case-close (Root Case #4467 の case-close STEP-6 capture。PR #4472 本文 Findings / Capture候補)
status: unreviewed
---

# integrity suite の一部テストが scripts dir 起点実行で ENOENT になる cwd 依存の正規実行形明示候補

- **課題**: integrity suite の一部テストは process.cwd() を REPO_ROOT と解決するため、scripts dir 起点で実行すると ENOENT になる。正規実行形（repo root 起点の path 形）の明示が必要
- **期待する処分**: integrity suite の正規実行形（repo root 起点の path 形指定）の明示と、cwd 依存テストの実行形態契約への記録の要否判断
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の検証差分（新規 finding (c)）。QG-4 の bun test 正規形（repo/worktree root を cwd とする `./` prefix 実行）との整合が取れているかの確認を含む
