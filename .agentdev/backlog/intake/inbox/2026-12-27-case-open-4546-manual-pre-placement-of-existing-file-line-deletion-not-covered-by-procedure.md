---
id: 2026-12-27-case-open-4546-manual-pre-placement-of-existing-file-line-deletion-not-covered-by-procedure
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。Root Case 起票前の adversarial review の stream S2 の所見)
status: unreviewed
---

# case-open の手順 5 は既存ファイルの行削除を script が担えない場合の手動前置を記載せず、policy.yaml の optional 登録解除が手順の字義の外で行われている

- **課題**: case-open の手順 5 は「新規 REQ/Decision ファイルを含む Definition 変更では、当該ファイルを script 呼出しの前段で手動配置する」と新規ファイルの配置のみを定め、手順 1.6 は「新しい適用経路を設けない」とする。一方、`traceability/policy.yaml` の optional 登録の解除（コメント行の書き換えとエントリ行の削除）は行数が減る編集であるため現行の `prepare_definition_pr.ts` の行数下限規則では適用できず、case-open #4490（設計PR #4491 → f69e5b0a8）と本 Case（#4546）では script 呼出前に worktree 内で手動編集し stagePaths 経由で含めた。手順の字義と実施の間に差があり、起票前の adversarial review はこの手段を本質的な手順違反候補として挙げた（先例と既存の intake item を確認したうえで実施を継続した）。
- **期待する処分**: RU-0359 の RA-013（AG-013。行数下限規則の削除と手順文書の更新）の実装後に、行数が減る編集が script 経由で適用できることを確認し、手順 5 の文言が新規ファイルの手動配置のみを指すことを再整理する。既存の intake item（`2026-12-23-case-open-4490-line-structure-precheck-accepts-single-line-deletion.md`、`2026-12-23-case-open-4490-proposal-pr-body-list-omits-stagepaths-only-files.md`）は script の検査と提案 PR 本文の課題を扱い、本 item は手順文書の字義と実施の差を扱う。
- **出典**: Root Case #4546（RU-0359）の case-open。adversarial review の finding 2（手動前置の手段）と finding 3（解除の書式）。
- **実証根拠**: baseline main 55af1c670（2026-12-27）。(1) `src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md` の手順 5 と手順 1.6（92 行「新しい適用経路を設けない」）。(2) `prepare_definition_pr.ts` 191〜195 行の行数下限規則（2 行 → 1 行、2 行 → 0 行を拒否）。(3) commit f69e5b0a8（`traceability/policy.yaml | 2 -`）と本 Case の commit 78ca75a3f（`traceability/policy.yaml | 3 +--`。コメント行の書き換え 1 とエントリ行の削除 1）。(4) policy.yaml の既存の解除書式（730・1343・2682・2934 行「任意登録を解除 — …」）。
