---
id: 2026-12-27-case-open-4536-procedure-only-test-strategy-leaves-no-persistent-verification
created_at: 2026-12-27T14:45:00+09:00
source: case-open capture (Root Case #4536〔RU-0358〕の case-open。STEP-4 の traceability stage gate の deferred 対象の確認と、Root Case 起票前の adversarial review の収束判定の watch 所見)
status: unreviewed
---

# 検証手段が手順実行確認のみの要件行は、policy の任意登録がない限り case-close QG-4 で missing-verification になる

- **課題**: req-define の test_strategy に「手順の実行によって確認する」検証手段のみを持つ要件行があると、その行に対応する永続的な検証成果物（テスト・checker・契約試験）が存在しない。今回の REQ-021-034（宣言行の追加・修正は意味変更に該当しない）は TS-006（case-open の design 対応事前確認手順が当該差分を意味変更として扱わないことの手順実行による確認）のみを検証手段とし、draft に verification.optional の登録判断はない。traceability check の missing-verification は生の fail のまま case-run / case-close へ deferred され、case-close QG-4 の完了条件で検証対応必須行として扱われ得る。policy 判断を緩和せず case-ready / case-run で再確認する運用で対応できるが、構造としては「要件行の検証手段が手順実行確認のみ」の場合の policy 登録判断を req-define 側で明示する規定がない。影響は、case-ready の completeness gate や case-close QG-4 での停止、または実行時の policy 登録判断の後出しである。
- **期待する処分**: req-define の test strategy ガイド（`agentdev-workflow-req-define` の test-strategy 系 reference）に、検証手段が手順実行確認のみとなる要件行では verification.optional 登録判断を要件展開に含めること（REQ-021-029 の運用具体化）、または手順実行確認に代わる永続的検証手段（契約試験等）を test strategy で要求することを検討する。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4536（RU-0358）の case-open。ドラフト `.agentdev/drafts/req-draft-traceability-declaration-policy.md`（commit 6d602d423）の TS-006・AG-002。設計PR（branch `definition/issue-4536`、commit 561eb57a03ba6b388dd172f89fe2efbf79da4ab0）。Issue #4536 の case-open 記録コメント「新しい要件への対応が不足する箇所」4。
- **実証根拠**: baseline main 6d602d423243632b4a086a2d0ac481b18345546f0（2026-12-27）。(1) traceability check（`check.ts --root .worktrees/4536-definition --req REQ-012-058,REQ-021-033,REQ-021-034`、実行対象版 561eb57a03ba6b388dd172f89fe2efbf79da4ab0）は pass=10 / fail=2 で、missing-verification の findings は REQ-021-033・REQ-021-034、missing-implementation の findings は同 2 行（deferredObligations として case-run / case-close へ deferred）。(2) ドラフトの TS-006 は検証方法が「手順実行による確認」であり、verification_refs に永続的な検証成果物のパスを持たない。(3) ドラフトに verification.optional 登録判断はなく、`traceability/policy.yaml` は設計PRで変更していない。(4) adversarial review の収束判定は「REQ-021-034 は case-close QG-4 で missing-verification になり得る。policy 判断は緩和せず case-ready / case-run で再確認」と記録した。
