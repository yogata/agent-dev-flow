---
id: 2026-12-01-issue-body-start-datetime-format-variance
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。Issue #4266/#4262/#4264 本文、Issue #4262 完了記録コメント 7295539124 所見 (8))
status: unreviewed
---

# Issue 本文の開始日時の表記ゆれ (ISO 8601・JST 明記なし・JST 付きが混在)

- **課題**: Epic #4244 の Issue 本文に記録される開始日時 (case-run の親が最初の dirty を観測した時刻) の表記が Issue ごとに揃っていない。#4266 は ISO 8601 (2026-12-01T06:08:26+09:00)、#4262 は「2026-12-01 06:04」(JST 表記なし)、#4264 は「2026-11-30 23:48 JST」。検証自体は通過しているが、様式が統一されていないため機械処理・突合時に解釈の手間が生じる
- **期待する処分**: 開始日時の様式の統一 (ISO 8601 への統一、または JST 明記いずれかへの統一)。Issue 本文テンプレート・case-open の本文生成手順への反映の検討を含む
- **出典**: Issue #4266/#4262/#4264 本文、Issue #4262 完了記録コメント 7295539124 所見 (8) (「Issue 本文の開始日時の表記『2026-12-01 06:04』は ISO 8601 でなく JST 表記がない。前工程の Issue と同じ形式。検証は通過、所見のみ」)
- **実証根拠**: 3 Issue 本文の実読 (実装記録コメント 7294963658・7295518659 に記録された工程時刻との対応も参照可能)。計測 baseline: 2026-12-01
- **関連**: intake: 2026-11-25-case-close-child-epic-end-date-nine-hours-ahead.md (.agentdev/backlog/intake/inbox/、時刻系の既知所見: Epic 終了日時の 9 時間ずれ)
