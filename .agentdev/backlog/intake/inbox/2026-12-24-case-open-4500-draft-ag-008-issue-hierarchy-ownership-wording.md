---
id: 2026-12-24-case-open-4500-draft-ag-008-issue-hierarchy-ownership-wording
created_at: 2026-12-24T19:35:00+09:00
source: case-open capture (Root Case #4500〔RU-0354〕の case-open。adversarial-review の stream B の批判 1 で検出)
status: unreviewed
---

# draft の合意項目 AG-008 と case_open_hints の注記が Issue の階層の決定者を case-open と記し、case-open Design と一致しない

- **課題**: 要件ドラフト `.agentdev/drafts/req-draft-temp-material-three-layer-separation.md`（RU-0354）の合意項目 AG-008（80 行）は「実行単位の分解は case-open が決定し、この draft は分解の参考情報を示す。Issue の階層は case-open が決定する。」と記し、case_open_hints の注記（2017 行）も「Issue 階層は case-open が決定する」と記す。一方、case-open command Design（`docs/designs/commands/case-open.md` 32 行・128 行）と case-open workflow skill の非対象の規定（`src/common/skills/agentdev-workflow-case-open/SKILL.md` 10 行）は、Standard / Epic の最終確定と Child Issue / Wave の作成を case-ready が所有すると定める。影響は、合意済み入力が階層の決定権を case-open に帰属させるため、case-open が Epic への集約（単独根を Standard flow として切り出さない判断）を記録する際に、決定権の境界を別途説明する必要が生じたことである。処理は block されなかった（今回の case-open は階層の構成案と根拠、決定権の境界を Definition Package 構成案へ記録した）。
- **期待する処分**: 修正対象の候補は、req-define の合意項目と case_open_hints の注記の文言（階層の決定者を case-open とする記述を、case-open が階層の構成案と根拠を記録し case-ready が最終確定する旨へ合わせる）、または case-open Design の規定との整合確認。選択は intake pipeline と req-define の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: draft `.agentdev/drafts/req-draft-temp-material-three-layer-separation.md` の 80 行（AG-008）と 2017 行（case_open_hints の注記）。Root Case #4500（RU-0354）の case-open。設計PR #4501（Issue 構成案と決定権の境界の記録先）。
- **実証根拠**: baseline main b362238a70c28d8912852080fa8c6074a60d0b6a（2026-12-24）。draft 80 行、2017 行（上記引用）。`docs/designs/commands/case-open.md` 32 行「execution contract の確定、Standard / Epic の最終確定、Child Issue / Wave の作成、RU 削除、proposed Decision の受理評価は case-ready 実行契約（REQ-061）が所有する」、128 行「execution contract の確定、Standard / Epic の最終確定、Child Issue・Wave の作成（case-ready: REQ-030-008）」。`src/common/skills/agentdev-workflow-case-open/SKILL.md` 10 行（非対象: execution contract の確立、Standard / Epic の最終確定、Child Issue / Wave の作成）。
