---
title: "cwd 安全化"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/local/install-script-usability.md から参照される詳細仕様（遅延読み込み）。 -->

<!-- ADF-COVERS(implementation): REQ-050-006（誤実行防止の環境判定方式の判定材料と手順。runtime-package-boundary.md から移管） -->

# cwd 安全化

## cwd 安全化

### 停止条件

`scripts/install.ps1` は、実行ディレクトリが
以下のいずれかの場合、即座に停止する。

1. .git が存在しない（Git リポジトリでない）
2. .agentdev-plugin/ 配下（チェックアウト配置先）
3. src/opencode/ 配下（原本領域）
4. .opencode/ 配下（実行時領域）

`scripts/self-sync.ps1` は $PSScriptRoot の親に src/opencode が存在しない場合、
本体リポジトリ外での誤実行として停止する。

### 停止メッセージ形式

install.ps1 の停止メッセージ形式:

```
現在のフォルダ: <cwd の絶対パス>。<理由>。AgentDevFlow をインストールしたいリポジトリの一番上のフォルダ（.git がある場所）で実行してください。
```

理由の具体文:

| 条件 | 理由文 |
|---|---|
| .git 無し | このフォルダは Git リポジトリではありません |
| .agentdev-plugin/ 内 | このフォルダは agent-dev-flow のチェックアウト配置先です。1つ上のフォルダへ移動してください |
| src/opencode/ 内 | このフォルダは agent-dev-flow の原本領域です |
| .opencode/ 内 | このフォルダは OpenCode の実行時領域です |

sync-self の停止メッセージ:

```
このスクリプトは AgentDevFlow 本体リポジトリ専用です。<cwd> には src\opencode がありません。導入先リポジトリでは scripts/install.ps1 を使ってください。
```

### 誤実行防止（リポジトリ種別判定）の案内メッセージ

cwd 安全化（REQ-009-041）とは別軸の誤実行防止として、両公開入口は実行対象環境のリポジトリ種別を機械判定し、誤った環境では変更前に停止して適切な入口を案内する（REQ-050-006）。判定材料と手順の正規所有は本 Design である（runtime-package-boundary.md から移管）。

| 入口 | 誤実行検出条件 | 判定材料 |
|------|--------------|---------|
| `scripts/install.ps1` | 実行対象が AgentDevFlow 本体リポジトリ | 実行ディレクトリ直下に `src/opencode/` が存在すること（consumer ではチェックアウトは `.agentdev-plugin/` 配下） |
| `scripts/self-sync.ps1` | 実行対象が本体リポジトリでない | `$PSScriptRoot` の親に `src/opencode` が存在しないこと |

REQ-009-041（cwd 安全化）は実行ディレクトリの想定外検知を、本判定はリポジトリ種別の誤り検知を担う別判定である。

scripts/install.ps1 を AgentDevFlow 本体リポジトリで実行した場合の停止メッセージ:

```
このスクリプトは AgentDevFlow を導入するリポジトリ（consumer）専用です。現在のフォルダは AgentDevFlow 本体リポジトリです。本体リポジトリでは scripts/self-sync.ps1 を使ってください。
```

scripts/self-sync.ps1 を consumer リポジトリで実行した場合の停止メッセージは上記 sync-self の停止メッセージ形式に従う。

いずれの停止も管理対象ファイルを変更しない（REQ-050-006）。
