<#
.SYNOPSIS
    third-party Skill drift 検知（Invoke-ThirdPartyDriftCheck と宣言 name 列挙
    Get-ThirdPartyDeclaredNames）の実スクリプト挙動テスト（TS-004-e）。

.DESCRIPTION
    consumer 共有モジュール（scripts/consumer/install-sync-common.ps1）を
    子 pwsh プロセスで dot-source し、宣言パーサー原本・CLI・Custom Tool 面と
    同一の宣言フィクスチャに対する導入検査面の判断を検証する:
    空配列は正常 0 件（配置欠落なしで正常終了）、宣言済みで配置欠落は
    ERROR 停止（終了コード 7）とホスト別の取得手段案内、配置済みは [OK]、
    重複名と未対応行は fail-closed で停止、Senpi 向け skillsRoot
    （.senpi\skills）の存在確認、検知が取得を行わない（配置を生成しない）
    こと。install.ps1 / self-sync.ps1 の両入口が選択対象ホストごとの呼出しを
    持つことを構造検査で固定する。

    実行方法:
        pwsh -NoProfile -File scripts/self/release/third-party-drift-check.Tests.ps1
    終了コード: 0 = 全合格、1 = 不合格あり（不合格アサーションを標準出力へ報告する）。

    前提: pwsh 7。メインリポジトリ・実ユーザー環境には一切書き込まない
    （一時ディレクトリのみ）。provisioning と network access は行わない
    （REQ-009-046、REQ-009-050 の drift 検知面での維持確認を含む）。
#>

# ADF-COVERS(verification): REQ-097-002

#Requires -Version 7.0

$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
$ModulePath = Join-Path $RepoRoot 'scripts\consumer\install-sync-common.ps1'
$InstallScript = Join-Path $RepoRoot 'scripts\install.ps1'
$SelfSyncScript = Join-Path $RepoRoot 'scripts\self-sync.ps1'

$script:FailureCount = 0

function Assert-True {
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

function New-TempRepo {
    param([string]$Prefix)
    $root = Join-Path ([System.IO.Path]::GetTempPath()) "$Prefix-$(Get-Random)"
    New-Item -ItemType Directory -Path $root | Out-Null
    return $root
}

function Remove-TempRepo {
    param([string]$Root)
    Remove-Item -LiteralPath $Root -Recurse -Force -ErrorAction SilentlyContinue
}

function Invoke-DriftCheckDriver {
    <#
    .SYNOPSIS
        子 pwsh プロセスで共有モジュールを読み込み drift 検知を実行する
        （exit 7 など検知側の終了コードを観測可能にするため）。
    #>
    param([string]$DriverPath, [string]$RootDir, [string]$SkillsRootDir, [string]$Hint)
    $output = & $PwshExe -NoProfile -NonInteractive -File $DriverPath `
        -ModulePath $ModulePath -RootDir $RootDir -SkillsRootDir $SkillsRootDir -Hint $Hint 2>&1 | Out-String
    return [PSCustomObject]@{ ExitCode = $LASTEXITCODE; Output = $output }
}

function New-Declaration {
    param([string]$RootDir, [string]$Content)
    $declDir = Join-Path $RootDir 'src\third-party'
    New-Item -ItemType Directory -Path $declDir -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $declDir 'skills.yaml') -Value $Content
}

function New-PlacedSkill {
    param([string]$RootDir, [string]$SkillsRootRel, [string]$Name)
    $skillDir = Join-Path (Join-Path $RootDir $SkillsRootRel) $Name
    New-Item -ItemType Directory -Path $skillDir -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $skillDir 'SKILL.md') -Value '# placed'
    Set-Content -LiteralPath (Join-Path $skillDir '.agentdev-third-party.json') -Value ('{"tool":"agentdev_third_party","name":"' + $Name + '"}')
}

$emptyFlowDecl = 'schema_version: "1.0"' + [Environment]::NewLine + 'skills: []' + [Environment]::NewLine
$oneEntryDecl = 'skills:' + [Environment]::NewLine +
    '  - name: example-declared' + [Environment]::NewLine +
    '    source: https://github.com/owner/repo/tree/main/skills/example-declared' + [Environment]::NewLine
$emptyValueDecl = 'skills:' + [Environment]::NewLine
$duplicateDecl = 'skills:' + [Environment]::NewLine +
    '  - name: example-declared' + [Environment]::NewLine +
    '    source: https://github.com/owner/repo/tree/main/a' + [Environment]::NewLine +
    '  - name: example-declared' + [Environment]::NewLine +
    '    source: https://github.com/owner/repo/tree/main/b' + [Environment]::NewLine
$brokenDecl = 'unsupported-top-level: true' + [Environment]::NewLine

$tempBase = New-TempRepo 'tp-drift-tests'
$driverPath = Join-Path $tempBase 'drift-driver.ps1'
$driverContent = @'
param(
    [string]$ModulePath,
    [string]$RootDir,
    [string]$SkillsRootDir,
    [string]$Hint
)
. $ModulePath
Invoke-ThirdPartyDriftCheck -RootDir $RootDir -SkillsRootDir $SkillsRootDir -CliCommandHint $Hint
exit 0
'@
[System.IO.File]::WriteAllText($driverPath, $driverContent, [System.Text.Encoding]::UTF8)

try {
    Write-Host '=== third-party drift check (TS-004-e) ==='

    # --- 空配列は正常 0 件（3 面比較の導入検査面） ---
    $repo = New-TempRepo 'tp-drift-empty'
    try {
        New-Declaration -RootDir $repo -Content $emptyFlowDecl
        $result = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir (Join-Path $repo '.opencode\skills') -Hint 'bun cli.ts'
        Assert-True '空配列（flow 形式）は配置欠落エラーなく正常終了する' ($result.ExitCode -eq 0) $result.Output
    } finally {
        Remove-TempRepo $repo
    }

    # --- 宣言済みで配置欠落は ERROR 停止（終了コード 7）と案内 ---
    $repo = New-TempRepo 'tp-drift-missing'
    try {
        New-Declaration -RootDir $repo -Content $oneEntryDecl
        $result = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir (Join-Path $repo '.opencode\skills') -Hint 'bun .opencode/tools/agentdev-third-party/cli.ts'
        Assert-True '宣言済みで配置欠落は終了コード 7 で停止する' ($result.ExitCode -eq 7) $result.Output
        Assert-True '欠落の報告に Skill 名を含む' ($result.Output -like '*declared but not placed*example-declared*') $result.Output
        Assert-True '案内にホスト別の取得手段（CLI）を含む' ($result.Output -like '*agentdev-third-party/cli.ts*') $result.Output
        Assert-True '検知は取得を行わない（配置が生成されない）' (-not (Test-Path -LiteralPath (Join-Path $repo '.opencode\skills\example-declared'))) ''

        # 配置後は正常終了
        New-PlacedSkill -RootDir $repo -SkillsRootRel '.opencode\skills' -Name 'example-declared'
        $placed = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir (Join-Path $repo '.opencode\skills') -Hint 'bun cli.ts'
        Assert-True '配置済み（SKILL.md + provenance）は正常終了する' ($placed.ExitCode -eq 0) $placed.Output
        Assert-True '配置済みは [OK] で報告する' ($placed.Output -like '*[OK]*example-declared*') $placed.Output
    } finally {
        Remove-TempRepo $repo
    }

    # --- Senpi 向け skillsRoot の存在確認 ---
    $repo = New-TempRepo 'tp-drift-senpi'
    try {
        New-Declaration -RootDir $repo -Content $oneEntryDecl
        $senpiRoot = Join-Path $repo '.senpi\skills'
        $missing = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir $senpiRoot -Hint 'Custom Tool agentdev_third_party'
        Assert-True 'Senpi skillsRoot の配置欠落は終了コード 7 で停止する' ($missing.ExitCode -eq 7) $missing.Output
        Assert-True 'Senpi の案内に Custom Tool の取得手段を含む' ($missing.Output -like '*agentdev_third_party*') $missing.Output
        New-PlacedSkill -RootDir $repo -SkillsRootRel '.senpi\skills' -Name 'example-declared'
        $placed = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir $senpiRoot -Hint 'Custom Tool agentdev_third_party'
        Assert-True 'Senpi skillsRoot の配置済みは正常終了する' ($placed.ExitCode -eq 0) $placed.Output
    } finally {
        Remove-TempRepo $repo
    }

    # --- 重複名・skills の値なし・未対応行は fail-closed で停止する ---
    foreach ($case in @(@{ Label = '重複名'; Text = $duplicateDecl; Marker = 'duplicate skill name in declaration' },
                         @{ Label = 'skills の値なし'; Text = $emptyValueDecl; Marker = 'skills must be an array' },
                         @{ Label = '未対応行'; Text = $brokenDecl; Marker = 'unsupported declaration line' })) {
        $repo = New-TempRepo 'tp-drift-invalid'
        try {
            New-Declaration -RootDir $repo -Content $case.Text
            $result = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
                -SkillsRootDir (Join-Path $repo '.opencode\skills') -Hint 'bun cli.ts'
            Assert-True "$($case.Label) の宣言は fail-closed で停止する" ($result.ExitCode -ne 0) $result.Output
            Assert-True "$($case.Label) の停止理由を報告する" ($result.Output -like "*$($case.Marker)*") $result.Output
        } finally {
            Remove-TempRepo $repo
        }
    }

    # --- 宣言ファイルが解決できない環境は検査対象外（正常扱い） ---
    $repo = New-TempRepo 'tp-drift-nodecl'
    try {
        $result = Invoke-DriftCheckDriver -DriverPath $driverPath -RootDir $repo `
            -SkillsRootDir (Join-Path $repo '.opencode\skills') -Hint 'bun cli.ts'
        Assert-True '宣言不在環境は検査対象外として正常終了する' ($result.ExitCode -eq 0) $result.Output
    } finally {
        Remove-TempRepo $repo
    }

    # --- 両入口が選択対象ホストごとの呼出しを持つ（構造検査） ---
    $installText = [System.IO.File]::ReadAllText($InstallScript)
    $selfSyncText = [System.IO.File]::ReadAllText($SelfSyncScript)
    foreach ($entry in @(@{ Label = 'install.ps1'; Text = $installText }, @{ Label = 'self-sync.ps1'; Text = $selfSyncText })) {
        Assert-True "$($entry.Label) は OpenCode 配置対象の drift 検知呼出しを持つ" ($entry.Text -match "opencode'\) \{[\s\S]*?Invoke-ThirdPartyDriftCheck") ''
        Assert-True "$($entry.Label) は Senpi 配置対象の drift 検知呼出し（Senpi skillsRoot）を持つ" ($entry.Text -match "senpi'\) \{[\s\S]*?Invoke-ThirdPartyDriftCheck[\s\S]*?\.senpi\\skills") ''
    }
} finally {
    Remove-TempRepo $tempBase
}

if ($script:FailureCount -gt 0) {
    Write-Host "=== third-party drift check tests: FAILED ($script:FailureCount) ==="
    exit 1
}
Write-Host '=== third-party drift check tests: ALL PASSED ==='
exit 0
