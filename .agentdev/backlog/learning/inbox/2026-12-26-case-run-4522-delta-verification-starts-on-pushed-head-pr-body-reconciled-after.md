---
id: 2026-12-26-case-run-4522-delta-verification-starts-on-pushed-head-pr-body-reconciled-after
created_at: 2026-12-26T12:52:00+09:00
source: case-run capture (子 Issue #4522〔Epic #4518 / RU-0356〕の case-run の修正ラウンドにおける独立検証と親の突合の観測から)
status: inbox
---

## 2026-12-26: 修正ラウンドの独立検証は push 済みの不変の HEAD に対して開始できる。PR 本文の申告値は実行担当の完了後に親が突合する

- **問題事象**: 子 Issue #4522 の修正ラウンドで、実行担当が PR #4527 の本文を更新している時点で、push 済みの修正後 HEAD (910484474) に対する独立検証 (差分の再確認) を開始できた。独立検証は PR 本文 (申告値) との突合を対象外とし、親が実行担当の完了後に PR 本文の申告値を実測値と突合したところ、PR 本文の Design のパス参照の件数 (本文は 1 箇所、実数は 2 箇所) と、実行担当の最終報告の試験ファイルの行数 (報告は 587 行、実数は 606 行) に差があった。
- **発生局面**: case-run の修正ラウンドの独立検証と PR 本文の更新の並行。
- **検知方法**: 親の reconcile (PR 本文と実行担当の最終報告の申告値を、独立検証と親の実測値と突合)。
- **根本原因**: 実測値を PR 本文や最終報告へ転記する際の更新漏れと数え間違い。
- **自律対応内容**: 完了記録コメント (Issue #4522) に実数を記載し、PR 本文との差を明記した。PR 本文は修正していない (merge 済み)。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 検証対象は commit (不変) に固定し、実行担当の PR 本文の更新と並行して独立検証を進められる。PR 本文と最終報告の申告値は、親が実行担当の完了後に実測値と突合し、差は PR 本文の修正または完了記録への注記で解消する。
- **再発条件**: 実行担当が PR 本文や最終報告に実測値 (件数、行数) を手で転記する場合。
- **予防策候補**: agentdev-workflow-case-run の references の完了報告と親の突合の手順に「申告値は実測の出力から転記し、転記元のコマンドを添える」ことを明記する。PowerShell から commit message を渡す際の `$` の展開による文字化け (同時登録の intake) とあわせて、文字列は single quote またはファイル入力で渡す。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md
- **関連**: `2026-12-26-case-close-4522-commit-message-dollar-sign-escaped-by-powershell` (intake)
- **タグ**: `#case-run` `#independent-verification` `#pr-body`

---
