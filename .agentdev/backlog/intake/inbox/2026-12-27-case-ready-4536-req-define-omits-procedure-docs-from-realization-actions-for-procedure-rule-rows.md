---
id: 2026-12-27-case-ready-4536-req-define-omits-procedure-docs-from-realization-actions-for-procedure-rule-rows
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-4 で子 Issue の変更対象を確定した対応と、削除前のドラフトの realization_actions の確認)
status: unreviewed
---

# req-define の要件展開で、手続きの動作を規定する新設 REQ 行の implementation の実体（手順文書）が realization_actions に挙げられない

- **課題**: REQ-021-034（宣言コメント行のみの差分は意味変更に該当しない）は design 対応事前確認の手続き動作を規定する行である。ドラフトの realization_actions（RA-001〜RA-007）の ownership_hints は case-ready の SKILL.md、execution-unit-construction.md、agentdev-traceability の運用文書、traceability/policy.yaml、repo-agentdev-integrity の試験とスクリプト、numbering-policy.md、alloc-decision-number.ts のみを挙げ、発動条件を規定する req-define・case-open の手順文書を含まなかった。test_strategy は手順実行の確認（TS-006）のみで、恒久的な検証手段もなかった。後払いの対応作成義務の実体がドラフトに書けず、case-ready が対応先の特定を行う投影判断と、監督による検証対応の完了条件への明示指示を要した。
- **期待する処分**: req-define の要件展開（`agentdev-workflow-req-define` skill の `references/steps-requirement-development.md`）へ、新設 REQ 行の主語が workflow の手続きである場合に、その手続きの発動条件を規定する手順文書を implementation の実体として realization_actions の所有対象へ挙げ、test_strategy に手順実行の確認以外の恒久的な検証手段を置くか否かを判断する観点を明記する。
- **出典**: Root Case #4536（RU-0358）の case-ready STEP-4。ドラフト `.agentdev/drafts/req-draft-traceability-declaration-policy.md`（commit 6d602d423。case-ready の STEP-7 で削除済み。Git 履歴から参照）の AG-002・TS-006・RA-001〜RA-007。
- **実証根拠**: 2026-12-27 の case-ready 実行。削除前のドラフト（`git show 5dbbdfc89:.agentdev/drafts/req-draft-traceability-declaration-policy.md`、385 行、sha256 f8aed89a…）の確認。(1) `realization_actions` は 201〜265 行で、`steps-requirement-development`・`steps-draft`・`root-case-and-definition-package`・`agentdev-workflow-req-define`・`agentdev-workflow-case-open` の 5 語はドラフト全文で 0 件。(2) TS-006 は 181 行にあり、REQ-021-034 の検証項目は TS-006 のみ。(3) 読取専用サブエージェントの独立検証は、3 手順文書の編集を「ドラフトの realization_actions 所有範囲外」とする引込候補として報告した。(4) 監督指示「TS-006 は手順の実行の確認だけなので、REQ-021-034 の検証の対応を子の完了条件に入れてください」があった。(5) case-ready は 3 手順文書への明記を #4538 の完了条件 4 とし、回帰試験を完了条件 6 とした。
