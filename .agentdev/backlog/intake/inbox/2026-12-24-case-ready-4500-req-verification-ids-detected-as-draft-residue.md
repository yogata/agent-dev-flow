---
id: 2026-12-24-case-ready-4500-req-verification-ids-detected-as-draft-residue
created_at: 2026-12-24T20:47:00+09:00
source: case-ready capture (Root Case #4500〔RU-0354〕の case-ready。draft 内部 ID 残存の報告を実行したときに検出)
status: unreviewed
---

# REQ の要件表の検証欄の ID が draft 内部 ID の残存報告に検出される

- **課題**: `docs/requirements/REQ-134.md` の要件表の検証欄は `TS-001` から `TS-013` の ID を正規情報として保持する。case-ready の draft 内部 ID 残存の報告（`accept_definition_checks.ts`、phase `draft-id-residue-report`）は `TS-`、`AG-`、`RA-`、`CR-` を接頭辞とする ID を draft 内部 ID として検出する。このため、完了条件や受け入れ義務の対応表から検証 ID を引用した Issue 本文は必ず warn（終了コード 2）になり、親エージェントが QG-2 の記録で引用である旨を判別する。Root Case #4500 の case-ready では 10 件（Epic 本文 5 件、子 Issue #4503 の 5 件）が検出された。手順は許可リストを設けず親の判別に委ねており、同じ検証 ID を引用する限り case-ready のたびに判別が発生する。
- **期待する処分**: 候補は 3 つ。(1) Issue 本文には検証 ID を書かず要件行 ID だけを書く、(2) 要件表の検証欄の ID を draft 内部 ID と重ならない接頭辞に変える、(3) 現行どおり親の判別に委ねる。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/scripts/README.md` の「報告専用呼び出し」節。`docs/requirements/REQ-134.md` の要件表。
- **実証根拠**: main b26a266e3（2026-12-24）。残存報告の終了コード 2、detectionCount 10。検出箇所は Issue #4500 本文の「受け入れ義務の対応」の 1 行（TS-007、TS-008、TS-009、TS-013、TS-010）と Issue #4503 の完了条件 1 から 5（TS-009、TS-007、TS-008、TS-010、TS-013）。`docs/requirements/REQ-134.md` の REQ-134-008 行の検証欄に TS-007、TS-008、TS-009、TS-013、REQ-134-009 行の検証欄に TS-010 の記載がある。
