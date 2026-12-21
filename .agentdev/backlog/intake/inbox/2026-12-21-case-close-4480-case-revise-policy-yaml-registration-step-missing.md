---
id: 2026-12-21-case-close-4480-case-revise-policy-yaml-registration-step-missing
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 1〔req-define から申し送られた契約上の空白〕)
status: unreviewed
---

# case-revise に traceability/policy.yaml への登録の手順がない（保存実体の委譲先と artifact_actions が REQ・Decision・Design に限定される）

- **課題**: 再合意した Definition 変更に traceability/policy.yaml への登録（verification 軸の任意登録など）を含む場合、case-revise の保存実体の委譲先は REQ / Decision / Design の 3 種で、artifact_actions の artifact も req・decision・design に限定されるため、policy.yaml への登録を表現する場所がない。先行例では PR #4387 が 2 ファイルを変更している
- **期待する処分**: case-revise の保存実体と artifact_actions に traceability/policy.yaml を含めるか、含めない場合は登録を要件doc の作業項目として同じ PR に含める運用を正規文書に明記するかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 1〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 1。同 PR は要件doc の AG-001 に全文を記録した作業項目として policy.yaml への登録（REQ-133-003・007・008 の 3 行と根拠のブロックコメント 1 行）を同じ PR に含めた（差分は REQ-133.md が +3 / -1、policy.yaml が +4 / -0）
