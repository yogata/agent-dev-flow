---
id: 2026-12-25-case-close-4508-root-case-state-stays-ready-after-case-run
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。完了記録コメントの「正規状態の訂正」と「関連合意・成果物」の観測から回収)
status: unreviewed
---

# Root Case（Epic）の正規状態が子 4 件の case-run・統合・クローズの完了後も `ready` のまま残り、case-close の開始時に `running` への訂正が必要になった

- **課題**: Root Case #4508 の本文「進行状況」の正規状態は、Wave 1 の子 4 件（#4510〜#4513）の case-run、PR の統合、Issue のクローズがすべて完了したあとも `ready` のままだった（case-run の工程記録コメント 8066289355 が統合の完了を 2026-12-25 12:35Z に記録。case-close の開始時点で本文の正規状態は `ready`）。lifecycle-state-machine Design は Root Case の遷移を case-run で `ready -> running`、case-close で `running -> closing -> closed` と定めるが、`agentdev-workflow-case-run` の skill 配下には Root Case の正規状態を `running` へ更新する手順の記述がない（配下の md に `running` の語が 0 件）。実行中は Epic 本文の実行構成表の子状態（completed）だけが更新され、正規状態は case-close が `closed` へ遷移させるときに初めて訂正された。
- **期待する処分**: Root Case の正規状態の `ready -> running` の遷移を case-run の手順に明記する（書き手と時点を確定する）か、遷移を省略した場合の記録様式を認めるかの要否判断。判断は backlog-review に委ねる。反映先候補は `src/common/skills/agentdev-workflow-case-run/`（workflow 本体）と `docs/designs/workflows/lifecycle-state-machine.md`。
- **出典**: Issue #4508 の工程記録コメント 8067840911（「正規状態の訂正」節、観測 1）、8066289355（case-run の工程記録）。
- **実証根拠**: `docs/designs/workflows/lifecycle-state-machine.md` の 59〜60 行（工程別の Root Case の遷移）。`src/common/skills/agentdev-workflow-case-run/` 配下の md に `running` を含む行がないこと（2026-12-25 の grep で 0 件）。`src/common/skills/agentdev-workflow-templates/references/issue-progress-sections.md` の 25 行（Root Case のみが正規状態を保持する規定）。観測時の main は fed13fdca。
