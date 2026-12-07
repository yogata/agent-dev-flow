# AgentDevFlow Release Archive — Install Guide

この README は release archive（`agentdev-release-<sha>.zip`）を受け取った利用者向けの導入手順書である。archive には AgentDevFlow 配布物（command / skill / reference / template / script）が実ファイルとして格納されており、Windows junction や Unix symlink に依存しない。archive はマルチホスト原本モデル（共通原本 `src/common/` とホスト接続領域 `src/opencode/`・`src/senpi/`・`src/codex/`・`src/antigravity/`）の構成で生成される。

## 同梱内容

```
agentdev-release-<sha>/
  src/common/commands/agentdev/**.md
  src/common/skills/agentdev-*/**
  src/common/tools/agentdev-*/**
  src/opencode/plugins/agentdev-*/**
  src/senpi/**
  src/codex/**
  src/antigravity/**
  scripts/install.ps1
  README-INSTALL.md
```

`scripts/install.ps1`（archive 版 installer）は archive 内の `src/` ツリーを導入先リポジトリへ実ファイルとして配置する導入スクリプトである。配置対象は4エージェント（OpenCode、Senpi、Codex、Antigravity）から1つ以上を選ぶ選択集合で決まり、`-Hosts`（OpenCode / Senpi。`none` で両者を外す）と `-AgentHosts`（Codex / Antigravity。`none` で両者を外す）で明示選択する。省略した側は導入先の選択記録（`.agentdev/install-state.json` の `selectedAgents`）または所有権確認済みの配置済みコピーから継承し、選択集合が空になる指定は配置前に拒否される。archive は配布物の自己完結を保証し、展開先リポジトリの `src/` 状態に依存しない。archive 版は junction を作成しない archive 固有の導入契約を持つ（通常 checkout 版 `scripts/install.ps1` とは別の installation projection である）。

## 前提

- Windows PowerShell 5.1 以降、または PowerShell 7 (`pwsh`)
- 展開先リポジトリのルートに書き込み権限
- Codex / Antigravity を選択した導入で GitHub 操作を行う場合は bun（adapter の起動に使用）と gh CLI（実行経路）

## 導入手順

展開元（archive を一時展開したディレクトリ）と導入先（製品リポジトリ）は別パスである。`-Target` は製品リポジトリ側の `.opencode` を指定し、一時展開先を指定しない。

```powershell
# 1. 導入先（製品リポジトリ）のルートを特定
$repoRoot = "<導入先リポジトリのルート>"

# 2. archive を一時ディレクトリへ展開（展開元。この配下は導入先ではない）
$temp = "<任意の一時ディレクトリ>"
Expand-Archive -LiteralPath "agentdev-release-<sha>.zip" -DestinationPath $temp -Force

# 3. 展開先のルート（archive 内の agentdev-release-<sha>/）を特定
$unpackedRoot = Join-Path $temp "agentdev-release-<sha>"

# 4. scripts/install.ps1（archive 版 installer）を実行
#    -Source: 展開元（一時展開ディレクトリ内の src/）
#    -Target: 導入先（製品リポジトリ側の .opencode/）
& (Join-Path $unpackedRoot "scripts\install.ps1") `
    -Source (Join-Path $unpackedRoot "src") `
    -Target (Join-Path $repoRoot ".opencode") `
    -Mode copy `
    -Hosts opencode `
    -AgentHosts none
```

導入完了後、選択した配置対象に応じて、OpenCode は `<repoRoot>/.opencode/`、Senpi は `<repoRoot>/.senpi/skills/` と `<repoRoot>/.agents/agentdev/`、Codex / Antigravity は `<repoRoot>/.agents/skills/` と `<repoRoot>/.agents/agentdev/` 配下に実ファイルが配置される。一時展開先（`$unpackedRoot`）には配置が発生しない。

### GitHub 実行経路（Codex / Antigravity を選択した場合）

Codex と Antigravity では、GitHub 操作（Issue・PR・Comment・Release）はホスト接続領域の adapter が共通の agentdev_gh 操作契約を提供する。実行経路は gh CLI（gh 固定）であり、経路の選択・切替の仕組みは存在しない。

- GitHub 操作の実行は、導入先リポジトリのルートから `bun .agents/agentdev/<ホスト>/github/agentdev-gh-adapter.ts --input request.json` で行う（案内は `agentdev-issue-management` スキル「ホスト別 GitHub 操作（Custom Tool 未登録ホスト）」節）
- gh CLI の既存の認証を使い、別途 PAT を要求しない。認証や対象リポジトリへの権限が不足する場合は GitHub 操作を停止して構造化失敗を返す（別の実行経路への暗黙の切り替えは行わない）

`gh` CLI の認証と対象リポジトリへの権限は操作前に確認される。詳細な停止と再開は `agentdev-issue-management` スキルとマルチホスト運用ガイドを参照する。

### 導入後の確認と起動

配置と読み込みの検証は導入側（installer の配置検査と配置結果の確認）が担い、実際のエージェントでの業務確認は利用者が担当する。各エージェントの起動方法は次のとおり。

- OpenCode: 導入先リポジトリのルートで `opencode` を起動すると、`.opencode/` 配下のコマンド・スキル・ツール・Plugin が読み込まれる
- Senpi: Senpi を導入先リポジトリのルートで起動すると、`.senpi/skills/` 配下のスキルエントリと `.agents/agentdev/` 経由の接続領域が読み込まれる
- Codex / Antigravity: 各エージェントのスキル探索対象に `.agents/skills/` を含めて起動すると、`.agents/skills/` 配下のスキルと `.agents/agentdev/` 経由の接続領域が読み込まれる

## third-party Skill の導入（consumer）

third-party Skill を導入する場合は、ホスト標準のプラグイン管理や `npx skills add` 等の既存ツールを利用する（AgentDevFlow は取得機構を持たない）。

## 終了コード

| コード | 意味 |
|--------|------|
| 0      | 成功（全配置完了、内容一致） |
| 1      | 選択解決または記録の検査に失敗（選択記録が読めない・不正、選択の曖昧、選択集合が空。メッセージに従い対処してから再実行） |
| 4      | 配置先に既存ファイルがあり、内容が異なる（上書きせず停止） |
| 5      | 必須ディレクトリの作成に失敗、または Source が存在しない |

終了コード 4 の場合は、配置先を一旦退避するか削除してから再実行すること。

## 整合性検査

配布物の整合性は、host 側（agent-dev-flow リポジトリ）の `repo-agentdev-integrity` スキルが提供する `check_integrity.ts --profile installed` で検査する。archive 自体には checker を同梱しない（archive 自己完結と検査実行の分離）。正の仕様は `<integrity-contracts>` Design「実行プロファイル分離（source/installed/release）」である。

```powershell
bun run <host>/src/common/skills/repo-agentdev-integrity/scripts/cli.ts `
    --root <repoRoot>
```

`--root` には導入先リポジトリのルートを指定する（checker は `<root>/.opencode/` 配下の配置を検査する）。導入先リポジトリに原本ツリー（`src/common/`・`src/opencode/`）が存在しない環境では、checker は原本必須ディレクトリの欠落を環境由来の NG として報告する（checker 全体の終了コードは非ゼロになる）。配置の整合性は、投影系の finding（`projection_missing` / `projection_extra` / `content_mismatch` / `broken_junction`）が 0 件であることで確認する。

## ローカル検証ゲート（Git Hook）のセットアップ（本体リポジトリ）

本体リポジトリ（agent-dev-flow 自己ホスト）では、バージョン管理された Git Hook による決定論的検証ゲート（pre-push）を利用できる。release archive には `scripts/setup-hooks.ts` を同梱しないため、この手順は本体リポジトリの checkout 環境で実行する（consumer 側では検証ゲートは動作しない）。

セットアップはリポジトリルート（または worktree root）で次のコマンドを実行する。実行対象は `git config core.hooksPath` の設定、フックスクリプト（pre-push）への実行権限付与、`.gitattributes` への `scripts/git-hooks/* text eol=lf` 追記の3処理であり、再実行しても設定済みの処理はスキップされる（冪等）。worktree 環境でも同じコマンドで動作する。

```bash
bun run scripts/setup-hooks.ts
git config --get core.hooksPath   # scripts/git-hooks が返ることを確認
```

`git config --get core.hooksPath` が `scripts/git-hooks` を返すと、以後の `git push` で pre-push（インデックス鮮度チェック、全量整合性チェック、検証エンジンのテストスイート実行）が動作する。検証ゲートが不合格になると push は物理ブロックされ、エラーメッセージに対応方法が表示される。緊急時（ロールバック等）のバイパスは `git push --no-verify` を使用する。pre-commit は構成しないため、ローカルコミットは検証ゲートなしで作成できる。

## 関連

- 仕様: `<integrity-contracts>` Design「実行プロファイル分離（source/installed/release）」
