---
id: 2026-12-28-case-close-4558-zero-target-epic-final-close-needs-known-missing-baseline-for-exit-2-traceability
created_at: 2026-12-28T16:10:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕の Epic 最終 case-close。PR なし・対象 REQ 行 0 件の構成で pre-merge 機械工程を 2 回実行した運用から)
status: inbox
---

## 2026-12-28: 対象 REQ 行 0 件の Epic の最終 close は、traceability check の全体実行が終了コード 2 でも既知欠落の識別子集合が基線と同一なら機械受理され、verdicts 込みの fresh revision 再実行で permitted になる

- **問題事象**: 子 Issue が REQ 行を変更しない Epic（RU-0360、Root Case #4558）の最終 close では、close の traceability gate は `--req` を持たない全体実行になり、既存債務により pass 10 / fail 2（missing-implementation 43 件・missing-verification 27 件）、終了コード 2 で終わる。機械工程 (`close_mechanical_steps.ts`) の入力は、対象 REQ 行 0 件を `traceabilityReqIds: []` で宣言し `traceabilityKnownMissingBaseline`（missingImplementation / missingVerification の識別子集合）を渡す経路でのみこの終了コード 2 を受理する。基線を渡さなければ新規欠落の判別ができず受理されない。また verdicts を渡さない 1 回目の実行では終了判定記録は accepted:false の暫定記録になる。
- **発生局面**: case-close（Epic の最終終了。PR なし、worktreeRoot == main root、acceptanceSubjectKind epic）。
- **検知方法**: 報告 JSON の traceability-check が status pass・exitCode 2・summary "pass=10 fail=2"、integrityMachineAcceptance.accepted true、diff.closeAcceptanceRecord.accepted が 1 回目 false・2 回目 true。
- **根本原因**: 全体実行の終了コードは既存債務の件数を反映し、変更起因の悪化とは独立だから。対象 REQ 行 0 件の Case では「悪化 0 件」の判別基準が基線との識別子集合の比較のみになる。
- **自律対応内容**: case-ready 時点の全体実行の stdout（main a0b4613c3）から 2 種の識別子集合を抽出して基線 JSON を作り、機械工程入力へ `traceabilityReqIds: []` と基線を渡した。機械工程入力は `--validate-input` で事前検証してから重い実行に進んだ。1 回目（verdicts なし）で全ゲートの結果と基線対照（新規 0・解消 0）を確定し、完了記録コメントと本文更新の後に fresh revision で verdicts 5 件・横断義務 TS-004 を渡して再実行し、permitted true・accepted true を確認して issue_close した。2 回とも integrityGates は cli.ts の全量整合性チェックと bun test 3 分割を含み、重い検証は並行させず直列で実行した（341 秒と 342 秒）。
- **ユーザー確認有無**: なし（監督指示「重い検証は重ねず」を「並行して重ねない」と読み、直列 2 回を正規の最小回数とした運用判断。判定根拠コメントへ記録）。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 対象 REQ 行 0 件の Case の close では、case-ready の全体実行証跡を基線として保存しておくと最終 close での再抽出が不要になる。基線は件数でなく識別子集合で保持する。Epic の子状態を証拠とする完了条件は、verdicts の grounds に `evidenceUsesProcessState: true` と `processStateIsExplicitCondition: true` を立てる。
- **再発条件**: REQ 行を変更しない Epic や verify-only closure の最終 close で、traceability gate を全体実行で構成するとき。
- **予防策候補**: case-close の references に「対象 REQ 行 0 件の close は `traceabilityReqIds: []` + `traceabilityKnownMissingBaseline`（case-ready の全体実行から抽出）で構成する」ことと、「1 回目は verdicts なしで証拠確定、2 回目は fresh revision で verdicts 込み」という 2 回の役割分担を明記する。
- **想定反映先**: `agentdev-workflow-case-close` references `qg4-and-closing-steps.md`、`scripts/README.md`
- **関連**: Root Case #4558、完了記録コメント issuecomment-8142016379、終了判定コメント issuecomment-8142324318、learning `2026-12-26-case-ready-4528-traceability-exit-code-zero-requires-scoped-req`、`2026-12-27-case-close-4536-epic-final-close-mechanical-rerun-heavy-gate-minimization`
- **タグ**: `#case-close` `#QG-4` `#traceability` `#Epic最終close`
