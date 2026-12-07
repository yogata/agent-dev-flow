---
id: 2026-12-07-case-run-gate-levels-req-remnants-44-lines-49
created_at: 2026-12-07T21:13:31+09:00
source: case-run capture (Root Case #4383 の case-run PR #4386 本文 Findings (h)。ユーザー承認済みの intake 候補)
status: unreviewed
---

# gate-levels.md に REQ 行 ID が 44 行 49 occurrences 残存（配布物ゼロ汚染の既存混入）

- **課題**: `src/common/skills/repo-agentdev-integrity/references/gate-levels.md`（コピー投影側 `.opencode/skills/repo-agentdev-integrity/references/gate-levels.md` も同一内容）に REQ 行 ID が 44 行に 49 occurrences 残存する。同ファイルは配布物（`src/common/skills/` 配下）であり、配布物ゼロ汚染の観点で REQ-ID を配布物本文に含めるべきではない。main に既に存在する既存混入であり、case-run PR #4386 の変更起因ではない
- **期待する処分**: backlog-review で処分方針（REQ 行 ID の括弧書き除去の範囲と優先度）を判断する。ユーザーは本 findings を case-close をブロックせず backlog review へ回す判断を承認済み
- **出典**: Root Case #4383 の case-run #2（PR #4386 本文 Findings (h)。`.agentdev/tmp/case-run2-phase3a/pr-4386-body-after.md`）。ユーザー判断: backlog review 回し、case-close 非ブロック
- **実証根拠**: RA-014 の編集は L13 末尾セルの REQ-ID 括弧「（REQ-053-001/006）」の括弧ごとの削除に限定（再合意 CR-022 (b) の合意範囲）。削除後の測定で REQ 行 ID が 44 行 49 occurrences 残存（`.agentdev/tmp/case-run2-phase3a/gate-levels-req-scan.json`: linesWithReqRowId 44、occurrences 49、projectionsIdentical true、両投影 9309 B で byte 一致）。代表例: L11「（REQ-0108-056/254/261/262）」、L15「（REQ-0108-262）」、L116 の複数 REQ 行 ID 等。TS-009 の検証は REQ-053-001/006 の 0 行化のみを対象とし、残存 44 行は検証対象外
- **関連**: PR #4386 Findings (d)（同ファイル L13 分は RA-014 で解消済み）、再合意 CR-022 (b)
