---
id: 2027-01-01-case-close-4659-mechanical-traceability-gate-blocks-child-with-deferred-verification-obligation
created_at: 2027-01-01T04:00:00+09:00
source: case-close capture (子 Issue #4659 の case-close STEP-3 機械工程 pre-merge の実行報告。Issue #4659 と Root Case #4656 の本文、close_mechanical_steps.ts、QG-4 reference、case-ready SKILL.md を読み合わせて確認した)
status: unreviewed
---

# case-close の機械工程はトレーサビリティ検査の終了コード非 0 を fail とするため、verification 対応の作成を Root Case の完了へ後払いした子 Issue #4659 は Issue 契約どおりでも完了操作が許可されない（循環依存）

- **課題**: 子 Issue #4659 の正規契約は「missing-verification の REQ-031-037 は case-close が対応を作成するまで raw fail のまま残り、本 Issue の不合格とはしない」（本文 54 行）とし、REQ-031-037 の verification 対応の作成を Root Case #4656 の完了条件へ後払いしている（本文 14・42 行、Root Case 本文 91・132・145 行）。一方、case-close の機械工程 `close_mechanical_steps.ts` は `traceabilityGate` の終了コードが 0 以外なら step を fail とし（1929〜1941 行）、exitCategory を `failure` として `isCloseOperationPermitted` を false にする（1432〜1438 行、1515〜1520 行）。既知 missing を対照する baseline 経路（`traceabilityReqIds: []` と `traceabilityKnownMissingBaseline`）は対象 REQ 行 0 件案件の正規経路で、非空の `traceabilityReqIds` は close では拒否される（571〜575 行）。対象 REQ 行 1 件の #4659 では REQ-031-037 の missing-verification が 1 件残るため、完了条件 4 件がすべて pass でも機械工程の終了操作が許可されない。
- **実証根拠**: PR #4662 head 1fc3b5c93（worktree `.worktrees/4659-feature`）で機械工程 pre-merge を実行した報告: exitCategory `failure`（終了コード 1）、traceability-check step が exitCode 2（pass 11 / fail 1、fail は missing-verification の REQ-031-037 のみ）、full-integrity-suite は 3 gate とも exit 0 で machineAcceptance accepted、contract-state-residue-check は pass。Root Case #4656 本文 141 行は完了条件に「3 Issue すべてが完了していること（正規状態が closed）」を求め、145 行は「merge 後の main で REQ-031-037 のトレーサビリティ対応が完了していること（missing-verification は case-close が対応を作成する）」を求める。子の機械完了は Root が作成する verification 対応を前提とし、Root の完了は全子の closed を前提とするため循環する。#4658 の case-close はトレーサビリティ検査が pass 12 / fail 0 であったため（Issue コメント 8262266961）、後払いを伴う子の完了経路は先行例がない
- **検知方法**: Issue #4659 の case-close STEP-3（機械工程 pre-merge）の実行報告。
- **根本原因**: 工程間で許容する missing の集合が一致していない。case-ready は required 行の missing-verification を ready 拒否条件に含めず（case-ready SKILL.md 86 行「最終検査は case-close の QG-4」）、QG-4 は required 行の verification 対応欠落を完了阻止とする（qg-4-final-acceptance.md 489 行。493 行は missing 系検出時の処置を case-run への差し戻しとする）。機械工程は QG-4 側の契約で実装されており、Issue 契約が後払いを許容する対象 REQ 行を対照する入力を持たない。case-ready が親 Case の完了への後払いを許容しても、その子を case-close が完了できる経路がない
- **自律対応内容**: PR #4662 は merge せず、Issue #4659 は open のまま、Root Case #4656 の実行構成表は未更新で停止した（case-close SKILL.md 59 行の HITL 承認境界「QG-4 不合格・検査不能時はマージせず停止」）。機械工程入力の `traceabilityReqIds` を空にして zero-target 経路を通すこと（#4659 は対象 REQ 行 1 件であり虚偽宣言になる）はしなかった。機械工程が生成した終了判定記録（`.agentdev/close-acceptance/issue-4659.json`、accepted=false）は README の手動回収経路で退避・削除した
- **ユーザー確認有無**: あり（監督への停止報告で解消方向の選択肢を提示。解消方向は本 capture では判断していない）
- **REQ・Decision・Design影響**: あり（QG-4 の検証対応の 3完全性ゲート、case-close 機械工程 Design と `close_mechanical_steps.ts`、case-ready の受け入れ義務の対応付けの整合。判断は backlog-review で行う）
- **横展開観点**: 「ある工程の完了条件へ後払いする」構成は、後払い先の工程が完了するまで子の完了ゲートを通らない場合に循環する。後払いを許容する工程（case-ready）と完了を判定する工程（case-close・QG-4）の許容集合を突合せる
- **再発条件**: case-ready が required 行の verification 対応の作成を親 Case の完了へ後払いし、子 Issue の完了条件が「本 Issue の不合格とはしない」と明記したとき。子 Issue の case-close で機械工程の traceability-check が fail となり完了できない
- **予防策候補**: (a) 子 Issue の実装 PR で verification 対応まで作成する構成を case-ready が取る（親への後払いを許容しない）、(b) 機械工程の対象 REQ 行モードに Issue 契約上許容された既知 missing を対照する入力を追加する（Design 変更）、(c) 親 Case の case-close が verification 対応を作成してから子を完了する順序を case-ready が実行構成へ明記する
- **想定反映先**: `agentdev-quality-gates` references（QG-4 の検証対応の 3完全性ゲート）、`agentdev-workflow-case-close` の機械工程 Design と `scripts/src/close_mechanical_steps.ts`、`agentdev-workflow-case-ready` references（受け入れ義務の対応付け）
- **関連**: Root Case #4656、子 Issue #4659、PR #4662、既存 intake `2026-12-29-case-run-4569-preexisting-missing-verification-cross-cutting-candidate`
- **タグ**: `#case-close` `#case-ready` `#qg-4` `#traceability` `#missing-verification` `#circular-dependency`
