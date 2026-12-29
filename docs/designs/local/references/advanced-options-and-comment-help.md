---
title: "-LocalMode・上級者向けオプション・#Requires と comment-based help の両立"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/local/install-script-usability.md から参照される詳細仕様（遅延読み込み）。 -->

# -LocalMode・上級者向けオプション・#Requires と comment-based help の両立

## -LocalMode の判断基準

GitHub Issue/PR を使わずローカルIssue（.agentdev/issues/）で運用する環境
（ローカル版 OpenCode）では -LocalMode を指定する。

## 上級者向けオプション

-PluginDir はチェックアウト配置先を変更する上級者向けオプションであり、通常は指定不要。
-RepoUrl と -Branch は provisioning を行わない本モデルで廃止しており、指定した場合は
パラメータエラーで拒否される。

### scripts/install.ps1

- -PluginDir: チェックアウト配置先ディレクトリ名（既定: .agentdev-plugin）
- -LocalMode: ローカル版 link 構成（「-LocalMode の判断基準」参照）

### scripts/self-sync.ps1

上級者向けオプションは現在なし（本スクリプトは本体専用のため）。

## #Requires と comment-based help の両立

`scripts/install.ps1` と `scripts/self-sync.ps1` の
`#Requires` ディレクティブ配置と comment-based help 解析位置の両立仕様を明示する。
REQ-009-044 で要求される「#Requires ディレクティブと comment-based help 解析を両立すること」を実現する。
旧状態確認専用スクリプトは scripts/install.ps1 -Mode check へ統合済みであるため、両立仕様の対象は2本の公開入口である。

### 課題

公開入口2本の `#Requires` ディレクティブが comment-based help 解析を阻害する問題がある。
PowerShell の comment-based help はスクリプトファイル先頭に配置する必要があり、先頭行に
`#Requires` ディレクティブを置くとヘルプ解析位置が「ファイル先頭」の条件を満たさず、
`Get-Help` が comment-based help を検出しない（Synopsis がパラメータ署名のフォールバック表示になり、
Description、Parameters、Examples が全て空になる）。

### 両立仕様

スクリプトファイルの先頭要素の配置順序を以下の通り定める。

1. comment-based help ブロック（`<# .SYNOPSIS ... #>`）をファイル先頭に配置する
2. comment-based help ブロックの直後に `#Requires` ディレクティブを配置する
3. `#Requires` の直後に `param(...)` ブロックを配置する

```
<#
.SYNOPSIS
    ...
.DESCRIPTION
    ...
#>

#Requires -Version 7.0

param(
    ...
)
```

### 根拠

PowerShell の comment-based help 仕様は、スクリプトヘルプが「スクリプトファイルの先頭」に
配置され、前方に許容されるのはコメントと空行のみと定めている。`#Requires` は directive であり
コメントではないため、comment-based help より前に置くとヘルプ解析位置の条件を満たさなくなる。
一方 `#Requires` は行頭にあればスクリプト内の任意の位置に配置可能であり、comment-based help の
後に置いてもランタイムのバージョン要求、モジュール要求等の効力は変わらない。両立のための最小の
配置変更は「comment-based help を先頭に移動し、`#Requires` をその直後に置く」である。

### 検証方法

各スクリプトで `Get-Help <script-path> -Detailed` を実行し、以下を確認する。

- Synopsis に `.SYNOPSIS` の内容が表示される（パラメータ署名のフォールバック表示ではない）
- Description、Parameters、Examples の各セクションが空でない

あわせて `#Requires` の実行時効力が維持されていることを確認する。具体的には `#Requires -Version`
のバージョン番号を現行 PowerShell より高い値に一時置換したコピーを実行し、PowerShell の
「requires PowerShell version ...」エラーが発生することを確認する（本番ファイルは `7.0` を維持）。
