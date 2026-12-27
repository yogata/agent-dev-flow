---
id: 2026-12-27-case-ready-4536-procedure-rule-req-row-implementation-lives-in-procedure-docs
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-4 で後払いの implementation 対応の実体を確定した対応)
status: inbox
---

## 2026-12-27: 手続きの動作を規定する新設 REQ 行は、手順文書に明文がない限り implementation 対応の実体がない。req-define が RA へ手順文書を挙げていない場合、case-ready が対応先を特定する投影判断になる

- **問題事象**: REQ-021-034（宣言コメント行のみの差分は意味変更に該当しない）は design 対応事前確認の手続き動作を規定する行だった。ドラフトの test_strategy は手順実行の確認（TS-006）のみで、realization_actions は req-define・case-open の手順文書を所有対象に挙げていなかった。case-open は手順文書に明文があるかの確認を未達として引き継ぎ、case-ready が 3 手順文書に明文がないことを確認した時点で、後払いの implementation 対応に実体がなかった。
- **発生局面**: case-ready STEP-1（acceptance_gates と case-open の未達事項の確認）と STEP-4（子 Issue の実現方針・変更対象の作成）。
- **検知方法**: agentdev-traceability の check（`--req REQ-021-034`）が missing-implementation・missing-verification を検出。読取専用サブエージェントによる手順文書 3 箇所の確認で明文がないことを特定。
- **根本原因**: req-define の要件展開で、手続きの動作を規定する行とその手順文書（implementation の実体）の対応が artifact_actions・realization_actions のいずれにも記録されない。
- **自律対応内容**: (1) REQ-021-033（後払い対応の実行単位への対応付け）の機構に従い、design 対応事前確認の発動条件を規定する手順文書 3 箇所（req-define の steps-requirement-development.md「STEP-4 展開ゲート詳細」、steps-draft.md「STEP-6: 要件doc生成」、case-open の root-case-and-definition-package.md の手順 4）への明記を REQ-021-034 の implementation 対応として #4538 へ割り当てた。(2) #4538 は docs/ 配下を編集しないため inline 宣言は使えず、宣言を受け持つ sidecar（`traceability/agentdev-workflow-req-define.yaml`・`traceability/agentdev-workflow-case-open.yaml` の既存エントリ）を変更対象へ特定した（独立検証の指摘による修正）。(3) 恒久的な検証手段として、宣言コメント行が要件行の抽出結果を変えないことを固定する回帰試験を #4538 の完了条件 6 とした。(4) 判断と根拠を QG-2 判定記録コメントと Epic 本文へ記録し、case-run 開始前に監督が覆せる状態にした。
- **ユーザー確認有無**: なし（仕様変更・範囲変更・受け入れ緩和・Decision 採否のいずれにも該当せず、通常の運用判断と判定）。
- **REQ・Decision・Design影響**: なし（REQ-021-034 の意味は変更していない）。
- **横展開観点**: 手続きの動作を規定する REQ 行で test_strategy が手順実行確認のみの行は、他の RU でも実体の所在が手順文書になる。Issue が docs/ 配下の編集を禁止する場合、inline 宣言は使えないため、宣言を受け持つ sidecar を変更対象へ列挙する。ドラフトの所有対象外の編集を割り当てた場合は、独立検証の引込候補として記録し、兄弟 RU の同一箇所の有無を確認する。
- **再発条件**: 新設 REQ 行の主語が workflow の手続きで、ドラフトの realization_actions に該当手順文書が挙げられていないとき。
- **予防策候補**: req-define の要件展開で、手続きの動作を規定する行には implementation の実体となる手順文書を realization_actions の所有対象として挙げさせる（intake `2026-12-27-case-ready-4536-req-define-omits-procedure-docs-from-realization-actions-for-procedure-rule-rows`）。
- **想定反映先**: `agentdev-workflow-case-ready` skill の `references/definition-acceptance.md`（acceptance_gates の未達確認で、後払い対応の実体となる成果物が特定できるかを確認する観点）
- **関連**: intake `2026-12-27-case-ready-4536-req-define-omits-procedure-docs-from-realization-actions-for-procedure-rule-rows`
- **タグ**: `#case-ready` `#deferred-obligations` `#traceability-declaration`

---
