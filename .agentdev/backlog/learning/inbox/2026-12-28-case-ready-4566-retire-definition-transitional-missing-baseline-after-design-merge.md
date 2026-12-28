---
id: 2026-12-28-case-ready-4566-retire-definition-transitional-missing-baseline-after-design-merge
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。policy.yaml の optional 登録を除去する Definition を持つ RETIRE 系 Case の STEP-2 基線比較と QG-2 判定の運用から)
status: inbox
---

## 2026-12-28: policy.yaml の optional 登録を除去する RETIRE 系 Definition は case-ready 時点で missing が一時的に増える。基線は設計PR 取り込み後の main で、識別子集合の内訳（取消し・遷移・新規未達）とともに採る

- **問題事象**: REQ 行の物理削除を case-run の実現面とする RETIRE 系の Case（RU-0361、Root Case #4566）では、Definition（設計PR）が `traceability/policy.yaml` から REQ-117・REQ-113 の optional 登録を除去するため、設計PR の merge から物理削除までの間、これらの行が対応必須となり、traceability check の全体実行の missing-implementation・missing-verification が一時的に増える。件数だけを見ると Case 起因の悪化と区別できない。
- **発生局面**: case-ready（STEP-2 の canonical 再取得後の基線比較、STEP-6 の QG-2 判定、Epic 本文の後続への引継ぎ事項と完了条件の展開）。
- **検知方法**: merge-base（e73edfc3f）と merge 後の main（7ea69f036）の全体実行の missing 系の識別子集合の差分を、Design の diff（policy.yaml の除去された登録、取消しとなった REQ 行）と突合して内訳を分類した。
- **根本原因**: 全体実行の missing は「対応必須かつ対応なし」の行を数えるため、policy.yaml の optional 登録の除去は削除予定行を即座に missing へ移し、物理削除が merge されるまで残る。件数は既存債務・取消し・遷移・新規未達の合算で、内訳は返さない。
- **自律対応内容**: 基線を merge 後の main 7ea69f036（pass 10・fail 2、missing-implementation 39 件・missing-verification 38 件）で採り、内訳を決定的に分類した: implementation は取消し 7 件（REQ-051-001/002/005/006/007/008/009）、遷移 2 件（REQ-117-003・REQ-117-005）、新規未達 1 件（REQ-010-091。移管行。implementation 宣言は合意済み Definition にない）。verification は遷移 11 件（REQ-113-001/002、REQ-117 の 9 行）。全子の変更反映後の期待値を implementation 36 件・verification 27 件と導出した（39 から REQ-117 の 3 行、38 から 11 行が識別子ごと消える。AG-013 の目安 36 側）。Epic 本文の完了条件は、10 検査の pass と missing 系の識別子集合が基線の部分集合であることを条件とし、件数の目安は AG-013 の展開のまま保持した。遷移と新規未達は合格として扱わず未達として記録した（監督指示）。
- **ユーザー確認有無**: なし（監督指示「取り除いた REQ-051 の 7 行を除外し、一時的な増加を新しい未達と区別して未達として記録する」に従う運用。判定根拠コメントへ記録）。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: RETIRE 系の Case の case-ready は、scoped 実行（--req 対象行）だけでは遷移を観測できないため、必ず merge-base と merge 後 main の全体実行の識別子集合差分を内訳付きで残す。期待値は「基線から削除予定 REQ の識別子を除いた集合」から導出でき、子の完了条件と Epic の完了条件の両方に部分集合条件として書ける。移管行（旧 REQ の契約を新行へ移す）は implementation 宣言を伴わない限り新規未達として計上されるため、目安の件数に含めて扱う。
- **再発条件**: Definition で `traceability/policy.yaml` の optional 登録を除去し、REQ 行の物理削除を後続工程に置く Case。
- **予防策候補**: case-ready の references `readiness-and-cleanup.md` の STEP-2 に「merge-base と merge 後 main の全体実行の識別子集合差分の内訳（取消し・遷移・新規未達）を記録する」ことを明記する。内訳の導出を機械工程へ持たせることは intake に登録した。
- **想定反映先**: `agentdev-workflow-case-ready` references `readiness-and-cleanup.md`、`scripts/README.md`
- **関連**: Root Case #4566、設計PR #4567、intake `2026-12-28-case-ready-4566-scoped-acceptance-gate-does-not-report-whole-run-transitional-missing`、learning `2026-12-26-case-ready-4528-traceability-exit-code-zero-requires-scoped-req`
- **タグ**: `#case-ready` `#QG-2` `#traceability` `#RETIRE`
