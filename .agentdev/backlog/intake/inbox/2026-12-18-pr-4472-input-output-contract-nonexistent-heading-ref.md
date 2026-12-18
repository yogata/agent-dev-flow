---
id: 2026-12-18-pr-4472-input-output-contract-nonexistent-heading-ref
created_at: 2026-12-18T22:53:00+09:00
source: case-close (Root Case #4467 の case-close STEP-6 capture。PR #4472 本文 Findings / Capture候補)
status: unreviewed
---

# input-output-contract.md 冒頭の「SKILL.md『入出力』」が実在しない見出し名への参照である是正候補

- **課題**: src/common/skills/agentdev-workflow-case-auto/references/input-output-contract.md 冒頭の「SKILL.md『入出力』」は実在しない見出し名への参照である（実在する見出しは「入力」「出力」）
- **期待する処分**: 参照先見出し名の是正の要否判断（参照先を実在する「入力」「出力」の見出しへ修正するか、SKILL.md 側に統合見出しを設けるか）
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の検証差分（新規 finding (d)）で検出。Issue #4470 の修正範囲外のため当該 Issue では未修正のまま残存
