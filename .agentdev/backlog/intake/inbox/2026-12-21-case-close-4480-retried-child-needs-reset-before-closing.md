---
id: 2026-12-21-case-close-4480-retried-child-needs-reset-before-closing
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 の case-close、Epic #4480 実行構成表への反映)
status: unreviewed
---

# やり直しで完了した子 Issue の実行構成表を failed から completed へ確定させる手順が case-auto と case-close のどちらにも明示されていない

- **課題**: case-close の QG-4 不合格で子 Issue が `failed` になり、その後の case-run のやり直しで completed-pr となった場合、実行構成表の行は `failed` のまま残る。case-close の closing 書込み（agentdev-epic-tracker の applyClosingStatus）は「既に終端子状態の行は更新対象外」のため `failed` を `completed` へ置換できず、子の completed を前提とする後続 Wave が選択対象にならない。`reflect.ts reset`（blocked / failed から pending への戻し）は agentdev-epic-tracker の「再試行の pending 戻し」にあるが、実行時点は「実行側 workflow の判断」とされるのみで、case-auto の再委譲と case-close の closing 書込みのいずれの手順にも reset の実行が書かれていない。本 Case では stage 3 のやり直しも reset を行わず（記録は「completed の書き込みは case-close が行う」と期待）、case-close が reset と closing を続けて適用して初めて completed となった
- **期待する処分**: 再試行が completed-pr で終わった子の行を `pending` へ戻す処理を、case-auto の再委譲時と case-close の QG-4 合格後の closing 書込み時のいずれかに正規の手順として記載する。あわせて agentdev-epic-tracker の case-close 判断順序に「行が failed のときは reset を先行させる」旨を加える
- **出典**: case-close capture（Root Case #4480 Wave-1 の case-close、Epic #4480 実行構成表への反映）
- **実証根拠**: `src/common/skills/agentdev-epic-tracker/SKILL.md`「主要な判断順序（case-close: completed/ blocked/ failed 更新）」のべき等性確認（既に終端子状態ならスキップ）と「再試行の pending 戻し」節、`references/epic-reflect-coordination.md`「再試行の pending 戻し」節。agentdev-workflow-case-auto と agentdev-workflow-case-close の本文・references に reset・pending 戻しの記述はない（main `da0645172` で grep を実施）。本 Case では 2026-12-21 08:15 JST に `reflect.ts reset` と `reflect.ts closing --status completed` を #4482・#4483 の順で適用し、Epic #4480 本文を 1 回で更新した（updatedAt 2026-12-20T23:15:10Z）。関連: agentdev-workflow-case-auto、agentdev-workflow-case-close、agentdev-epic-tracker
