---
id: 2026-12-26-case-ready-4518-merge-unit-of-link-profile-evidence-split
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-6 の QG-2 独立検証の委譲結果から)
status: inbox
---

## 2026-12-26: 「merge 後に main の root で採る」証拠要件は、Epic 分割時に merge の単位を明示して子へ展開する

- **問題事象**: draft の合意事項は「link profile の結果を証拠として採るのは Case の merge 後である」と書いている。Epic に分割すると Root Case 自身は PR を持たず、merge は子 Issue の PR 単位で起こる。Epic 本文の対象要件と合意事項には draft の逐語の「Case の merge 後」が残り、Epic の「実行時の申し送り」と子 #4521 は「子 Issue の merge 後」と書いたため、同じ Epic 内に 2 つの表現が併存した。
- **発生局面**: case-ready の STEP-4/5 (Root Case と子 Issue 本文の展開)
- **検知方法**: 独立検証の委譲先が coverage の確認のなかで付帯観測として指摘した。
- **根本原因**: draft は単一の Case を想定して書かれており、Epic 分割時に merge の単位 (Root Case か子 Issue か) を確定する手順がない。
- **自律対応内容**: 子単位の merge 後の証拠は追加の厳格化で、Epic の完了条件 2 が全単位の統合後の最終状態で両 profile を再実行するため、義務は減っていないと判断して本文を変えなかった。Epic の対象要件と合意事項は draft の逐語を保ち、申し送りで「子 Issue の merge 後」と限定した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: merge や統合を前提とする証拠要件を Epic へ展開するときは、merge の単位を子 Issue の PR と明記し、最終状態の検証は Epic 横断の完了条件へ置く。draft の逐語を Epic に残す場合は、単位の読み替えを申し送りに書く。
- **再発条件**: 単一 Case を想定した test strategy を Epic 構成へ展開するとき。
- **予防策候補**: case-ready の STEP-4 で証拠要件の merge 単位を確認する項目を設ける。
- **想定反映先**: `agentdev-workflow-case-ready` の SKILL.md (STEP-4 の投影)
- **関連**: Root Case #4518、子 Issue #4521
- **タグ**: `#case-ready` `#Epic` `#証拠要件`

---
