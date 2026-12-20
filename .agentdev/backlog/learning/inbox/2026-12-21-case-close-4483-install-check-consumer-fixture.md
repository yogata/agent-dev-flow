---
id: 2026-12-21-case-close-4483-install-check-consumer-fixture
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4483 の case-close、導入検証の check で検出)
status: unreviewed
---

## 2026-12-21: 本体リポジトリでは install.ps1 が実行を拒否するため、導入検証の check は consumer fixture で実行する

- **問題事象**: 導入検証（`scripts/install.ps1 -Mode apply` の後に `check`）を本体リポジトリの main root で実行しようとしたところ、誤実行防止により変更前に停止した（終了コード 1。「このスクリプトは AgentDevFlow を導入するリポジトリ（consumer）専用です。現在のフォルダは AgentDevFlow 本体リポジトリです。」）
- **発生局面**: Issue #4483 の完了条件 2（起動列と起動コマンドの変更後に導入検証の check が通ること）の case-close での確認
- **検知方法**: install.ps1 の終了コードとメッセージ
- **根本原因**: `scripts/install.ps1` L885-888 は、実行ディレクトリ直下に `src/opencode/` がある場合を本体リポジトリ（self-hosting 構成）と判定して停止する（REQ-050-006）。導入検証は、チェックアウトが `.agentdev-plugin/` 配下にある consumer で実行する前提
- **自律対応内容**: 検証対象 commit の追跡ファイル一式を git の一時 index で展開して `.agentdev-plugin/` とする consumer fixture を作り、そこで `apply`（exit 0）と `check`（exit 0）を実行した。`Mechanical-step prerequisites: 4 target(s), 0 divergence(s)`、`No divergence detected.`（trial integration tree `a0cf8f04a` と main `da0645172` の両方。証跡 `.agentdev/tmp/0352-case-close/v3-4483/c4483-trial-consumer-install-check.json` と `c-wave1-main-consumer-install-check.json`、実行 script は `consumer-install-check.mjs`）。fixture は検証後に削除した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 配布物の起動列や MechanicalStepProbeContract など導入後の挙動を検証するときは、本体リポジトリで install.ps1 を起動せず、対象 commit の追跡ファイルから consumer fixture を作って apply の後に check を実行する
- **再発条件**: 本体リポジトリで導入検証を実行しようとするとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: REQ-050-006、REQ-009-041、learning: 2026-12-21-case-close-4483-gnu-tar-windows-drive-letter（.agentdev/backlog/ 配下）
- **タグ**: `#install` `#consumer-fixture` `#verification`

---
