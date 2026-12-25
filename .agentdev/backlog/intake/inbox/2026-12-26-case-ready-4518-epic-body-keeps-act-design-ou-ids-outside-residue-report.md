---
id: 2026-12-26-case-ready-4518-epic-body-keeps-act-design-ou-ids-outside-residue-report
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-6 の draft 内部 ID 残存の報告と独立検証の委譲結果から)
status: unreviewed
---

# Epic 本文に残る Design 操作単位の ID (ACT-DESIGN-、OU-) が draft 内部 ID の残存報告の対象外である

- **課題**: draft 内部 ID の残存報告 (`accept_definition_checks.ts`、phase `draft-id-residue-report`) は TS-、AG-、RA-、CR- を接頭辞とする ID だけを検出する。一方、case-open が Root Case 本文へ転記する Design 操作単位の行には ACT-DESIGN-001〜014 と OU-001〜006 の ID が付いており、case-ready で draft を削除したあとも Epic 本文に残る。各 ID は「ACT-DESIGN-001 (update): `docs/designs/…` の「…」節」のように対象文書と節を併記するため内容は読めるが、ID 自体は削除された draft でしか定義されない。Design 操作単位の ID を Issue 本文に残すことの可否が、残存報告の契約と case-ready の手順のいずれにも明示されていない。独立検証の委譲先は「draft 内部 ID は Issue 本文に含まれない」という前提の下で検証しており、前提と実態がずれていた。
- **期待する処分**: (1) ACT-DESIGN-、OU- を残存報告の検出対象に加えて case-open の転記時に ID を外すか、(2) Design 操作単位の ID は対象文書と節を併記する限り Issue 本文に残してよい旨を契約へ明記するか、を backlog-review で決める。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/scripts/README.md` の「報告専用呼び出し（phase 値 draft-id-residue-report）」節、`src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts` の `DRAFT_ID_TOKEN_PATTERN`、`src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md`。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。Epic 本文の「主な変更対象」は ACT-DESIGN-001〜014 の 14 行と OU-001〜006 の 6 行を含む (draft 削除後も同じ)。残存報告は同じ本文を含む 5 ファイルについて検出 0 件を返した。独立検証の委譲先がこの点を intake の候補として挙げた。
