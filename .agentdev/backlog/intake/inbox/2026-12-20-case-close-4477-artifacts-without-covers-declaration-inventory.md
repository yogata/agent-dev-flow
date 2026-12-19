---
id: 2026-12-20-case-close-4477-artifacts-without-covers-declaration-inventory
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# covers 宣言を 1 件も持たない配布物 artifact 13 file の棚卸し候補

- **課題**: 配布物の一部の artifact は covers 宣言（artifact × role × 要件行）を 1 件も持たない。段 7 の時点で 13 file が該当した（`agentdev-artifact-validation/scripts/` の README・lib/frontmatter.ts・check-*.ts 3 件、`agentdev-decision-file-manager/scripts/src/alloc-decision-number.ts`、`agentdev-design-file-manager/scripts/README.md`、`agentdev-req-file-manager` の create-append-update-flow.md・scripts/README.md、`agentdev-phase-theme-collaboration/references/script-contract.md`、`agentdev-project-extensions/scripts/README.md`、`agentdev-skill-resolution/SKILL.md`、`agentdev-traceability/scripts/README.md`。うち 7 file は links 節の source パスとしてのみ登録）。traceability check の missing-* は要件行起点のため検出せず、`inventory` の discoveredCandidates にのみ現れる。配布物全体の宣言なし artifact の棚卸し候補。
- **期待する処分**: 配布物全体の covers 宣言なし artifact の棚卸しを検討する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。段 7 の時点で covers 宣言なし 13 file。traceability check の missing-* は要件行起点のため検出せず、`inventory` の discoveredCandidates にのみ現れる
