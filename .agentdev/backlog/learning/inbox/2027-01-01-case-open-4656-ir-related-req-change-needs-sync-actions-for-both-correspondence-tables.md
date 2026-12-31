---
id: 2027-01-01-case-open-4656-ir-related-req-change-needs-sync-actions-for-both-correspondence-tables
created_at: 2027-01-01T01:35:00+09:00
source: case-open capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の設計PR #4657 の初期 commit b5447ad63 で、要件docの操作が rule-ownership.md のみを更新し req-impact-map.md の REQ-002 行と IR-008 文書の related_design が追随しなかったことによる。同一 PR の commit 48b2066cf で同期修正済み)
status: inbox
---

## 2027-01-01: IR の related_req / related_design を変える要件展開では、req-define が rule-ownership.md と req-impact-map.md の両対応表の同期操作を同じ artifact_actions に含める。case-open は Design 操作の適用後に両対応表と IR 文書の一致を突合する

- **問題事象**: RU-0369（まとまり⑤）の要件docは IR-008・IR-062・IR-077 の related_req へ REQ-002 を加える操作と rule-ownership.md の 3 行の更新（ACT-DESIGN-032〜034）を含んだが、`req-impact-map.md` の REQ-002 行の更新と IR-008 文書の related_design の更新を含まなかった。設計PR #4657 の初期 commit b5447ad63 で両対応表に drift が生じ、全量整合性チェックは OK 26 / NG 0 で通過した。baseline: main 1f06bc8be、2027-01-01
- **発生局面**: req-define の要件展開（Design 更新操作の立案）と case-open の Definition Package 適用（STEP-4 設計 PR 作成）
- **検知方法**: 設計PR 作成後の差分確認で、IR 文書の related_req / related_design と rule-ownership.md の行、req-impact-map.md の REQ-002 行を機械突合して検出した（監督の指摘による。要件docの操作の適用と verbatim 突合だけでは検出されない）
- **根本原因**: req-define の操作立案が、Design 上の手動同期規則（rule-ownership.md 20 行・113 行、`req-impact-map.md`「同期更新が必要なケース」）が要求する「両対応表を同一 PR で更新する」操作を、同期元の IR 文書と rule-ownership.md までで完了したと扱った。逆方向対応表（req-impact-map.md）と IR 文書の related_design が同期対象として認識されていなかった。同期を確かめる検査がないため（intake 側で扱う）、適用時の検証でも検出されなかった
- **自律対応内容**: 同期規則から導ける修正として 2 ファイル 3 行（`req-impact-map.md` の REQ-002 行へ IR-008・IR-062・IR-077 を追加、IR-008 文書の related_design へ agentdev-authoring.md を追加、`req-impact-map.md` の frontmatter `updated` を当日へ）を設計 PR へ commit 48b2066cf として加えた。適用後に IR 文書と rule-ownership 行の一致 3 / 3 と、REQ-002 行と related_req に REQ-002 を持つ IR 6 ルールの過不足なしを機械確認した。手順文書の修正は行っていない
- **ユーザー確認有無**: あり（監督指示による同期修正。設計PR #4657 本文の「決定事項」(4) と Root Case #4656 本文の case-open 確認事項に記録）
- **REQ・Decision・Design影響**: なし
- **横展開観点**: IR の related_req / related_design を変える要件docは、同期元の IR 文書と rule-ownership.md に加えて、req-impact-map.md の該当 REQ 行（REQ 文書単位。related_req が REQ-NNN-MMM の行 ID で書かれていれば同じ REQ 文書へ集約する）と IR 文書の related_design の更新を同じ artifact_actions に含める。case-open は Design 操作の適用後、要件docの verbatim 突合に加えて、related_req / related_design を変更した IR について両対応表との一致を機械突合する。Design 上の同期規則は「IR 文書を正とする手動管理」であるため、操作の網羅は req-define の立案側が、適用後の一致は case-open の検証側が担う
- **再発条件**: IR の related_req / related_design を変更する要件展開で、req-impact-map.md の REQ 行や IR 文書の related_design の更新操作を要件docが含まない場合
- **予防策候補**: (1) req-define の Design 操作の立案規則（`req-draft-output.md` または要件分析の公開知識節）へ「IR の related_req / related_design 変更時は rule-ownership.md の IR 行と req-impact-map.md の REQ 行の更新を同じ artifact_actions に含める」ことを明記する、(2) case-open の機械工程手順（definition-pr-and-idempotency.md の入力 JSON 組立、root-case-and-definition-package.md の適用後検証）へ両対応表の同期突合を加える
- **想定反映先**: `docs/designs/commands/req-define/references/req-draft-output.md`、`agentdev-workflow-req-define` references（要件分析の公開知識節）、`agentdev-workflow-case-open` references（definition-pr-and-idempotency.md の機械工程手順、root-case-and-definition-package.md）
- **関連**: intake `2027-01-01-case-open-4656-no-sync-check-between-ir-related-fields-rule-ownership-and-req-impact-map`、既存 learning `2027-01-01-case-open-4656-assembly-evidence-does-not-guarantee-oldtext-whole-file-uniqueness`、Root Case #4656、設計PR #4657（commit b5447ad63 → 48b2066cf）
- **タグ**: `#case-open` `#req-define` `#definition-edit` `#rule-ownership` `#req-impact-map` `#related_req`
