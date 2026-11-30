---
id: 2026-11-30-pr-4281-definition-line-number-mismatch
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。.agentdev/tmp/case-close-4257/qg4/F-qg4-viewpoints.md F-5)
status: unreviewed
---

# PR #4281 本文の「定義 line 454」は実測では line 485 (恒久記録の軽微な不正確さ)

- **課題**: PR #4281 本文に記載された「base の runner-local.ts で parseIssue 定義 line 454」は、実測では line 485 である (行番号の軽微な不正確さ)。本質 (parseIssue は定義のみ・呼出なし・base から存在) に影響しないが、恒久記録としての正確性の観点で残る。
- **期待する処分**: PR 本文記録の文言訂正の要否判断 (恒久記録の正確性の維持)
- **出典**: #4257 QG-4 (V5) F-5 (.agentdev/tmp/case-close-4257/qg4/F-qg4-viewpoints.md)
- **実証根拠**: `git show 7e8d6a394:src/common/tools/agentdev-gh/local/runner-local.ts` の実測: parseIssue は行 485 で定義され、行 486 で parseIssueWithReason を呼ぶ内部実装のみ。parseIssue 自体の呼出はファイル内に存在しない (未使用)。base と HEAD で当該ファイルは diff 0 行。計測 baseline: 2026-11-30
