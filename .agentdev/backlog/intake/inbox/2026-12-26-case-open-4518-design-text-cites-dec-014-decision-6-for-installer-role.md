---
id: 2026-12-26-case-open-4518-design-text-cites-dec-014-decision-6-for-installer-role
created_at: 2026-12-26T05:27:00+09:00
source: case-open capture (Root Case #4518〔RU-0356〕の case-open。Root Case 起票前の adversarial review の stream C2 による Design 記載の事実確認)
status: unreviewed
---

# 配布依存境界 Design の「projection の分離」節は、installer と installed profile が配置の検証を担う旨を「DEC-014 決定6」に帰属させて引用している

- **課題**: RU-0356 の ACT-DESIGN-003 が「projection の分離」節へ適用した文言は「配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う（DEC-014 決定6）」と書く。DEC-014 決定6 の本文は projection 分離（source、installed、release の各 projection を分離して検査し、一方で許容される残骸が他方にある場合は全体を通過させない）であり、installer が選択ごとの検証を担う旨はそこにはない。その旨は DEC-077 の 34 行目（選択ごとの検証は導入側の installer の check / dry-run / apply が行う）と execution-profiles.md に記載されている。引用先の帰属が広すぎて、根拠をたどる読み手を誤る可能性がある。合意済みの Design 本文であるため、この Case では変更していない。
- **期待する処分**: 引用を「DEC-014 決定6」と「DEC-077」の両方へ補うか、現行のまま維持するかを決める。反映先候補は `docs/designs/integrity/distribution-boundary.md` の「projection の分離」節（Design 確定、または RU-0357 の編集協調の範囲で扱うかは case-close / case-ready の判断に委ねる）。
- **出典**: Root Case #4518（RU-0356）の case-open。adversarial review の stream C2 の所見 E-2（Design 記載の事実確認。判定は REFUTED）。
- **実証根拠**: 適用後の `docs/designs/integrity/distribution-boundary.md` の 138 行目（定義枝 definition/issue-4518 の commit f00ac3eb8）。`docs/decisions/DEC-014.md` の 35〜36 行目（決定6）。`docs/decisions/DEC-077.md` の 34 行目。`docs/designs/integrity/references/execution-profiles.md` の 77 行目（適用後の定義枝。main の適用前は 76 行目）。要件doc のドラフト（`.agentdev/drafts/req-draft-distribution-boundary-model-redefinition.md`、commit 4b3995fb2）の 219 行目（ACT-DESIGN-003）。
