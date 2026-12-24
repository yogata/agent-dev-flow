---
id: 2026-12-24-case-close-4490-tracked-tree-temp-files-break-parallel-git-status-checks
created_at: 2026-12-24T15:26:45+09:00
source: case-close capture (Root Case #4490〔RU-0353〕の case-close。QG-4 独立検証の並行実行で検出)
status: inbox
---

## 2026-12-24: 追跡対象ツリー内に一時ファイルを作る試験と git status の前提確認は並行実行しない

- **問題事象**: Root Case #4490 の case-close の独立検証で、agentdev-gh の Local 版の試験（`bun run test`、cwd は src/common/tools/agentdev-gh/local）の実行中に、並行して動いていた検証サブエージェントが作業ツリーの clean の前提確認（`git status --porcelain`）で未追跡ファイルを検出し、dirty として停止した。未追跡ファイルは試験が実行中に作る `src/common/tools/agentdev-gh/local/tests/tmp-local-body-*` で、試験の終了後には清掃されていた
- **発生局面**: レビュー（case-close の QG-4 独立検証。複数の検証の並行実行）
- **検知方法**: 並行検証サブエージェントの前提確認の停止報告
- **根本原因**: Local 版の試験は一時ディレクトリを試験ファイルと同じ Git 管理対象のディレクトリへ作る（`runner-local.test.ts` の 42・48・66 行が `fs.mkdtempSync(path.join(import.meta.dir, "tmp-local-…-"))` を使う）。`.gitignore` は GitHub 版の `src/common/tools/agentdev-gh/tests/tmp-runner-cli-*`（32 行）だけを無視し、Local 版の `local/tests/tmp-local-*` に該当する規則がない。そのため試験の実行中だけ未追跡ファイルが `git status` に現れる。検証の分担は書き込み禁止でも、試験は作業ツリーへ一時的に書き込み、前提確認側は他方の一時ファイルを区別できない
- **自律対応内容**: 機械工程（`pre-merge-local-state-check` を持つ close_mechanical_steps）を試験と並行させず、bun test の終了後に単独で実行した。独立検証は採用した全ての検査で終了コード 0 で完了した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（正規成果物は変更していない。修正対象は intake として別の item に分離した）
- **横展開観点**: 作業ツリーが clean であることを前提とする工程（機械工程の pre-merge-local-state-check と contract-state-residue-check、worktree 作成の前提確認、mergeable の確認）は、同じ作業ツリーで動く試験や checker と並行させない。偽の dirty を検出したときは、並行して動いている処理と一時ファイルの命名から由来を特定してから対処する
- **再発条件**: 同一の作業ツリーで、追跡対象内に一時ファイルを作る試験と `git status` の前提確認を並行して実行するとき
- **予防策候補**: 検証の分担を「作業ツリーへ書き込む検証」と「作業ツリーの状態を前提とする検証」に分け、前者の終了後に後者を実行する。恒久対策（`.gitignore` への追加、一時ディレクトリの作成先の変更）は intake で扱う
- **想定反映先**: `agentdev-workflow-case-close` スキル（QG-4 の独立検証の分担と機械工程の実行順）。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4490（Epic）、`src/common/tools/agentdev-gh/local/tests/runner-local.test.ts`、`.gitignore`
- **タグ**: `#case-close` `#並行実行` `#git-status` `#偽陽性`

---
