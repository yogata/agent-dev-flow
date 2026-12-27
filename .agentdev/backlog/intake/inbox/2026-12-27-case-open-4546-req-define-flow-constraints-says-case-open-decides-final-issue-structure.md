---
id: 2026-12-27-case-open-4546-req-define-flow-constraints-says-case-open-decides-final-issue-structure
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。要件定義の申し送りの対象外発見を監督指示により新たな観測として登録)
status: unreviewed
---

# req-define の flow-and-constraints.md は「最終 Issue 構成は case-open が決定する」と記し、現行の決定主体（case-ready STEP-5）と乖離している

- **課題**: `src/common/skills/agentdev-workflow-req-define/references/flow-and-constraints.md` 43 行目は「`depends_on` は case-open の execution_unit 構成が使用する依存情報であり、最終 Issue 構成は case-open が決定する」と記す。現行では最終 Issue 構成（Standard / Epic、子 Issue・Wave）は case-ready の STEP-5「実行構造確定」が決定し、case-open は参考構成（Issue 構成案）を Root Case と設計PR へ記録するのみである。req-define の利用者が case-open に構成決定の役割を期待する記述が残っている。
- **期待する処分**: flow-and-constraints.md の決定主体を case-ready へ更新する。配布物（references）の変更のため RU 形式で扱う。同ファイルを編集する兄弟 RU（RU-0365 など）がある場合は協調する。
- **出典**: Root Case #4546（RU-0359）の case-open。要件定義の申し送りの対象外発見（監督指示により本 Case では修正せず登録のみ）。
- **実証根拠**: baseline main 55af1c670（2026-12-27）。(1) `src/common/skills/agentdev-workflow-req-define/references/flow-and-constraints.md` 43 行。(2) `src/common/skills/agentdev-workflow-case-ready/SKILL.md` 74〜79 行（STEP-5 実行構造確定）。(3) `docs/designs/commands/case-ready.md` 43〜44 行（「Issue 構成の分類を Issue 本文の正規契約として確定しない」、実行構造確定）。(4) `docs/requirements/REQ-061.md` 27 行の REQ-061-008。(5) `src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md` に Issue 構成決定の役割記述はなく、121 行が Wave 重複前置検出を case-ready へ委譲すると記す。
