---
id: 2026-12-27-case-open-4546-case-close-e3-targets-running-state-not-in-persisted-4-values
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。要件定義の申し送りの対象外発見を監督指示により新たな観測として登録)
status: unreviewed
---

# case-close の E3 は PR 作成済み子 Issue の特定を `running` 状態のみを対象としており、永続状態 4 値からは対象を特定できない

- **課題**: `src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md` の「E3: PR 作成済み子Issue 特定」は「現在 Wave の `running` 状態の子Issue を特定する。`pending`/ `ready`/ `blocked`/ `failed` は対象外（べき等性）。」と記す。`running` は子 Issue の永続状態 4 値（pending、completed、blocked、failed。REQ-035-004）に含まれず、実行構成表の状態列の読取りだけでは E3 の対象集合を確定できない。E3 の対象を何から導出するかが手順として読み取れない状態である。
- **期待する処分**: E3 の対象特定を、永続状態の読取りと作業 PR の実在の確認（PR 一覧の読取など）の組合せから導出する手順へ更新する。RU-0359 の AG-002（squash merge 後確認 6 項目の体系化）の実現と同じ変更単位で整理するか、別要求とするかは backlog-review で判断する。
- **出典**: Root Case #4546（RU-0359）の case-open。要件定義の申し送りの対象外発見（監督指示により本 Case では修正せず登録のみ）。
- **実証根拠**: baseline main 55af1c670（2026-12-27）。(1) `src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md` 17〜19 行。(2) `docs/requirements/REQ-035.md` 21 行の REQ-035-004「子 Issue の永続状態は pending、completed、blocked、failed の4値とし、…」。
