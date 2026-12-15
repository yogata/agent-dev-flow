---
id: 2026-12-15-targeted-docs-guard-adjacent-bun-tests-hit-default-5s-timeout
created_at: 2026-12-15T23:17:00+09:00
source: orchestrator の case-close 実行（Root Case #4461。PR #4463、merge commit 785cd961c。case-close 機械工程 1 回目・2 回目の失敗と切り分け実験)
status: unreviewed
---

# targeted docs guard の直後に実行した bun 試験 gate が既定 5 秒 timeout に達する（targeted docs guard を最後に実行して回避）

- **問題事象**: case-close 機械工程で、targeted docs guard の直後に実行した試験 gate が bun の既定 5 秒 timeout で失敗した。case-ready は `accept_definition_checks_git.test.ts` の 2 試験（git clone の停止を伴う）、release は `distribution-exclusion-consistency.test.ts` の 1 試験。gate 間の順序を変えると発生しない
- **発生局面**: case-close の pre-merge 機械工程（Root Case #4461 の 1 回目・2 回目）
- **検知方法**: gate ラッパーの exit 1 と、gate ログの stderr に示された timeout。単独 loop 実行は branch と base ともに 20 / 20 合格
- **根本原因**: 未特定。切り分けの結果、targeted docs guard の直後のみが trigger だった（他の前段 gate、tsc、case-open 試験、integrity suite、機械工程の文脈、nested wrapper では後続試験はすべて合格）。guard 実行後は `git --version` の起動が正常で、システム負荷は 5〜29%、CPU を占めるプロセスなし、ウイルス対策は ESET Security
- **自律対応内容**: gate の実行順を「試験 gate 先、型検査、release 試験、軽量 checker、cli.ts 全量、integrity suite、targeted docs guard 最後」に変更して全面合格とした（3 回目と、クローズ直前の再発行実行）。検証内容・引数・終了コードの扱いは変えていない
- **ユーザー確認有無**: なし（オーケストレーターの自律解決として報告）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 重い checker の直後にファイル生成や git 操作を伴う bun 試験を実行すると、既定 5 秒 timeout に達する場合がある。gate の実行順に依存しない構成（試験ごとの明示 timeout）が望ましい。当面は targeted docs guard を最後に実行する
- **再発条件**: targeted docs guard の直後に git 操作やファイル生成を伴う試験 gate を実行した場合
- **予防策候補**: 実 git 操作を伴う試験に明示 timeout を設定する。close_mechanical_steps の gate 実行順を仕様として固定する、または各 gate に timeout の既定を持たせる
- **想定反映先**: case-close の gate 実行仕様（qg4-and-closing-steps.md の STEP-3-1 表）、agentdev-workflow-case-ready の git 試験
- **関連**: intake `.agentdev/backlog/intake/inbox/2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts.md`、`2026-12-15-case-close-4461-case-ready-git-tests-flaky-5s-timeouts.md`、Root Case #4461
- **タグ**: `#case-close` `#bun-test` `#timeout` `#gate実行順`
