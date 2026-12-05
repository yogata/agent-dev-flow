# STEP 詳細: Git 永続化・完了報告（backlog-review）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md「backlog-review 工程」節の制御平面（STEP 一覧）STEP-8 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は STEP-8 の実行詳細を提供する。

## 目次

- STEP-8: Git 永続化・完了報告

## STEP-8: Git 永続化・完了報告

### Purpose

`.agentdev/` 配下の変更を commit / push し、完了報告を出力して workflow を終了する。

### Input Resolution

- STEP-7 の結果（durable state: req-units/、docs/knowledge/、promoted/ 実ファイル）
- ドメイン状態永続化プロシージャは `agentdev-git-worktree` に従う

### Preconditions

- RU 生成・知識文書保存・削除が完了していること

### Procedure

1. `git diff --name-only` で `.agentdev/` 配下と `docs/knowledge/` 配下の変更を確認する
2. 変更なし時は commit/push せず完了報告で「変更なし」と報告する
3. 変更あり時、並列実行安全ステージングプロシージャ（`agentdev-git-worktree`）に従い明示パスでステージする。
生成した RU は `.agentdev/backlog/req-units/` 配下、保存・更新・置換・削除した知識文書は `docs/knowledge/` 配下、削除した採用済み成果物は `.agentdev/{intake,learning,inspect}/promoted/` 配下の各パスを `git add <path>`/ `git rm <path>` で明示的にステージする。
`.agentdev/` 全体の一括 `git add` は禁止
4. commit message は `chore(agentdev): generate requirement units via backlog-review` とする
5. `git commit -- <paths>`（--only pathspec 形式）を実行し、`git push` を行う。失敗時は構造化エラーメッセージを表示して停止する
6. 完了報告をテンプレート別に出力する。
全て成功時は `.opencode/commands/agentdev/templates/backlog-review/standard.md`、partial success（矛盾あり）時は `partial.md`、採用済み成果物なし時は `zero-promoted.md` に従う。
RU 生成結果、知識文書保存結果、backlog 自体の処置結果（知識の削除、保留）、git 永続化結果を含め、次のコマンド（`/agentdev/req-define`）を提示する。
docs/knowledge/ に知識文書を保存した場合は保存結果（操作種別と対象ファイル）を完了報告に含める。
昇華先が project-local 資産である処置は、書き込み先の実行前提（git 管理境界）を明示した指示を完了報告に含める

### Result

- commit/push 済み（変更あり時）
- 完了報告（テンプレート別）

### Evidence

- commit hash、push 成否、完了報告の出力

### Completion Verification

- RU 生成結果と git 永続化結果が完了報告に含まれていること
- docs/knowledge/ 知識文書の保存結果、知識の削除・保留の処置結果が完了報告に含まれていること
- partial success 時に該当テンプレートを使用していること

### Resume-Idempotency

- commit 済みの変更は再コミットしない。`git diff --name-only` の結果から未永続化の変更を特定し、残処理のみ実行する
- 報告は出力のみのため再実行に副作用がない
