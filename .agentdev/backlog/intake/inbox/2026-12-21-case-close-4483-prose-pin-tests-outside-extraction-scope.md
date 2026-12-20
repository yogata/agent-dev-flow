---
id: 2026-12-21-case-close-4483-prose-pin-tests-outside-extraction-scope
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4483 の case-close、PR #4486 本文の Findings / Capture候補)
status: unreviewed
---

# 配布対象外 Markdown（docs/designs・docs/requirements・.agentdev/project/README.md）への文言 pin テストが同じ構造のまま適用範囲外に残る

- **課題**: Issue #4483 の是正は抽出条件「配布対象 Markdown を読み込むテストのうち、読み込んだ本文の見出し名・文・句への文字列一致による assertion」を対象とした。同じ構造（Design 本体と references/*.md を連結した本文へのフレーズ一致、見出しや契約文言の存在 pin）が docs/designs/ と docs/requirements/ を読むテスト群と、`.agentdev/project/README.md` の様式トークンを固定するテストに残る。これらは配布対象ではないため REQ-125-015・REQ-125-031 の適用外だが、Design 文書も継続して編集される管理対象であり、文言 pin は節の削除・統合・改名を妨げる同じ問題を持つ
- **期待する処分**: REQ-125-015（文言固定の禁止）の適用範囲を Design 文書と domain state 文書へ広げるか、対象外として明示するかの方針判断。広げる場合は Issue #4483 と同じ棚卸し（機械的に検証できる部分の振る舞いテストへの置換、意味の部分のシナリオレビューへの移行、処分の記録）を変更単位として起票する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4483 の case-close、PR #4486 本文の Findings / Capture候補）
- **実証根拠**: PR #4486 の merge 直前 HEAD `19d8f13f4` での独立走査（証跡 `.agentdev/tmp/0352-case-close/v3-4483/scan-prose-pin.md`。行番号は走査時点）。docs/designs 系: `repo-agentdev-integrity/scripts/tests/traceability_workflow.test.ts` L380-390 の readWithReferences（Design 本体と references/*.md の連結）と L374-437 のフレーズ一致、`stage_gate_verification_classification.test.ts` L340-346、`issue_title_policy_examples.test.ts` L67-121、`traceability_diff_and_policy.test.ts` L1171-1182、`agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts` L2606-2637、`scripts/self/release/realization-actions-contract.test.ts` L184-271。`.agentdev/project/README.md` 系: `repo-agentdev-integrity/scripts/tests/phase_domain_state.test.ts` L135-136（main `da0645172` で確認）。関連: REQ-125-015、REQ-125-031、REQ-133-004
