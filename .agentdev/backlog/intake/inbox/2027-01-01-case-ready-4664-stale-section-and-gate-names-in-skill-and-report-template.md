---
id: 2027-01-01-case-ready-4664-stale-section-and-gate-names-in-skill-and-report-template
created_at: 2027-01-01T11:45:00+09:00
source: case-ready capture (Root Case #4664〔REQ-135〕の case-ready。STEP-6 の ready 遷移で、SKILL.md が更新先とする Root Case 本文セクション名が現行テンプレートの廃止章リストに列挙されていること、完了報告テンプレートの結果行に対応する STEP が SKILL.md に存在しないことを検出。Design と templates を照合して解釈し、登録のみ)
status: unreviewed
---

# case-ready の SKILL.md が ready 遷移の反映先とする「Case 状態と次工程」セクションと、完了報告テンプレートの「検証対応要否の最終ゲート」が現行の本文様式・制御平面に存在しない

- **課題**: `agentdev-workflow-case-ready` の SKILL.md「検証ゲートと ready 遷移（STEP-6・STEP-7）」の ready 遷移は「反映は Root Case 本文の『Case 状態と次工程』セクション更新で行い」と規定する。しかし当該章名は `agentdev-workflow-templates` の廃止章リスト（`tests/case-issue-records-sections.test.ts` の ABOLISHED_HEADINGS）に列挙されており、現行の Root Case 本文テンプレート（`templates/case-ready/root-case.md`）には存在しない。正規状態は「進行状況」セクションの key-value 行（`- 正規状態: ...`）が保持する（issue-lifecycle-records Design「進行状況の様式」「正規状態と日時」）。また `templates/case-ready/root-case-report.md` の結果行「検証対応要否の最終ゲート: OK（未分類 0 件）」に対応する STEP は SKILL.md の制御平面（STEP-1 〜 7）に存在しない（STEP-6 はトレーサビリティ完全性ゲートと QG-2 判定であり、verification 対応の完全性は case-ready Design「検証対応の作成責務」により ready 遷移条件に含めない）。実行者は SKILL.md の文言どおりには更新できず、Design と templates を照合して解釈し直すことになる。
- **期待する処分**: SKILL.md の ready 遷移の文言を「進行状況」セクションの正規状態の更新へ合わせ、完了報告テンプレートの「検証対応要否の最終ゲート」を現行のゲート（トレーサビリティ完全性ゲート・QG-2 判定）へ合わせる。判断は backlog (backlog-review) に委ねる。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/SKILL.md`（ready 遷移（STEP-6））、`src/common/skills/agentdev-workflow-templates/templates/case-ready/root-case-report.md`、`src/common/skills/agentdev-workflow-templates/templates/case-ready/root-case.md`、`src/common/skills/agentdev-workflow-templates/tests/case-issue-records-sections.test.ts`（ABOLISHED_HEADINGS）、`docs/designs/workflows/issue-lifecycle-records.md`、`docs/designs/commands/case-ready.md`。
- **実証根拠**: Root Case #4664 の case-ready（2027-01-01）。Issue #4664 の本文は case-open 起票時点で「進行状況」セクション（`- 正規状態: open`）を持ち、「Case 状態と次工程」セクションを持たなかった。case-ready は Design と `templates/case-ready/issue-progress-sections.md` に従い「進行状況」の正規状態を open → ready へ更新し（issue_update、読み戻し sha256 一致）、工程記録コメント（id 8271350120）を投稿した。`git grep` による配布物内の出現箇所は「Case 状態と次工程」が SKILL.md L91 と templates の廃止章リスト L32 の 2 件、「検証対応要否」が root-case-report.md L16 の 1 件のみであった。
