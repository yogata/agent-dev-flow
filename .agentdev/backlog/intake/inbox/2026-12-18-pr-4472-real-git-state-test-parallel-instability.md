---
id: 2026-12-18-pr-4472-real-git-state-test-parallel-instability
created_at: 2026-12-18T22:53:00+09:00
source: case-close (Root Case #4467 の case-close STEP-6 capture。PR #4472 本文 Findings / Capture候補)
status: unreviewed
---

# case-auto の real-git-state.test.ts が重い検査との並列実行時に fixture timeout / EBUSY で不安定になるテスト環境安定化候補

- **課題**: case-auto の real-git-state.test.ts は重い検査との同時並列実行時に fixture timeout / EBUSY の環境失敗が起き得る（順次実行では不再現）
- **期待する処分**: テスト環境の安定化（fixture の分離・順次実行の強制等）の要否判断
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の検証差分（新規 finding (f)）。bun test 4 件の順次実行（run-gate 経由）では全件 0 fail で安定
