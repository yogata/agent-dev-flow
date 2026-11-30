---
id: 2026-11-30-targetversion-same-key-rejection-no-test
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。Issue #4260 完了記録コメント 7280643882 所見 (3)、PR #4289 本文 (対象版照合の 3 層))
status: unreviewed
---

# targetVersion 差分の same-key 拒否を直接固定する試験がない (scope 差分の試験と同一コード経路で拒否される)

- **課題**: Issue #4260 (PR #4289) の実装で、targetVersion が異なる同一キー (same-key) 要求の fail-closed 拒否を直接固定する試験がない。scope 差分の試験と同一コード経路 (isSameRecordedTransition の内容照合に targetVersion を含める層) で拒否されるため挙動は担保されているが、対象版差分単独の試験ピンがない
- **期待する処分**: 対象版差分単独の same-key 拒否試験の追加要否の判断 (test 補強)。追加する場合は transition-target-and-concurrency.test.ts への試験追記
- **出典**: Issue #4260 完了記録コメント 7280643882 の所見 (3)
- **実証根拠**: 対象版照合は schema の必須化、identity の逐語照合、内容照合の 3 層で立証されており、別版 same-key 要求の fail-closed 拒否は試験で確認済み (ただし scope 差分と同一経路)。計測 baseline: 2026-11-30、HEAD 85ec0209d、43 pass / 0 fail (5 連続)
- **関連**: intake: 2026-11-30-identity-yaml-empty-values-hold.md (.agentdev/backlog/intake/inbox/、対象版照合の空値挙動)
