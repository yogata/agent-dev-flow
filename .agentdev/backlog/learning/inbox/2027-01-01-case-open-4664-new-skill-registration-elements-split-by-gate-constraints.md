---
id: 2027-01-01-case-open-4664-new-skill-registration-elements-split-by-gate-constraints
created_at: 2027-01-01T11:18:27+09:00
source: case-open capture (Root Case #4664〔RU-0379〕の case-open。要件ドラフトの RA-002「新スキルの登録」が manifest 2 copy・docs/designs/INDEX.md・traceability sidecar を実現面にまとめていたが、IR-068・traceability check の invalid-artifact-paths・INDEX.md の登録規則により設計 PR と実装 PR への割り当てが gate から一意に決まることを STEP-3 / STEP-4 で導出したこと)
status: inbox
---

## 2027-01-01: 新規スキル新設の Case では、登録要素（manifest 2 copy・INDEX 行・traceability sidecar）の設計 PR / 実装 PR の割り当ては gate の制約から一意に決まる。要件ドラフトの realization_actions はこの分割を表現しないため case-open が導出する

- **問題事象**: RU-0379 の要件ドラフトは RA-002「新スキルの登録」の ownership_hints に manifest 2 copy・`docs/designs/INDEX.md`・`traceability/agentdev-supervision.yaml`・`scripts/install.ps1` を列挙し、realization_actions（実現面 = 実装 PR）に分類していた。監督の投入指示も「Definition 変更（… traceability の sidecar、manifest の 2 copy、Design の INDEX 行）」と説明していた。一方で機械工程の gate は次を課す。(1) IR-068 は manifest にあって `src/common/skills/` にないスキルを error とする（manifest はスキル実体と同じ PR でしか追加できない）。(2) traceability check の invalid-artifact-paths は sidecar が参照する未実在パスを blocking する（implementation / verification 宣言は実装成果物の実在後でしか宣言できない）。(3) `docs/designs/INDEX.md` の登録規則は新規 Design ファイルの作成と同じ変更で行を追加する（INDEX 行は Design ファイルと同じ設計 PR でしか成立しない）。この 3 つから、INDEX 行と sidecar の design 宣言は設計 PR、manifest 2 copy と sidecar の implementation / verification 宣言は実装 PR への一意の分割が導かれる。
- **発生局面**: Definition Package の生成と設計 PR の作成（case-open STEP-3 / STEP-4）。
- **検知方法**: 設計 PR の内容を組む前に `src/common/skills/repo-agentdev-integrity/rules/ir-068.ts` の実装、agentdev-traceability scripts README の invalid-artifact-paths 定義、`docs/designs/INDEX.md`「新規 Design 追加時の index 登録手順」を読み、要件ドラフトの RA 分割との不整合を確認した。
- **根本原因**: 要件ドラフトの realization_actions は「登録手順」を 1 つの RA にまとめており、Design ファイルの新設に付随して設計 PR で成立する要素（INDEX 行、sidecar の design 宣言）と、スキル実体の実在が前提で実装 PR でしか成立しない要素（manifest 2 copy、sidecar の implementation / verification 宣言、junction）を区別しない。case-open の reference は新規 REQ / Decision ファイルの 手動配置は定めるが、新規 Design に付随する登録要素とスキル実体の登録要素の PR 割り当てを明示しない。
- **自律対応内容**: 設計 PR には REQ-135.md、agentdev-supervision.md（Design）、INDEX.md の行追加、sidecar の design 宣言（REQ-135-001〜020）のみを含め、manifest 2 copy と sidecar の implementation / verification 宣言は実装 PR（RA-002）へ回した。分割の根拠を Root Case 本文の「主な変更対象」と設計 PR 本文に明記した。結果は check_integrity OK 26 / NG 0 / Warning 0 / Error 0（走査 1227 件・ルール 25 件、definition branch HEAD c53ef3c04）、traceability check は missing-design 0 件・invalid-artifact-paths pass・duplicate-inconsistencies pass、fail は missing-implementation / missing-verification の 20 行のみ（deferred）。
- **ユーザー確認有無**: なし（REQ・Design と gate の決定的な挙動から一意に導ける手順判断として実行側で決め、完了報告に記録）。
- **REQ・Decision・Design影響**: なし（手順の知見。正規成果物の変更は不要と判断する）。
- **横展開観点**: 新規スキル（`src/common/skills/agentdev-*`）を新設するすべての Case で成立する。traceability sidecar を新設する Case でも、implementation / verification 宣言は実装 PR に置く規則が同じく成立する。新規 Decision のみを伴う Case では該当しない。
- **再発条件**: 新規スキルの新設を要件ドラフトの RA に「登録」としてまとめ、case-open が登録要素の PR 割り当てを導出する場合。
- **予防策候補**: (1) case-open の reference に、新規スキル新設時の登録要素の PR 割り当て（INDEX 行・sidecar の design 宣言は設計 PR、manifest 2 copy・sidecar の implementation / verification 宣言は実装 PR）を明記する。(2) req-define の req-draft-output の realization_actions の説明に、スキル実体の実在が前提の登録要素は実現面へ、Design ファイルの新設に付随する登録要素は Definition 側へ置く区分を追記する。
- **想定反映先**: `agentdev-workflow-case-open` references `definition-pr-and-idempotency.md`（新規ファイルの手動配置手順への補足）、`agentdev-workflow-req-define` references（realization_actions と artifact_actions の PR 割り当ての説明）。
- **関連**: Root Case #4664、設計 PR #4665、RU-0379 の RA-002、`src/common/skills/repo-agentdev-integrity/rules/ir-068.ts`、`src/common/skills/agentdev-traceability/scripts/lib/check.ts`（invalid-artifact-paths）、`docs/designs/INDEX.md`「新規 Design 追加時の index 登録手順」、intake `2027-01-01-case-open-4664-new-skill-registration-pr-assignment-undefined.md`。
- **タグ**: `#case-open` `#definition-pr` `#new-skill` `#manifest` `#traceability-sidecar`
