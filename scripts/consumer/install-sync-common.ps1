<#
.SYNOPSIS
    scripts/install.ps1（consumer 向け公開入口）と scripts/self-sync.ps1
    （self-hosting 向け公開入口）が共有する導入・同期判定の単一定義モジュール。

.DESCRIPTION
    ジャンクション原本判定、管理物（所有権）判定、stale / 管理外投影の判定、
    配置対象ホストの検出と確定、4エージェント（OpenCode/Senpi/Codex/Antigravity）
    選択集合の確定（明示指定 > selectedAgents 記録 > 旧 agentHosts 補助信号 >
    配置からの検出、fail-closed 停止、空選択の配置前拒否）と .agents 共有投影
    （skills 入口と agentdev 接続投影）の管理判定、原本解決、plugin loader shim の
    固定内容、実行環境診断、third-party Skill 宣言の解決と drift 検知という共有判定を、
    両公開入口の同名重複関数の解消とともに1箇所で所有する（実行時パッケージ境界
    Design「導入方式ポリシー」節の共有定義化契約）。同じ規則に対して両入口が
    同じ結果を返すことを1箇所で管理する。

    公開入口2本から dot-source され、単体実行を前提としない内部処理であるため
    scripts/ 直下には配置しない（REQ-050-009）。consumer へ scripts/ を
    同一チェックアウトからコピーする場合は本ファイルも含めること
    （scripts/install.ps1 の実行依存集合、REQ-050-011）。

    スコープ契約: 本モジュールの関数は dot-source 元スクリプトのスコープ変数
    （$ProjectionDir、$SenpiProjectionDir、$ProjectionParentRels、
    $CommonSourceDir、$OpencodeHostSourceDir、$SenpiHostSourceDir、
    $CodexHostSourceDir、$AntigravityHostSourceDir、$LocalMode 等）を
    動的スコープで参照する。呼び出し元スクリプトは本モジュール
    の読込前にこれらの変数を定義すること。入口固有の構成差（LocalMode
    リダイレクト、新規環境の既定配置対象）は関数パラメータで引き渡す。
    Codex/Antigravity 系の判定（agents 管理列挙エントリの変換・.agents 共有投影の
    配置検出・選択確定・stale / 管理外判定）は consumer 入口と self-hosting 入口の
    双方が使用する（$AgentProjectionDir が未定義の場合のみ空を返す）。

    配布除外の原本（repo-local Plugin の consumer 配布除外）は本モジュールでは
    なく scripts/consumer/distribution-exclusion.ps1 が単一定義として所有する。
    本モジュールの列挙関数（入口側に残る Get-ConsumerJunctionTargets /
    Get-SelectiveJunctionTargets）は当該原本を参照して除外集合を決定する。
#>

#Requires -Version 7.0

# Repo-local patterns excluded from junction management（両入口同一の投影除外定義）
$RepoLocalCommandNames = @('repo')
$RepoLocalSkillPrefix = 'repo-'

# --- Junction primitives ---

function Test-Junction {
    param([string]$Path)
    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if (-not $item) { return $false }
    return $item.Attributes -band [System.IO.FileAttributes]::ReparsePoint
}

function Get-JunctionTarget {
    param([string]$Path)
    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if (-not $item) { return $null }
    if (-not ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint)) { return $null }
    return $item.Target
}

function Test-JunctionTargetMatchesSource {
    <#
    .SYNOPSIS
        junction の解決先が原本解決パス（Get-TargetSourcePath の現行原本解決。
        LocalMode を含む）と一致するか判定する（両公開入口・両ホスト・全モード共通の
        原本一致検査。「ジャンクション状態の判定と自己修復」Design 参照）。リンク先実体が
        存在しない場合（broken）は解決に失敗するため不一致扱いとなり、管理物確定は
        Test-ManagedProjectionJunction / Test-ManagedSenpiJunction が reparse data の
        リンク先文字列で行う。
    #>
    param([string]$JunctionFullName, [string]$SourcePath)
    $targetObj = Get-JunctionTarget -Path $JunctionFullName
    $targetList = @($targetObj) | ForEach-Object { [string]$_ } | Where-Object { $_ }
    if ($targetList.Count -eq 0) { return $false }
    $expectedFull = [System.IO.Path]::GetFullPath($SourcePath).TrimEnd('\', '/')
    foreach ($target in $targetList) {
        $resolved = $null
        try {
            $resolved = (Resolve-Path -LiteralPath $target -ErrorAction Stop).Path
        } catch {
            $resolved = $target
        }
        if ($resolved.TrimEnd('\', '/') -ieq $expectedFull) { return $true }
    }
    return $false
}

# --- Senpi helpers ---

function Resolve-SenpiTargetRel {
    <#
    .SYNOPSIS
        Convert a managed enumeration entry ('senpi:<rel>') to its Senpi entry
        projection relative path ('<rel>', e.g. 'skills\agentdev-x').
        Non-senpi entries return $null.
    #>
    param([string]$TargetEntry)
    if ($TargetEntry -like 'senpi:*') { return $TargetEntry.Substring('senpi:'.Length) }
    return $null
}

function Resolve-AgentEntryTargetRel {
    <#
    .SYNOPSIS
        管理列挙エントリ（'agents:<rel>'）を .agents 投影の相対パス（'<rel>'）に
        変換する。agents エントリ以外は $null を返す。
    #>
    param([string]$TargetEntry)
    if ($TargetEntry -like 'agents:*') { return $TargetEntry.Substring('agents:'.Length) }
    return $null
}

function Test-ManagedSenpiJunction {
    <#
    .SYNOPSIS
        .senpi\ 配下の junction が ADF 管理投影物（Senpi 投影）であることを確定する
        （REQ-058-001、REQ-058-008）。

    .DESCRIPTION
        判定対象は2系統の Senpi 投影で、呼び出し形式（パラメータ）で区別する。
        -JunctionName は自己ホスト接続領域投影（.senpi\<名前> の原本は
        src/senpi/<名前>）、-SenpiRel は Senpi 入口投影（senpi:skills\<名前> の
        原本は src/common/skills/<名前>）。
        リンク先が、当該形式に対応する原本パスに一致する場合のみ管理物とみなす。
        原本以外を向く junction やリンク先を確定できない junction は管理物判定不能
        として扱い、自動削除の対象にしない非破壊境界である（REQ-058-008）。
    #>
    param([string]$JunctionName, [string]$SenpiRel, [string]$JunctionFullName)
    $targetObj = Get-JunctionTarget -Path $JunctionFullName
    $targetList = @($targetObj) | ForEach-Object { [string]$_ } | Where-Object { $_ }
    if ($targetList.Count -eq 0) { return $false }
    if ($JunctionName) {
        $expectedSource = Join-Path $SenpiHostSourceDir $JunctionName
    } elseif ($SenpiRel) {
        $expectedSource = Join-Path $CommonSourceDir $SenpiRel
    } else {
        return $false
    }
    $expectedFull = [System.IO.Path]::GetFullPath($expectedSource).TrimEnd('\', '/')
    foreach ($target in $targetList) {
        $resolved = $null
        try {
            $resolved = (Resolve-Path -LiteralPath $target -ErrorAction Stop).Path
        } catch {
            $resolved = $target
        }
        if ($resolved.TrimEnd('\', '/') -ieq $expectedFull) { return $true }
    }
    return $false
}

function Test-HasSenpiManagedProjection {
    <#
    .SYNOPSIS
        Senpi 配置の管理物と確定できる投影の存在を判定する（配置対象検出用）。
        対象は .senpi\ 直下（旧自己ホスト接続領域投影）、.senpi\skills\ 直下
        （旧 Senpi 入口投影）、.agents\agentdev\senpi（Senpi 接続投影）の3系統。

    .DESCRIPTION
        旧配置（.senpi 配下）は既存導入からの移行検出のために維持する。統一後の
        Senpi 接続投影は .agents\agentdev\senpi であるため、consumer 入口
        （$AgentProjectionDir 定義あり）ではその管理物も検出対象に含める。
        $AgentProjectionDir が未定義の呼び出し元（旧スコープ契約の入口）では
        .senpi 配下のみを検査する。
    #>
    if (Test-Path -LiteralPath $SenpiProjectionDir) {
        $topFound = Get-ChildItem -LiteralPath $SenpiProjectionDir -Directory -Force -ErrorAction SilentlyContinue |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            Where-Object { Test-ManagedSenpiJunction -JunctionName $_.Name -JunctionFullName $_.FullName }
        if ($topFound) { return $true }
        $senpiSkillsRoot = Join-Path $SenpiProjectionDir 'skills'
        if (Test-Path -LiteralPath $senpiSkillsRoot) {
            $entryFound = Get-ChildItem -LiteralPath $senpiSkillsRoot -Directory -Force -ErrorAction SilentlyContinue |
                Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
                Where-Object { Test-ManagedSenpiJunction -SenpiRel "skills\$($_.Name)" -JunctionFullName $_.FullName }
            if ($entryFound) { return $true }
        }
    }
    if ($AgentProjectionDir) {
        $senpiConnectionRoot = Join-Path (Join-Path $AgentProjectionDir 'agentdev') 'senpi'
        if ((Test-Path -LiteralPath $senpiConnectionRoot) -and
            (Test-ManagedProjectionJunction -JunctionRel 'agentdev\senpi' -JunctionFullName $senpiConnectionRoot)) {
            return $true
        }
    }
    return $false
}

# --- Host detection and resolution ---

function Get-DetectedHosts {
    <#
    .SYNOPSIS
        現在の配置対象を配置先の状態から検出する（REQ-099-010）。
        管理物と確定できる ADF 管理投影物が存在するホストのみ検出対象とし、
        利用者が自前で配置した無関係な junction を誤検出しない。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定。
        LocalMode 管理物の確定に使う候補の追加）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
    #>
    param([string]$LocalRedirectToolRel = '', [string]$LocalRedirectSourceDir = '')
    $hasOpenCode = $false
    foreach ($parentRel in $ProjectionParentRels) {
        $parentPath = Join-Path $ProjectionDir $parentRel
        if (-not (Test-Path -LiteralPath $parentPath)) { continue }
        $found = Get-ChildItem -LiteralPath $parentPath -Directory -Force -ErrorAction SilentlyContinue |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            Where-Object {
                Test-ManagedProjectionJunction -JunctionRel "$parentRel\$($_.Name)" -JunctionFullName $_.FullName `
                    -LocalRedirectToolRel $LocalRedirectToolRel -LocalRedirectSourceDir $LocalRedirectSourceDir
            }
        if ($found) { $hasOpenCode = $true; break }
    }
    $hasSenpi = Test-HasSenpiManagedProjection
    if ($hasOpenCode -and $hasSenpi) { return 'both' }
    if ($hasOpenCode) { return 'opencode' }
    if ($hasSenpi) { return 'senpi' }
    return 'none'
}

function Resolve-TargetHosts {
    <#
    .SYNOPSIS
        配置対象ホストを確定する（REQ-099-010、DEC-049 決定(3)）。
        明示指定（-Hosts パラメータまたはウィザード選択）を最優先し、未指定時は
        現在の配置対象を検出して維持する。検出不能（新規）は入口固有の既定
        （-FallbackHosts: consumer 入口は both（新規導入の推奨）、self-hosting 入口は
        opencode のみ（first-class reference harness、DEC-049 決定(2)））を返す。

    .PARAMETER ExplicitHosts
        明示指定された配置対象（-Hosts パラメータ値。未指定は空）。

    .PARAMETER FallbackHosts
        検出不能（新規環境）の既定配置対象（入口固有）。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
    #>
    param(
        [string]$ExplicitHosts,
        [string[]]$FallbackHosts = @('opencode', 'senpi'),
        [string]$LocalRedirectToolRel = '',
        [string]$LocalRedirectSourceDir = ''
    )
    if ($ExplicitHosts) {
        if ($ExplicitHosts -eq 'both') { return @('opencode', 'senpi') }
        return @($ExplicitHosts)
    }
    $detected = Get-DetectedHosts -LocalRedirectToolRel $LocalRedirectToolRel -LocalRedirectSourceDir $LocalRedirectSourceDir
    if ($detected -eq 'none') { return $FallbackHosts }
    switch ($detected) {
        'opencode' { return @('opencode') }
        'senpi'    { return @('senpi') }
        'both'     { return @('opencode', 'senpi') }
    }
    return $FallbackHosts
}

# --- Agent selection set resolution（4エージェント選択集合の単一定義） ---

$AgentSelectionCanonicalOrder = @('opencode', 'senpi', 'codex', 'antigravity')

function Expand-InstallHostsArg {
    <#
    .SYNOPSIS
        -Hosts パラメータ値（none/opencode/senpi/both）を配置対象集合へ展開する。
        未指定（空文字）と展開不能な値は $null を返す（明示指定と区別するため）。
        none は空配列を ,@() で単一オブジェクトとして返す（パイプライン出力による
        空配列の消失を防ぎ、明示的な空選択と省略の区別を保持する）。
    #>
    param([string]$HostsValue)
    switch ($HostsValue) {
        'none'     { return ,@() }
        'opencode' { return @('opencode') }
        'senpi'    { return @('senpi') }
        'both'     { return @('opencode', 'senpi') }
        default    { return $null }
    }
}

function Expand-InstallAgentHostsArg {
    <#
    .SYNOPSIS
        -AgentHosts パラメータ値（none/codex/antigravity/both）を配置対象集合へ展開する。
        未指定（空文字）と展開不能な値は $null を返す（明示指定と区別するため）。
        none は空配列を ,@() で単一オブジェクトとして返す（パイプライン出力による
        空配列の消失を防ぎ、明示的な空選択と省略の区別を保持する）。
    #>
    param([string]$AgentHostsValue)
    switch ($AgentHostsValue) {
        'none'        { return ,@() }
        'codex'       { return @('codex') }
        'antigravity' { return @('antigravity') }
        'both'        { return @('codex', 'antigravity') }
        default       { return $null }
    }
}

function Get-AgentDevSourceDir {
    <#
    .SYNOPSIS
        .agents\agentdev 配下の接続投影名（common/senpi/codex/antigravity）の原本
        ディレクトリを返す。common は共通原本（$CommonSourceDir）の接続領域全体、
        senpi/codex/antigravity は各ホスト接続領域全体（呼び出し元が定義する
        $SenpiHostSourceDir / $CodexHostSourceDir / $AntigravityHostSourceDir。
        未定義は $null）へ対応する。
    #>
    param([string]$EntryName)
    switch ($EntryName) {
        'common'      { return $CommonSourceDir }
        'senpi'       { return $SenpiHostSourceDir }
        'codex'       { return $CodexHostSourceDir }
        'antigravity' { return $AntigravityHostSourceDir }
        default       { return $null }
    }
}

function Get-AgentSelectionRecord {
    <#
    .SYNOPSIS
        install-state オブジェクトから選択記録（現行 selectedAgents、旧構成 agentHosts）
        を読み取って検証する。

    .DESCRIPTION
        状態は ok（現行 selectedAgents が有効）/ legacy（旧 agentHosts 配列の展開値。
        REQ-009-040 の補助信号）/ invalid（読めたが不正）/ empty（選択フィールドなし）
        で返す。selectedAgents は空でなく既知エージェント名のみの配列のとき有効と
        みなし、存在するが不正な場合は旧 agentHosts へフォールバックせず invalid を
        返す（記録の信頼性判断を単純に保つため）。agentHosts の値は
        none/codex/antigravity/both に限定し、展開不能な値を含む場合は invalid。
    #>
    param([object]$InstallState)
    if ($null -eq $InstallState) { return $null }
    # 記録は JSON デシリアライズ後の pscustomobject であること。それ以外（文字列
    # 等の不正な引数）は読めたが不正な記録として invalid に分類する（省略側が
    # ある場合の fail-closed 停止対象）。
    if ($InstallState -isnot [pscustomobject]) { return [PSCustomObject]@{ Status = 'invalid'; Agents = @() } }
    if ($InstallState.PSObject.Properties.Name -contains 'selectedAgents') {
        $value = $InstallState.selectedAgents
        if ($value -is [array]) {
            $names = @($value | ForEach-Object { [string]$_ })
            $known = @($names | Where-Object { $_ -in $AgentSelectionCanonicalOrder })
            if ($names.Count -gt 0 -and $known.Count -eq $names.Count) {
                return [PSCustomObject]@{ Status = 'ok'; Agents = @($names) }
            }
        }
        return [PSCustomObject]@{ Status = 'invalid'; Agents = @() }
    }
    if ($InstallState.PSObject.Properties.Name -contains 'agentHosts' -and $InstallState.agentHosts -is [array]) {
        $expanded = @()
        foreach ($entry in @($InstallState.agentHosts)) {
            $part = Expand-InstallAgentHostsArg -AgentHostsValue ([string]$entry)
            if ($null -eq $part) { return [PSCustomObject]@{ Status = 'invalid'; Agents = @() } }
            $expanded += $part
        }
        $expanded = @($expanded | Select-Object -Unique)
        return [PSCustomObject]@{ Status = 'legacy'; Agents = @($expanded) }
    }
    return [PSCustomObject]@{ Status = 'empty'; Agents = @() }
}

function Resolve-AgentSelectionSet {
    <#
    .SYNOPSIS
        4エージェント（OpenCode/Senpi/Codex/Antigravity）の配置選択集合を単一定義で
        確定する（REQ-099-036〜043）。

    .DESCRIPTION
        優先順位: 明示指定 > selectedAgents 記録 > 旧 agentHosts 記録（Codex/Antigravity
        側の補助信号）> 所有権確認可能な配置からの検出。省略された側は現行の配置または
        記録から引き継ぐ。確定できない場合は fail-closed で停止メッセージを返し、呼び出し側は
        配置へ進まない。空選択（結合集合が空）は配置前に拒否する。

        - StateInvalid スイッチ（記録ファイルが読めない）または selectedAgents /
          agentHosts フィールドが不正な記録のとき、省略側があるなら停止する
          （REQ-099-040）。両側明示なら記録を放棄して明示値で確定する。
        - Codex/Antigravity 側の確定材料は selectedAgents 記録、旧 agentHosts 記録、
          接続投影（agentdev\codex / agentdev\antigravity）の管理物である。入口投影
          （.agents\skills）は4エージェントの共有配置であり選択を区別しないため、
          確定材料に含めない。材料がなければ未選択と確定し、案内（Guidance）で
          指定方法を示す。
        - 旧 agentHosts 記録は Codex/Antigravity 側だけを引き継ぎ、OpenCode/Senpi 側は
          所有権確認可能な配置から検出する（検出できなければ新規既定）。
        - 新規導入で一方のみ指定の場合: 指定側を配置対象とし、省略側は案内に回す
          （Guidance。OpenCode/Senpi 側の新規既定は NewInstallFallbackOpenHosts）。

        呼び出し側は Resolved が真のときのみ配置へ進み、SelectedAgents を記録する。
    #>
    param(
        [string]$ExplicitHosts = '',
        [string]$ExplicitAgentHosts = '',
        [object]$InstallState = $null,
        [switch]$StateInvalid,
        [string[]]$DetectedHostsList = @(),
        [string[]]$DetectedAgentSelection = @(),
        [string[]]$NewInstallFallbackOpenHosts = @('opencode', 'senpi')
    )
    $explicitOpen = if ($ExplicitHosts) { Expand-InstallHostsArg -HostsValue $ExplicitHosts } else { $null }
    $explicitAgents = if ($ExplicitAgentHosts) { Expand-InstallAgentHostsArg -AgentHostsValue $ExplicitAgentHosts } else { $null }

    $record = Get-AgentSelectionRecord -InstallState $InstallState
    $recordKnown = $false
    # 旧 agentHosts 記録は Codex/Antigravity 側の選択だけを持ち、OpenCode/Senpi 側の
    # 選択は記録していない（所有権確認可能な配置から検出する）。
    $recordOpenKnown = $false
    $recordOpen = @()
    $recordAgents = @()
    if ($record -and $record.Status -eq 'ok') {
        $recordKnown = $true
        $recordOpenKnown = $true
        $recordOpen = @($record.Agents | Where-Object { $_ -in @('opencode', 'senpi') })
        $recordAgents = @($record.Agents | Where-Object { $_ -in @('codex', 'antigravity') })
    } elseif ($record -and $record.Status -eq 'legacy') {
        $recordKnown = $true
        $recordAgents = @($record.Agents)
    }

    $recordBroken = $StateInvalid -or ($record -and $record.Status -eq 'invalid')
    if ($recordBroken) {
        if ($null -eq $explicitOpen -or $null -eq $explicitAgents) {
            return [PSCustomObject]@{
                Resolved = $false
                SelectedAgents = @()
                Stop = '.agentdev/install-state.json の読み込みまたは内容検証に失敗したため、省略された配置対象側を現行の記録から引き継げません。選択対象を両パラメータ（-Hosts と -AgentHosts）で明示指定して再実行してください。'
                Guidance = @()
                OpenInherited = $false
                AgentsInherited = $false
            }
        }
        $recordKnown = $false
    }

    $openSide = $explicitOpen
    $agentsSide = $explicitAgents
    $openInherited = $false
    $agentsInherited = $false
    # 新規導入（記録も所有権確認可能な OpenCode/Senpi 配置もない）で OpenCode/Senpi 側が
    # 省略された場合。入口固有の新規既定を適用し、案内で指定方法を示す。
    $openFromNewInstallFallback = $false
    $guidance = [System.Collections.Generic.List[string]]::new()

    if ($null -eq $openSide) {
        if ($recordOpenKnown) { $openSide = $recordOpen; $openInherited = $true }
        elseif ($DetectedHostsList.Count -gt 0) { $openSide = $DetectedHostsList; $openInherited = $true }
        else { $openSide = @($NewInstallFallbackOpenHosts); $openInherited = $true; $openFromNewInstallFallback = $true }
    }
    if ($null -eq $agentsSide) {
        if ($recordKnown) { $agentsSide = $recordAgents; $agentsInherited = $true }
        elseif ($DetectedAgentSelection.Count -gt 0) { $agentsSide = $DetectedAgentSelection; $agentsInherited = $true }
        else { $agentsSide = @(); $agentsInherited = $true }
    }

    $combined = @($openSide) + @($agentsSide)
    $ordered = @($AgentSelectionCanonicalOrder | Where-Object { $_ -in $combined })

    if ($ordered.Count -eq 0) {
        return [PSCustomObject]@{
            Resolved = $false
            SelectedAgents = @()
            Stop = '配置対象の選択が空です（OpenCode、Senpi、Codex、Antigravity すべてなし）。少なくとも1つのエージェントを選択してください。'
            Guidance = @()
            OpenInherited = $openInherited
            AgentsInherited = $agentsInherited
        }
    }

    if ($openFromNewInstallFallback) {
        $openFallbackLabel = Get-AgentSelectionDisplay -SelectedAgents @($openSide)
        $guidance.Add("OpenCode/Senpi の配置選択が指定されていないため新規導入の既定（$openFallbackLabel）を配置します。変更する場合は -Hosts を指定して再実行してください。")
    }
    if (-not $recordKnown -and $agentsInherited -and $agentsSide.Count -eq 0) {
        $guidance.Add('Codex/Antigravity の配置選択が指定されていないため配置しません。追加する場合は -AgentHosts を指定して再実行してください。')
    }

    # 切替前の選択（記録の selectedAgents、なければ所有権確認可能な配置からの検出と
    # 旧 agentHosts 記録）。今回の選択に含まれないエージェントの管理パスを特定し、
    # 切替で外れる配置を所有権確認不能の資産が占有している状態を衝突として扱うために使う。
    $previousOpen = if ($recordOpenKnown) { $recordOpen } else { @($DetectedHostsList) }
    $previousAgentHosts = if ($recordKnown) { $recordAgents } else { @($DetectedAgentSelection) }
    $previousAgents = @($AgentSelectionCanonicalOrder | Where-Object { $_ -in (@($previousOpen) + @($previousAgentHosts)) })

    return [PSCustomObject]@{
        Resolved = $true
        SelectedAgents = $ordered
        PreviousAgents = $previousAgents
        Stop = $null
        Guidance = @($guidance)
        OpenInherited = $openInherited
        AgentsInherited = $agentsInherited
    }
}

function Get-AgentSelectionDisplay {
    <#
    .SYNOPSIS
        選択集合の人間可読ラベルを返す（空集合は「なし」）。
    #>
    param([string[]]$SelectedAgents = @())
    $labels = @{
        'opencode'    = 'OpenCode'
        'senpi'       = 'Senpi'
        'codex'       = 'Codex'
        'antigravity' = 'Antigravity'
    }
    if ($SelectedAgents.Count -eq 0) { return 'なし' }
    return (@($AgentSelectionCanonicalOrder | Where-Object { $_ -in $SelectedAgents } | ForEach-Object { $labels[$_] }) -join ' + ')
}

function Get-DetectedAgentDevSelection {
    <#
    .SYNOPSIS
        .agents\agentdev 配下の所有権確認可能な junction から Codex/Antigravity の
        配置検出を行う（記録のない既存導入の選択推定用。REQ-099-040）。

    .DESCRIPTION
        agentdev\codex / agentdev\antigravity の管理物と確定できる junction が存在する
        エージェントのみ返す。共通投影（agentdev\common）と共有入口（.agents/skills）は
        両エージェントで共有されるため検出に使わない。管理物確定は
        Test-ManagedProjectionJunction（agentdev\<名前> の原本候補）による。
    #>
    param([string]$AgentDevRoot)
    $detected = [System.Collections.Generic.List[string]]::new()
    if (-not $AgentDevRoot -or -not (Test-Path -LiteralPath $AgentDevRoot)) { return @() }
    foreach ($entryName in @('codex', 'antigravity')) {
        $junctionPath = Join-Path $AgentDevRoot $entryName
        if (-not (Test-Path -LiteralPath $junctionPath)) { continue }
        $item = Get-Item -LiteralPath $junctionPath -Force -ErrorAction SilentlyContinue
        if (-not ($item -and ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint))) { continue }
        if (Test-ManagedProjectionJunction -JunctionRel "agentdev\$entryName" -JunctionFullName $item.FullName) {
            $detected.Add($entryName)
        }
    }
    return @($detected)
}

function Get-HostsDisplay {
    <#
    .SYNOPSIS
        Human-readable placement-target label for messages.
    #>
    param([string]$HostsValue)
    switch ($HostsValue) {
        'opencode' { return 'OpenCode のみ' }
        'senpi'    { return 'Senpi のみ' }
        'both'     { return '両方（OpenCode + Senpi）' }
        'none'     { return 'なし（新規導入）' }
        default    { return $HostsValue }
    }
}

# --- Source resolution ---

function Get-TargetSourcePath {
    <#
    .SYNOPSIS
        Resolve the absolute source path backing a projection relative path.
        OpenCode targets back to the canonical sources (src/common/ for
        commands/skills/tools, src/opencode/ for plugins). Senpi targets back
        to each model's source: entry projections (senpi:skills\<name>) to
        src/common/skills/<name>, and the self-host connection area
        (senpi:\<rel>) to src/senpi/<rel>. consumer 入口の LocalMode 指定時のみ、
        tools\agentdev-gh は src/common/tools/agentdev-gh/local/ へ
        リダイレクトされる（REQ-009-020）。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
        リダイレクトは呼び出し元スクリプトの $LocalMode が真の場合のみ適用する。
    #>
    param(
        [string]$RelPath,
        [string]$LocalRedirectToolRel = '',
        [string]$LocalRedirectSourceDir = ''
    )
    $senpiRel = Resolve-SenpiTargetRel -TargetEntry $RelPath
    if ($null -ne $senpiRel) {
        if ($senpiRel -like 'skills\*') {
            return Join-Path $CommonSourceDir $senpiRel
        }
        return Join-Path $SenpiHostSourceDir $senpiRel
    }
    if ($RelPath -like 'agentdev\*') {
        $agentdevSource = Get-AgentDevSourceDir -EntryName $RelPath.Substring('agentdev\'.Length)
        if ($agentdevSource) { return $agentdevSource }
    }
    if ($LocalRedirectToolRel -and $LocalRedirectSourceDir -and $LocalMode -and $RelPath -eq $LocalRedirectToolRel) {
        return $LocalRedirectSourceDir
    }
    if ($RelPath -like 'plugins\*') {
        return Join-Path $OpencodeHostSourceDir $RelPath
    }
    return Join-Path $CommonSourceDir $RelPath
}

# --- Managed projection judgment ---

function Test-ManagedProjectionJunction {
    <#
    .SYNOPSIS
        配置先の junction が ADF 管理投影物（本スクリプト系が配置した物）であることを
        確定する（REQ-058-001、REQ-058-008）。

    .DESCRIPTION
        確定基準: リンク先が、当該 junction の相対パスに対応する原本パス候補
        （現行原本: src/common/ または src/opencode/plugins/、旧単一原本:
        src/opencode/<相対パス>、または LocalMode リダイレクト先 tools\agentdev-gh のみ）
        に一致する場合のみ管理物とみなす。旧単一原本候補は、旧構成で配置された既存
        consumer の管理投影物を確定し、更新時に安全に扱うために残す（REQ-099-012）。
        原本以外を向く junction やリンク先を確定できない junction は管理物判定不能と
        して扱い、自動削除の対象にしない非破壊境界である（REQ-058-008）。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定。
        当該相対パスの管理物確定候補にリダイレクト先を追加する）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
    #>
    param(
        [string]$JunctionRel,
        [string]$JunctionFullName,
        [string]$LocalRedirectToolRel = '',
        [string]$LocalRedirectSourceDir = ''
    )
    $targetObj = Get-JunctionTarget -Path $JunctionFullName
    $targetList = @($targetObj) | ForEach-Object { [string]$_ } | Where-Object { $_ }
    if ($targetList.Count -eq 0) { return $false }
    $expectedSources = @()
    $isAgentDevRel = $JunctionRel -like 'agentdev\*'
    if ($JunctionRel -like 'plugins\*') {
        $expectedSources += (Join-Path $OpencodeHostSourceDir $JunctionRel)
    } elseif ($isAgentDevRel) {
        $agentdevSource = Get-AgentDevSourceDir -EntryName $JunctionRel.Substring('agentdev\'.Length)
        if ($agentdevSource) { $expectedSources += $agentdevSource }
    } else {
        $expectedSources += (Join-Path $CommonSourceDir $JunctionRel)
    }
    if (-not $isAgentDevRel) {
        # 旧単一原本候補（旧構成 consumer の管理物確定用。REQ-099-012 更新互換）。
        # 旧単一原本の実パスは OpenCode 接続領域と同一である（consumer 入口が
        # $LegacyUnifiedSourceDir として定義する経路と同一）。未定義の呼び出し元
        # （self-hosting 入口）では OpenCode 接続領域を候補に使う（候補集合は不変）。
        # agentdev\<名前> の接続投影は旧構成に存在しないため候補に含めない。
        $legacySourceDir = if ($LegacyUnifiedSourceDir) { $LegacyUnifiedSourceDir } else { $OpencodeHostSourceDir }
        $expectedSources += (Join-Path $legacySourceDir $JunctionRel)
    }
    if ($LocalRedirectToolRel -and $LocalRedirectSourceDir -and $JunctionRel -eq $LocalRedirectToolRel) {
        $expectedSources += ($LocalRedirectSourceDir)
    }
    foreach ($target in $targetList) {
        $resolved = $null
        try {
            $resolved = (Resolve-Path -LiteralPath $target -ErrorAction Stop).Path
        } catch {
            # 原本から削除された管理対象 junction はリンク先解決に失敗する（broken）。
            # リンク先の文字列自体は reparse data に残るため判定に使える。
            $resolved = $target
        }
        foreach ($expected in $expectedSources) {
            $expectedFull = [System.IO.Path]::GetFullPath($expected).TrimEnd('\', '/')
            if ($resolved.TrimEnd('\', '/') -ieq $expectedFull) { return $true }
        }
    }
    return $false
}

# --- Stale / unmanaged projection enumeration ---

function Get-StaleManagedJunctions {
    <#
    .SYNOPSIS
        ADF 管理投影物のうち原本の管理対象列挙から外れたもの（stale、削除対象）を返す
        （REQ-058-001、REQ-058-002）。

    .DESCRIPTION
        返却要素は RelPath（管理列挙の相対パス表現）と FullName（絶対パス）を持つ。
        原本の管理対象列挙（追加・修復対象を含む現行対象）に含まれない junction のうち、
        管理物と確定できるものだけを返す。対象範囲は OpenCode 投影（.opencode/ の
        commands/skills/tools/plugins 配下）と Senpi 投影（自己ホスト接続領域投影
        .senpi\ 直下・Senpi 入口投影 .senpi\skills\ 直下の両方）であり、
        配置対象から外れたホストの管理投影物も stale として扱う（REQ-099-012 の
        対象別除去）。管理物判定不能な junction は返さない（REQ-058-008 の非破壊境界）。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
    #>
    param(
        [string[]]$CurrentTargets,
        [string]$LocalRedirectToolRel = '',
        [string]$LocalRedirectSourceDir = ''
    )
    $stale = [System.Collections.Generic.List[object]]::new()
    foreach ($parentRel in $ProjectionParentRels) {
        $parentPath = Join-Path $ProjectionDir $parentRel
        if (-not (Test-Path -LiteralPath $parentPath)) { continue }
        Get-ChildItem -LiteralPath $parentPath -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $junctionRel = "$parentRel\$($_.Name)"
                if ($junctionRel -notin $CurrentTargets) {
                    if (Test-ManagedProjectionJunction -JunctionRel $junctionRel -JunctionFullName $_.FullName `
                            -LocalRedirectToolRel $LocalRedirectToolRel -LocalRedirectSourceDir $LocalRedirectSourceDir) {
                        $stale.Add([PSCustomObject]@{ RelPath = $junctionRel; FullName = $_.FullName })
                    }
                }
            }
    }
    if (Test-Path -LiteralPath $SenpiProjectionDir) {
        Get-ChildItem -LiteralPath $SenpiProjectionDir -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $targetEntry = "senpi:$($_.Name)"
                if ($targetEntry -notin $CurrentTargets) {
                    if (Test-ManagedSenpiJunction -JunctionName $_.Name -JunctionFullName $_.FullName) {
                        $stale.Add([PSCustomObject]@{ RelPath = $targetEntry; FullName = $_.FullName })
                    }
                }
            }
    }
    $senpiSkillsRoot = Join-Path $SenpiProjectionDir 'skills'
    if (Test-Path -LiteralPath $senpiSkillsRoot) {
        Get-ChildItem -LiteralPath $senpiSkillsRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $targetEntry = "senpi:skills\$($_.Name)"
                if ($targetEntry -notin $CurrentTargets) {
                    if (Test-ManagedSenpiJunction -SenpiRel "skills\$($_.Name)" -JunctionFullName $_.FullName) {
                        $stale.Add([PSCustomObject]@{ RelPath = $targetEntry; FullName = $_.FullName })
                    }
                }
            }
    }
    return $stale
}

function Get-StaleManagedAgentJunctions {
    <#
    .SYNOPSIS
        Codex / Antigravity 共有投影（.agents\skills 配下）のうち原本の管理対象列挙
        から外れたもの（stale、削除対象）を返す（REQ-058-002）。

    .DESCRIPTION
        返却要素は RelPath（agents:skills\<name>）と FullName（絶対パス）を持つ。
        現行の配置選択で .agents 投影が非アクティブな場合（none の明示指定を含む）は
        管理物と確定できる .agents\skills 配下の junction を全件 stale として返す
        （配置対象から外れた新ホストの管理投影物の対象別除去）。原本から削除された
        スキルの junction も stale として返す。省略解決（保守）で配置が維持される
        場合は呼び出し側が現行の管理列挙を渡すため stale にならない。管理物判定
        不能な junction は返さない（REQ-058-008 の非破壊境界）。

    .PARAMETER CurrentAgentEntryTargets
        現行の .agents 管理列挙（agents:skills\<name> エントリ。非アクティブ時は空）。
    #>
    param([string[]]$CurrentAgentEntryTargets = @())
    $stale = [System.Collections.Generic.List[object]]::new()
    if (-not $AgentProjectionDir) { return $stale }
    $skillsRoot = Join-Path $AgentProjectionDir 'skills'
    if (Test-Path -LiteralPath $skillsRoot) {
        Get-ChildItem -LiteralPath $skillsRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $entry = "agents:skills\$($_.Name)"
                if ($entry -notin $CurrentAgentEntryTargets) {
                    if (Test-ManagedProjectionJunction -JunctionRel "skills\$($_.Name)" -JunctionFullName $_.FullName) {
                        $stale.Add([PSCustomObject]@{ RelPath = $entry; FullName = $_.FullName })
                    }
                }
            }
    }
    $agentDevRoot = Join-Path $AgentProjectionDir 'agentdev'
    if (Test-Path -LiteralPath $agentDevRoot) {
        Get-ChildItem -LiteralPath $agentDevRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $entry = "agents:agentdev\$($_.Name)"
                if ($entry -notin $CurrentAgentEntryTargets) {
                    if (Test-ManagedProjectionJunction -JunctionRel "agentdev\$($_.Name)" -JunctionFullName $_.FullName) {
                        $stale.Add([PSCustomObject]@{ RelPath = $entry; FullName = $_.FullName })
                    }
                }
            }
    }
    return $stale
}

function Get-UnmanagedProjectionJunctionRels {
    <#
    .SYNOPSIS
        配置先の junction のうち、原本の管理対象列挙にも stale 管理投影物にも該当しない
        （管理物判定不能な）ものの相対パス一覧を返す（REQ-058-008）。

    .PARAMETER LocalRedirectToolRel
        LocalMode リダイレクト対象の管理列挙相対パス（consumer 入口のみ指定）。

    .PARAMETER LocalRedirectSourceDir
        LocalMode リダイレクト先の原本ディレクトリ（consumer 入口のみ指定）。
    #>
    param(
        [string[]]$CurrentTargets,
        [string]$LocalRedirectToolRel = '',
        [string]$LocalRedirectSourceDir = ''
    )
    $staleRels = @(Get-StaleManagedJunctions -CurrentTargets $CurrentTargets `
            -LocalRedirectToolRel $LocalRedirectToolRel -LocalRedirectSourceDir $LocalRedirectSourceDir) |
        ForEach-Object { $_.RelPath }
    $unmanaged = [System.Collections.Generic.List[string]]::new()
    foreach ($parentRel in $ProjectionParentRels) {
        $parentPath = Join-Path $ProjectionDir $parentRel
        if (-not (Test-Path -LiteralPath $parentPath)) { continue }
        Get-ChildItem -LiteralPath $parentPath -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $junctionRel = "$parentRel\$($_.Name)"
                if ($junctionRel -notin $CurrentTargets -and $junctionRel -notin $staleRels) {
                    $unmanaged.Add($junctionRel)
                }
            }
    }
    if (Test-Path -LiteralPath $SenpiProjectionDir) {
        Get-ChildItem -LiteralPath $SenpiProjectionDir -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $targetEntry = "senpi:$($_.Name)"
                if ($targetEntry -notin $CurrentTargets -and $targetEntry -notin $staleRels) {
                    $unmanaged.Add($targetEntry)
                }
            }
    }
    $senpiSkillsRoot = Join-Path $SenpiProjectionDir 'skills'
    if (Test-Path -LiteralPath $senpiSkillsRoot) {
        Get-ChildItem -LiteralPath $senpiSkillsRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $targetEntry = "senpi:skills\$($_.Name)"
                if ($targetEntry -notin $CurrentTargets -and $targetEntry -notin $staleRels) {
                    $unmanaged.Add($targetEntry)
                }
            }
    }
    return $unmanaged
}

function Get-UnmanagedAgentProjectionJunctionRels {
    <#
    .SYNOPSIS
        .agents\skills 配下の junction のうち、現行の管理対象列挙にも stale 管理投影物
        にも該当しない（管理物判定不能な）ものの agents: エントリ一覧を返す
        （REQ-058-008）。

    .PARAMETER CurrentAgentEntryTargets
        現行の .agents 管理列挙（agents:skills\<name> エントリ。非アクティブ時は空）。
    #>
    param([string[]]$CurrentAgentEntryTargets = @())
    $staleRels = @(Get-StaleManagedAgentJunctions -CurrentAgentEntryTargets $CurrentAgentEntryTargets) |
        ForEach-Object { $_.RelPath }
    $unmanaged = [System.Collections.Generic.List[string]]::new()
    if (-not $AgentProjectionDir) { return $unmanaged }
    $skillsRoot = Join-Path $AgentProjectionDir 'skills'
    if (Test-Path -LiteralPath $skillsRoot) {
        Get-ChildItem -LiteralPath $skillsRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $entry = "agents:skills\$($_.Name)"
                if ($entry -notin $CurrentAgentEntryTargets -and $entry -notin $staleRels) {
                    $unmanaged.Add($entry)
                }
            }
    }
    $agentDevRoot = Join-Path $AgentProjectionDir 'agentdev'
    if (Test-Path -LiteralPath $agentDevRoot) {
        Get-ChildItem -LiteralPath $agentDevRoot -Directory -Force |
            Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } |
            ForEach-Object {
                $entry = "agents:agentdev\$($_.Name)"
                if ($entry -notin $CurrentAgentEntryTargets -and $entry -notin $staleRels) {
                    $unmanaged.Add($entry)
                }
            }
    }
    return $unmanaged
}

# --- Plugin loader shim ---

function New-PluginLoaderShimContent {
    <#
    .SYNOPSIS
        OpenCode は .opencode/plugins/ 直下（depth-1）のファイルのみ自動読み込みする。
        ディレクトリ型プラグインパッケージ（plugins/agentdev-*/）のローダーシムとして
        plugin.ts の default を再エクスポートする固定内容を返す
        （両公開入口・archive installer で同一内容を使用する）。
    #>
    param([string]$PackageName)
    return (
        "// Generated by scripts/install.ps1 / scripts/self-sync.ps1 - do not edit.`n" +
        "export { default } from `"./$PackageName/plugin.ts`";`n"
    )
}

# --- Runtime diagnostics (REQ-099-011) ---

function Show-RuntimeDiagnostics {
    <#
    .SYNOPSIS
        実行環境診断（CLI 導入有無の確認）を配置検査と区別して報告する（REQ-099-011）。

    .DESCRIPTION
        配置検査（junction・投影・乖離の検査）と実行環境診断を別セクションで報告する。
        CLI 未導入でも配置と配置検査は可能であり、診断結果は乖離（divergence）に
        数えない。診断は配置対象の選択・変更に使用せず、対応済み組合せの宣言も
        行わない（OmO 版は診断・互換確認にのみ使用）。
    #>
    Write-Host ''
    Write-Host '--- Runtime diagnostics (placement inspection is reported separately above) ---'
    foreach ($cliSpec in @(
        @{ Name = 'opencode'; Label = 'OpenCode CLI (opencode)' },
        @{ Name = 'omo'; Label = 'OmO native CLI (omo)' }
    )) {
        $cmd = Get-Command -Name $cliSpec.Name -ErrorAction SilentlyContinue
        if ($cmd) {
            Write-Host "[INFO] Runtime diagnostic: $($cliSpec.Label): installed ($($cmd.Source))"
        } else {
            Write-Host "[INFO] Runtime diagnostic: $($cliSpec.Label): not found in PATH (placement and placement checks do not require the CLI; runtime behavior cannot be verified here)"
        }
    }
    Write-Host '[INFO] Runtime diagnostics never select or change placement targets (host placement is user-selected or inherited from the current placement).'
    Write-Host '[INFO] This script does not report verified host/CLI compatibility claims; verified combinations are maintained in the guides (REQ-099-018).'
}

# --- Third-party Skill drift detection ---

# 宣言ファイル（src/third-party/skills.yaml、不在時は .agentdev/third-party/skills.yaml
# の2候補解決）と各ホストの third-party Skill 配置先（OpenCode: .opencode/skills、
# Senpi: .senpi/skills）の <name>/（SKILL.md と provenance マーカー）との突合。宣言
# ファイルが解決できない環境は検査対象外として正常扱いし、宣言済みで配置が欠落する
# 場合は ERROR 停止（終了コード 7）して取得手段をホスト別に案内する。取得と
# network access は呼び出し元スクリプトが行わない。name 列挙の抽出に限定し、宣言の
# 構文検証は取得機構のパーサーを原本とする。重複する name は列挙の確定を妨げる
# ため fail-closed で停止する。archive installer（Windows PowerShell 5.1
# で自己完結して動作する投影版）の同名検知は本モジュールへ統合できないため、
# 当該入口とは検知内容の同期を維持すること。
$ThirdPartyDeclRelCandidates = @('src\third-party\skills.yaml', '.agentdev\third-party\skills.yaml')
$ThirdPartyProvenanceMarker = '.agentdev-third-party.json'
$ThirdPartyDriftExitCode = 7

function Get-ThirdPartyDeclaredNames {
    <#
    .SYNOPSIS
        宣言ファイルから name 列挙を抽出する（最小 yaml 解析。name 列挙の抽出に限定）。
    #>
    param([string]$DeclarationPath)
    $names = @()
    $inSkills = $false
    foreach ($line in [System.IO.File]::ReadAllLines($DeclarationPath)) {
        $t = $line.Trim()
        if ($t.Length -eq 0 -or $t.StartsWith('#')) { continue }
        if (-not $inSkills) {
            if ($t -match '^skills:\s*(.*)$') {
                $rest = $Matches[1].Trim()
                if ($rest -eq '') {
                    # block 形式（後続の - name: 行で列挙）。列挙が 1 件もない場合
                    # YAML では null に解釈されるため、EOF 判定で fail-closed とする。
                    $inSkills = $true
                }
                elseif ($rest -eq '[]') { return @() }
                else { throw "unsupported skills value in declaration: skills must be an array (got: $rest)" }
            } elseif (-not $t.StartsWith('schema_version:')) {
                throw "unsupported declaration line: $t"
            }
            continue
        }
        if ($t.StartsWith('- name:')) {
            $name = $t.Substring('- name:'.Length).Trim().Trim('"', "'")
            if ($name) { $names += $name }
        } elseif (-not ($t.StartsWith('source:') -or $t.StartsWith('-'))) {
            throw "unsupported declaration line: $t"
        }
    }
    if ($inSkills -and $names.Count -eq 0) {
        throw "unsupported skills value in declaration: skills must be an array (no entries under skills:)"
    }
    $duplicates = @($names | Group-Object | Where-Object { $_.Count -gt 1 })
    if ($duplicates.Count -gt 0) {
        $duplicateNames = ($duplicates | ForEach-Object { $_.Name }) -join ', '
        throw "duplicate skill name in declaration: $duplicateNames"
    }
    return $names
}

function Invoke-ThirdPartyDriftCheck {
    <#
    .SYNOPSIS
        third-party Skill の drift 検知（宣言済みで配置欠落の ERROR 停止と案内）。
    #>
    param([string]$RootDir, [string]$SkillsRootDir, [string]$CliCommandHint)
    $declarationPath = $null
    foreach ($rel in $ThirdPartyDeclRelCandidates) {
        $candidate = Join-Path $RootDir $rel
        if (Test-Path -LiteralPath $candidate) { $declarationPath = $candidate; break }
    }
    if (-not $declarationPath) {
        Write-Host '[INFO] third-party Skill declaration not found (src/third-party/skills.yaml or .agentdev/third-party/skills.yaml); third-party drift check skipped'
        return
    }
    Write-Host "=== third-party Skill drift check ($declarationPath) ==="
    $declaredNames = @(Get-ThirdPartyDeclaredNames -DeclarationPath $declarationPath)
    $missing = @()
    foreach ($name in $declaredNames) {
        $skillDir = Join-Path $SkillsRootDir $name
        $hasSkillMd = Test-Path -LiteralPath (Join-Path $skillDir 'SKILL.md')
        $hasProvenance = Test-Path -LiteralPath (Join-Path $skillDir $ThirdPartyProvenanceMarker)
        if ($hasSkillMd -and $hasProvenance) {
            Write-Host "[OK] third-party Skill placed: $name"
        } else {
            Write-Host "[ERROR] third-party Skill declared but not placed: $name ($skillDir)"
            $missing += $name
        }
    }
    if ($missing.Count -gt 0) {
        Write-Host "導入手順: 取得機構で third-party Skill を取得してください: $CliCommandHint"
        exit $ThirdPartyDriftExitCode
    }
}

function Get-AgentEntryTargets {
    <#
    .SYNOPSIS
        Codex / Antigravity / Senpi 向けの .agents/ 管理対象エントリ
        （agents:skills\<name> と agents:agentdev\<name>）を原本から組み立てる。
    #>
    param(
        [string[]]$SelectedHosts = $ResolvedHosts,
        [string[]]$SelectedAgentHosts = $ResolvedAgentHosts
    )
    $agentPlacementActive = $SelectedAgentHosts.Count -gt 0
    $targets = [System.Collections.Generic.List[string]]::new()
    # 入口投影（agents:skills\<name>）は選択が空でない限り配置する共通配置であり、
    # 選択外のホストからも参照できることを許容する（REQ-099-039）。
    $skillsSource = Join-Path $CommonSourceDir 'skills'
    if (Test-Path -LiteralPath $skillsSource) {
        Get-ChildItem -LiteralPath $skillsSource -Directory -Filter 'agentdev-*' |
            ForEach-Object { $targets.Add("agents:skills\$($_.Name)") }
    }
    if ($agentPlacementActive -or ($SelectedHosts -contains 'senpi')) {
        # .agents/agentdev/common は Codex または Antigravity が選択に残る限り保持する
        # 共有配置であり、Senpi 選択時も Senpi 接続モジュールの依存先として配置する。
        $targets.Add('agents:agentdev\common')
    }
    if ($SelectedHosts -contains 'senpi') { $targets.Add('agents:agentdev\senpi') }
    if ($SelectedAgentHosts -contains 'codex') { $targets.Add('agents:agentdev\codex') }
    if ($SelectedAgentHosts -contains 'antigravity') { $targets.Add('agents:agentdev\antigravity') }
    return ($targets | Sort-Object)
}

function Read-InstallStateRecord {
    <#
    .SYNOPSIS
        .agentdev/install-state.json を3状態で読む（missing / invalid / ok）。
    #>
    param([string]$StatePath = $InstallStatePath)
    if (-not $StatePath -or -not (Test-Path -LiteralPath $StatePath)) {
        return [PSCustomObject]@{ Status = 'missing'; State = $null }
    }
    try {
        $raw = [System.IO.File]::ReadAllText($StatePath)
        $state = $raw | ConvertFrom-Json
        if ($null -eq $state -or -not ($state.distributionVersion -is [string])) {
            return [PSCustomObject]@{ Status = 'invalid'; State = $null }
        }
        return [PSCustomObject]@{ Status = 'ok'; State = $state }
    } catch {
        return [PSCustomObject]@{ Status = 'invalid'; State = $null }
    }
}

function Write-InstallStateRecord {
    <#
    .SYNOPSIS
        apply 完了時に .agentdev/install-state.json へ配布版と選択集合を記録する。
    #>
    param(
        [string]$StatePath = $InstallStatePath,
        [string]$VersionValue = $DistributionVersion,
        [string[]]$SelectedAgentsList = $SelectedAgents
    )
    $parentDir = Split-Path -Parent $StatePath
    if (-not (Test-Path -LiteralPath $parentDir)) {
        New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
    }
    $record = [ordered]@{
        distributionVersion = if ($VersionValue) { $VersionValue } else { 'self-hosting' }
        recordedAt = (Get-Date).ToUniversalTime().ToString('o')
        selectedAgents = @($SelectedAgentsList)
    }
    [System.IO.File]::WriteAllText($StatePath, ($record | ConvertTo-Json) + "`n")
}
