---
id: 2026-12-30-case-ready-4615-skill-ready-transition-abolished-section-name
created_at: 2026-12-30T14:02:00+09:00
source: case-ready capture (Root Case #4615〔RU-0365〕の case-ready STEP-6 で、ready 遷移の反映先として case-ready SKILL.md が廃止章名「Case 状態と次工程」を指定し、現行テンプレートの「進行状況」節と名称が食い違うことを観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# agentdev-workflow-case-ready SKILL.md の ready 遷移の規定が廃止章名「Case 状態と次工程」を指す（現行テンプレートは「進行状況」節の正規状態）

- **課題**: `src/common/skills/agentdev-workflow-case-ready/SKILL.md` の「ready 遷移（STEP-6）」の規定は「反映は Root Case 本文の「Case 状態と次工程」セクション更新で行い、次工程は case-run とする」と記す。一方、現行の Root Case テンプレート（`agentdev-workflow-templates/templates/case-ready/root-case.md`）は「## 進行状況」節に「- 正規状態: open」を保持し、`agentdev-workflow-templates/tests/case-issue-records-sections.test.ts` は「## Case 状態と次工程」を廃止章（新形式本文に存在しない）として検査する。SKILL.md の規定どおりに廃止章名を探すと節が存在せず、実行者はテンプレートとの突合で解釈する必要がある。
- **実証根拠**: `src/common/skills` 配下の grep で「Case 状態と次工程」は case-ready SKILL.md（ready 遷移の規定の 1 行）と上記テストの廃止章リストの 2 箇所のみ。`docs/designs` 配下には 0 件（Design は廃止章名を保持しない）。Root Case #4615 の本文はテンプレートどおり「進行状況」節に正規状態を持ち、case-ready の ready 遷移は同節の「正規状態: open → ready」の置換で行った。
- **影響**: 機能上の支障はない（テンプレートと Design が正であり、SKILL.md の節名の指定は 1 行）。SKILL.md だけを読んだ実行者が廃止章名の節を新設する、または反映先を特定できない可能性がある。
- **期待する処置**: backlog-review で、case-ready SKILL.md の ready 遷移の規定の節名を「進行状況」節（正規状態）へ合わせる修正を判断する。個別の修正は行っていない（本 Case の RA は case-ready SKILL.md を編集対象に含まない）。
- **出典**: Root Case #4615 の case-ready STEP-6。`src/common/skills/agentdev-workflow-case-ready/SKILL.md`、`src/common/skills/agentdev-workflow-templates/tests/case-issue-records-sections.test.ts`。
