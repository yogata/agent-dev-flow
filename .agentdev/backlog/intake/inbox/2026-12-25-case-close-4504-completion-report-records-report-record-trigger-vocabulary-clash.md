---
id: 2026-12-25-case-close-4504-completion-report-records-report-record-trigger-vocabulary-clash
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# completion-report.md と records-report.ts の記録契機列挙が着手・引き渡し・再開を含み記録契機の規定と語彙が衝突する

- **課題**: agentdev-workflow-case-auto/references/completion-report.md と scripts/src/records-report.ts は「記録契機（着手、引き渡し、停止、再開、判断変更、完了）」と列挙し、着手・引き渡し・再開は記録契機ではない規定（agentdev-workflow-templates と case-run の SKILL.md）と語彙が衝突する。再開時のコメント生成を指示する文ではないが、3 語（追記・上書き・comment_update）の grep の候補外で読み落としやすい。
- **期待する処分**: 記録契機の列挙語彙の参照先への統一（agentdev-workflow-templates の記録コメントの規律への整合）の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。src/common/skills/agentdev-workflow-case-auto/references/completion-report.md、src/common/skills/agentdev-workflow-case-auto/scripts/src/records-report.ts。
- **実証根拠**: 完了条件 1 の 3 語 grep（追記・上書き・comment_update）では当該列挙箇所は候補に現れず、別途の読み下しで初めて語彙衝突が確認された（PR #4507 本文の検証差分の記録）。
