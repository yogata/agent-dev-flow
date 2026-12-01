<#
.SYNOPSIS
    install.ps1 -Mode check の旧 Local コメント形式・旧 install-state 記録・旧配置
    検知の挙動テスト（migrate 移行の決定論的検証の installer 面）。

.DESCRIPTION
    consumer 型一時リポジトリ上で scripts/install.ps1 -Mode check を子 pwsh で実行し、
    次を検証する:
    - (1) 採番なしの旧形式エントリがあるローカルIssueは [DIVERGENCE] Legacy local
          comment format detected と /agentdev/migrate 案内で報告される
    - (2) role: case の無区切り作業ログも同様に報告される
    - (3) 現行形式だけの状態は [OK] No legacy local comment format detected で
          合格判定される（完全 provisions 環境で check 全体が exit 0）
    - (4) 旧配置（.agentdev/blocked/）の検知が従来どおり報告される
    - (5) install-state.json の旧 agentHosts フィールドは [DIVERGENCE] Legacy
          install-state field detected で報告される

    実行方法:
        pwsh -NoProfile -File scripts/self/release/install-check-legacy-migration-detection.Tests.ps1
    終了コード: 0 = 全合格、1 = 不合格あり（不合格アサーションを標準出力へ報告する）。

    前提: Windows（junction 使用）、pwsh 7、git コマンドが利用可能なこと。
    メインリポジトリの管理対象ファイルは変更しない（変異は一時リポジトリの
    実ディレクトリコピー側へ適用する。一時ディレクトリのみ使用）。
#>

# ADF-COVERS(verification): REQ-126-003

#Requires -Version 7.0

$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$InstallScript = Join-Path $RepoRoot 'scripts\install.ps1'

$script:FailureCount = 0

function Assert-True {
    <#
    .SYNOPSIS
        1アサーションの判定。不合格は集計に記録し、検証を続行する。
    #>
    param([string]$Label, [object]$Condition, [string]$Detail = '')
    if ($Condition) {
        Write-Host "  [PASS] $Label"
    } else {
        Write-Host "  [FAIL] $Label"
        if ($Detail) {
            Write-Host "         detail: $Detail"
        }
        $script:FailureCount++
    }
}

$PwshExe = (Get-Command pwsh -ErrorAction Stop).Source

function Invoke-Check {
    <#
    .SYNOPSIS
        consumer 型一時リポジトリ上で install.ps1 -Mode check を子 pwsh プロセスで
        実行し、終了コードと出力を返す。
    #>
    param([string]$Cwd)
    $prev = $PWD.Path
    Push-Location -LiteralPath $Cwd
    try {
        $output = & $PwshExe -NoProfile -NonInteractive -File $InstallScript -Mode 'check' 2>&1 | Out-String
        $code = $LASTEXITCODE
    } finally {
        Pop-Location
    }
    [PSCustomObject]@{ ExitCode = $code; Output = $output }
}

function New-TempRepo {
    param([string]$Prefix)
    $root = Join-Path $RepoRoot ".agentdev\tmp\$Prefix-$([guid]::NewGuid().ToString('N'))"
    New-Item -ItemType Directory -Path $root | Out-Null
    return $root
}

function Remove-TempRepo {
    param([string]$Root)
    if ($Root -and (Test-Path -LiteralPath $Root)) {
        Remove-Item -LiteralPath $Root -Recurse -Force -ErrorAction SilentlyContinue
    }
}

function New-TestJunction {
    param([string]$LinkPath, [string]$TargetPath)
    $parent = Split-Path $LinkPath -Parent
    if (-not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    cmd /c "mklink /J `"$LinkPath`" `"$TargetPath`"" | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw "mklink failed: $LinkPath -> $TargetPath"
    }
}

function New-DetectionConsumerRepo {
    <#
    .SYNOPSIS
        検知挙動テスト用の consumer 型一時リポジトリを構築する。
        チェックアウト（.agentdev-plugin 原本への junction）と scripts コピーと
        git init を用意する（検知は版記録・投影の有無に依存せず動作する）。
    #>
    param([string]$Prefix = 'adf-legacy-detect')
    $root = New-TempRepo $Prefix
    New-TestJunction -LinkPath (Join-Path $root '.agentdev-plugin\src') -TargetPath (Join-Path $RepoRoot 'src')
    New-Item -ItemType Directory -Path (Join-Path $root 'scripts\consumer') -Force | Out-Null
    Copy-Item -LiteralPath $InstallScript -Destination (Join-Path $root 'scripts\install.ps1')
    Copy-Item -LiteralPath (Join-Path $RepoRoot 'scripts\consumer\common.ps1') -Destination (Join-Path $root 'scripts\consumer\common.ps1')
    Copy-Item -LiteralPath (Join-Path $RepoRoot 'scripts\consumer\install-sync-common.ps1') -Destination (Join-Path $root 'scripts\consumer\install-sync-common.ps1')
    Copy-Item -LiteralPath (Join-Path $RepoRoot 'scripts\consumer\distribution-exclusion.ps1') -Destination (Join-Path $root 'scripts\consumer\distribution-exclusion.ps1')
    git init -q $root
    if ($LASTEXITCODE -ne 0) { throw "git init failed: $root" }
    git init -q (Join-Path $root '.agentdev-plugin')
    if ($LASTEXITCODE -ne 0) { throw "git init failed for .agentdev-plugin: $root" }
    return $root
}

function Write-IssueFile {
    <#
    .SYNOPSIS
        一時リポジトリの .agentdev/issues/issue-0001.md へ fixture を書く。
    #>
    param([string]$Root, [string]$Content)
    $dir = Join-Path $Root '.agentdev\issues'
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
    [System.IO.File]::WriteAllText((Join-Path $dir 'issue-0001.md'), $Content)
}

$LegacyEntryFixture = @'
---
id: issue-0001
title: "旧形式"
role: tracking
status: in-discussion
created_at: "2026-08-25T00:00:00Z"
updated_at: "2026-08-25T00:00:00Z"
closed_at: ""
labels: [problem]
---

## 背景

本文。

## 検討経過

### 2026-08-25T01:00:00Z

1件目（旧形式）。

### 2026-08-25T02:00:00Z

2件目（旧形式）。
'@

$CasePreludeFixture = @'
---
id: issue-0001
title: "無区切り作業ログ"
role: case
status: running
created_at: "2026-08-25T00:00:00Z"
updated_at: "2026-08-26T00:00:00Z"
closed_at: ""
labels: [feature]
---

## 背景

本文。

## 作業ログ

過去の作業記録A
過去の作業記録B

## Design確定候補

該当なし

## Findings / Capture候補

### intake

該当なし

### learning

該当なし
'@

$CurrentFormatFixture = @'
---
id: issue-0001
title: "現行形式"
role: tracking
status: in-discussion
created_at: "2026-09-01T09:00:00Z"
updated_at: "2026-09-02T10:00:00Z"
closed_at: ""
labels: [problem]
comment_seq: 1
---

## 背景

本文。

## 検討経過

### c01 2026-09-01T10:00:00Z

1件目（現行形式）。
'@

# ============================================================
# (1) 採番なしの旧形式エントリの検知
# ============================================================
Write-Host ''
Write-Host '=== (1) 旧形式エントリ（### {ISO 8601} 採番なし）の検知 ==='
$root1 = New-DetectionConsumerRepo
try {
    Write-IssueFile -Root $root1 -Content $LegacyEntryFixture
    $r1 = Invoke-Check -Cwd $root1
    Assert-True '(1a) 検知文言 [DIVERGENCE] Legacy local comment format detected を報告する' `
        ($r1.Output -match 'Legacy local comment format detected')
    Assert-True '(1b) migrate 案内（/agentdev/migrate）を含む' `
        ($r1.Output -match '/agentdev/migrate')
    Assert-True '(1c) 非ゼロ終了で検知を反映する' ($r1.ExitCode -ne 0)
} finally {
    Remove-TempRepo $root1
}

# ============================================================
# (2) role: case の無区切り作業ログの検知
# ============================================================
Write-Host ''
Write-Host '=== (2) role: case の無区切り作業ログの検知 ==='
$root2 = New-DetectionConsumerRepo
try {
    Write-IssueFile -Root $root2 -Content $CasePreludeFixture
    $r2 = Invoke-Check -Cwd $root2
    Assert-True '(2a) 検知文言 [DIVERGENCE] Legacy local comment format detected を報告する' `
        ($r2.Output -match 'Legacy local comment format detected')
    Assert-True '(2b) migrate 案内を含む' ($r2.Output -match '/agentdev/migrate')
} finally {
    Remove-TempRepo $root2
}

# ============================================================
# (3) 旧配置（.agentdev/blocked/）の検知が従来どおりであること
#     （既存の版状態検査は ADF 管理投影が存在する環境で実行されるため、
#      apply 済み環境で検証する）
# ============================================================
Write-Host ''
Write-Host '=== (3) 旧配置（.agentdev/blocked/）の検知の維持（apply 済み環境） ==='
$root3 = New-DetectionConsumerRepo
try {
    $prev = $PWD.Path
    Push-Location -LiteralPath $root3
    try {
        $applyOutput = & $PwshExe -NoProfile -NonInteractive -File (Join-Path $root3 'scripts\install.ps1') -Mode 'apply' 2>&1 | Out-String
        $applyCode = $LASTEXITCODE
    } finally {
        Pop-Location
    }
    Assert-True '(3-pre) apply が成功する（exit 0）' ($applyCode -eq 0)
    New-Item -ItemType Directory -Path (Join-Path $root3 '.agentdev\blocked') -Force | Out-Null
    $r3 = Invoke-Check -Cwd $root3
    Assert-True '(3a) 従来どおり [DIVERGENCE] Legacy structure traces detected を報告する' `
        ($r3.Output -match 'Legacy structure traces detected')
    Assert-True '(3b) migrate 案内を含む' ($r3.Output -match '/agentdev/migrate')
    Assert-True '(3c) 非ゼロ終了で未移行を合格扱いしない' ($r3.ExitCode -ne 0)
} finally {
    Remove-TempRepo $root3
}

# ============================================================
# (4) install-state.json の旧 agentHosts 記録の前置検知
# ============================================================
Write-Host ''
Write-Host '=== (4) 旧 agentHosts 記録の前置検知（選択集合解決の前で停止） ==='
$root4 = New-DetectionConsumerRepo
try {
    New-Item -ItemType Directory -Path (Join-Path $root4 '.agentdev') -Force | Out-Null
    [System.IO.File]::WriteAllText((Join-Path $root4 '.agentdev\install-state.json'), "{`n  `"agentHosts`": [`"codex`"]`n}`n")
    $r4 = Invoke-Check -Cwd $root4
    Assert-True '(4a) [ERROR] Legacy install-state field detected: agentHosts を報告する' `
        ($r4.Output -match 'Legacy install-state field detected: agentHosts')
    Assert-True '(4b) migrate 案内を含む' ($r4.Output -match '/agentdev/migrate')
    Assert-True '(4c) 非ゼロ終了で未移行を合格扱いしない' ($r4.ExitCode -ne 0)
} finally {
    Remove-TempRepo $root4
}

# ============================================================
# (5) 現行形式だけの状態の合格判定（完全 provisions 環境で check exit 0）
# ============================================================
Write-Host ''
Write-Host '=== (5) 現行形式だけの状態の合格（apply + check exit 0） ==='
$root5 = New-DetectionConsumerRepo
try {
    $prev = $PWD.Path
    Push-Location -LiteralPath $root5
    try {
        $applyOutput = & $PwshExe -NoProfile -NonInteractive -File (Join-Path $root5 'scripts\install.ps1') -Mode 'apply' 2>&1 | Out-String
        $applyCode = $LASTEXITCODE
    } finally {
        Pop-Location
    }
    Assert-True '(5a) apply が成功する（exit 0）' ($applyCode -eq 0)
    Write-IssueFile -Root $root5 -Content $CurrentFormatFixture
    $r5 = Invoke-Check -Cwd $root5
    Assert-True '(5b) [OK] No legacy local comment format detected を報告する' `
        ($r5.Output -match 'No legacy local comment format detected')
    Assert-True '(5d) check 全体が合格（exit 0。旧 agentHosts 記録の前置検知も誤作動しない）' ($r5.ExitCode -eq 0)
    if ($r5.ExitCode -ne 0) {
        Write-Host '         check output tail:'
        $r5.Output.Split("`n") | Select-Object -Last 20 | ForEach-Object { Write-Host "           $_" }
    }
} finally {
    Remove-TempRepo $root5
}

Write-Host ''
if ($script:FailureCount -gt 0) {
    Write-Host "FAILED: $script:FailureCount assertion(s) failed."
    exit 1
}
Write-Host 'OK: all assertions passed.'
exit 0
