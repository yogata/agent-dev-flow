---
id: 2026-12-05-case-close-extension-state-test-fixture-skill-name
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」。DEL-4377-8 由来)
status: unreviewed
---

# extension_state.test.ts:157 の fixture 内 `skill: agentdev-req-analysis` の現行スキル名整合

- **課題**: extension_state.test.ts:157 の合成 YAML fixture 内 `skill: agentdev-req-analysis` は schema 検証のみで存在検証を行わず実害はないが、統合後の現行スキル名ではない表記だった (DEL-4377-13 の検証で現行名への置替済みを確認: verify/c1b-diff-scope)
- **期待する処分**: 置替済み確認済みのため、残置の有無を含めた仕上げ確認またはクローズ判断
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-8)。Root Case #4377
- **実証根拠**: extension_state.test.ts:157 の fixture 記載と verify/c1b-diff-scope での現行名への置替済み確認 (PR 本文記載)
