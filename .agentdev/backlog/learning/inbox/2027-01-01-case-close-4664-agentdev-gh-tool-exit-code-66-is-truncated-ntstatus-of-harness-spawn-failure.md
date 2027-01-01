---
id: 2027-01-01-case-close-4664-agentdev-gh-tool-exit-code-66-is-truncated-ntstatus-of-harness-spawn-failure
created_at: 2027-01-01T18:28:00+09:00
source: case-close capture (Root Case #4664〔REQ-135〕の case-close。STEP-5 の GitHub 操作で OpenCode の tool `agentdev_gh` が全操作で config-uninterpretable に失敗し、利用者の harness 再起動後も再現したため、終了コード 66 の意味を probe で確認して登録)
status: inbox
---

## 2027-01-01: agentdev_gh tool の failure detail の `gh repo view exitCode=66` は NTSTATUS 0xC0000142 の下位 8 bit である。harness プロセス内で gh.exe が起動できない状態では harness 再起動は回復を保証せず、承認を得て adapter CLI を子シェルから実行する

- **問題事象**: OpenCode の tool `agentdev_gh` が Root Case #4664 の case-close で全操作（読み取りを含む）に `config-uninterpretable`（`retryable: false`、detail 末尾 `gh repo view exitCode=66`）で失敗した。利用者が 16:54 に harness（OpenCode server）を再起動し、監督が 16:55 に再試行したが同じ失敗が再現し、README の回復手順（harness 再起動）では回復しなかった。終了コード 66 は gh の終了コードではなく、Windows の NTSTATUS 0xC0000142（STATUS_DLL_INIT_FAILED、10 進 3221225794）を Bun の spawnSync が下位 8 bit へ切詰めた値であり、harness プロセス内から spawn した gh.exe が DLL 初期化失敗で起動できなかったことを示す。detail の `exitCode=66` と分類名 `config-uninterpretable` は設定問題を示唆し、NTSTATUS の切詰めとプロセス起動環境の問題を隠す。
- **発生局面**: case-close STEP-5（Issue 本文更新、完了記録コメント、issue_close）と STEP-4 の Issue 読み取り。tool の呼び出しすべて。
- **検知方法**: tool の失敗出力（title `agentdev_gh ... failed (config-uninterpretable)`）。`src/opencode/plugins/agentdev-gh-tool/plugin.ts` の resolveRepoFor（detail へ `gh repo view exitCode=${String(diagnostics.ghExitCode)}` を転記）と `src/common/tools/agentdev-gh/repo-resolution.ts` の resolveRepoFromGh（`spawnSync("gh", ["repo", "view", ...])` の `r.status` を ghExitCode へ渡す）を読み、probe で切詰めを確認した。
- **根本原因**: harness プロセス内から spawn した gh.exe が NTSTATUS 0xC0000142 で起動失敗する。harness プロセス環境の何が DLL 初期化を妨げるかは未解明（未検証）。終了コードの切詰めは probe（2027-01-01 18:27:30 JST、子シェルから bun を実行）で確認した: 3221225794 で終了する node 子プロセスを `Bun.spawnSync` で待つと `exitCode=66`、`cmd /c exit -1073741502` も `exitCode=66`、bun 実行時の `node:child_process` の `spawnSync` も `status=66`。同一の子シェルから `gh repo view --json nameWithOwner` は `exitCode=0`（`{"nameWithOwner":"yogata/agent-dev-flow"}`）。
- **自律対応内容**: tool の再試行をやめ、監督の指示で adapter CLI（リポジトリルートを cwd に `bun src/codex/github/agentdev-gh-adapter.ts --input <request.json>`）を子シェルから実行した。読み取り 6 回と書き込み 3 回（issue_update、comment_create、issue_close）の 9 回すべて exit 0、読み戻し sha256 一致を確認した。書き込みは承認された 3 件のみとし、`gh` CLI による直接の書き込みは行わなかった。adapter の stdout から `updatedAt` を取り出すときは `ConvertFrom-Json` の DateTime 変換（`docs/knowledge/windows-powershell-bulk-io-corruption.md` の既知の事象）を避け、生テキストを正規表現で抽出した。
- **ユーザー確認有無**: あり（利用者が adapter CLI 経路と副作用 3 件を承認し、監督がその経路で再開を指示した）。
- **REQ・Decision・Design影響**: なし（tool の診断情報と README の回復手順の改善候補。操作契約と fail-closed の動作は現行どおり）。
- **横展開観点**: ADF 配布の tool が harness プロセス内で外部プロセスを spawn する構成では、Windows で NTSTATUS が下位 8 bit へ切詰められて報告され、`config-uninterpretable` への分類と併せて原因特定を妨げる。harness 再起動は回復を保証しない。adapter CLI を子シェルから実行する経路は `host-adapter-guidance.md` が示す正規の代替経路で、今回 9 操作すべてで成立した。
- **再発条件**: OpenCode server プロセス内で gh.exe の初期化が失敗する環境で `agentdev_gh` tool を使う場合。`AGENTDEV_GH_REPO` を設定すると起動時の `gh repo view` は省略できるが、各操作の gh spawn が同じく失敗するかは未検証。
- **予防策候補**: (1) plugin の detail で、終了コードが NTSTATUS の切詰めと解釈できる値（0〜255 の範囲で NTSTATUS の下位 8 bit と一致する場合）は原値を `0xC0000142` 形式へ復元して併記し、「harness プロセス内で gh.exe を起動できない」旨を分類名か detail で設定問題と区別する。(2) README の回復手順に「harness 再起動で回復しない場合は adapter CLI を子シェルから実行する」経路を記載する。(3) 起動時の `gh repo view` を tool の初回使用時まで遅延し、起動失敗で tool 全体を不能にしない。
- **想定反映先**: `src/common/tools/agentdev-gh/repo-resolution.ts`（ghExitCode の診断）、`src/opencode/plugins/agentdev-gh-tool/plugin.ts`（detail の組立と分類）、`src/opencode/plugins/agentdev-gh-tool/README.md`（回復手順）、`src/common/skills/agentdev-issue-management/references/host-adapter-guidance.md`。
- **関連**: Root Case #4664、実装 PR #4666、intake `2027-01-01-case-close-4664-ts010-junction-verification-vs-subagent-protocol-worktree-junction-prohibition`
- **タグ**: `#agentdev_gh` `#gh-adapter` `#spawnSync` `#windows` `#起動環境障害`
