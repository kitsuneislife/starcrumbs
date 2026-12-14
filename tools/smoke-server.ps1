# Headless smoke test: installs a Forge dedicated server in run/server, syncs the
# server-side mods from this repo, starts it on a skyblock world and checks that it
# reaches "Done" without a crash. The client still needs a manual launch in Prism.
# Usage: pwsh tools/smoke-server.ps1 -AcceptEula [-Fresh] [-Dump] [-Tests] [-Bench] [-TimeoutSec 300]
# -Dump adds tools/audit/dump.js for this run only and leaves recipes.json and
# tags.json in run/server/kubejs/probe for tools/audit/audit.ps1.
# -Tests runs every tools/tests/*.txt as server console commands once the server is
# up, prints the `say TEST ...` lines and fails on any `TEST FAIL` or command error.
# -Bench runs tools/perf/bench.txt (after the tests) and prints its chunk
# generation, tick and spark lines (docs/knowledge/performance.md).
# -JvmArgs replaces the heap and GC flags given before user_jvm_args.txt.
# -Seed sets level-seed for a fresh world, so two -Fresh runs can be compared.
# -Affinity pins the server to a CPU mask, so runs on a hybrid CPU compare (on
# primarina 0xFF, logical CPUs 0-7, should be the four P-cores; unpinned, Windows
# may move a background server onto the E-cores and a run is about 1.7x slower).
# -AcceptEula writes eula=true: only pass it if you accept the Minecraft EULA
# (https://aka.ms/MinecraftEULA).
[CmdletBinding()]
param(
    [switch]$AcceptEula,
    [switch]$Fresh,
    [switch]$Dump,
    [switch]$Tests,
    [switch]$Bench,
    [string]$JvmArgs = '-Xmx4G',
    [string]$Seed,
    [long]$Affinity = 0,
    [int]$TimeoutSec = 300
)
$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent $PSScriptRoot
$packToml = Join-Path $repo 'pack.toml'
$run = Join-Path $repo 'run\server'

$pack = Get-Content $packToml -Raw
$mc = [regex]::Match($pack, '(?m)^minecraft\s*=\s*"([^"]+)"').Groups[1].Value
$forge = [regex]::Match($pack, '(?m)^forge\s*=\s*"([^"]+)"').Groups[1].Value
if (-not $mc -or -not $forge) { throw "Could not read versions from $packToml" }

$javaDir = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -Filter 'jre-17*' -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending | Select-Object -First 1
if (-not $javaDir) { throw 'Temurin 17 not found: winget install EclipseAdoptium.Temurin.17.JRE' }
$java = Join-Path $javaDir.FullName 'bin\java.exe'

# One server at a time on this machine: parallel agents in several worktrees
# would otherwise start servers that need more RAM than the PC has.
$lock = [System.Threading.Mutex]::new($false, 'Local\modpack-smoke-server')
try { if (-not $lock.WaitOne([TimeSpan]::FromMinutes(60))) { throw 'Another smoke test held the lock for 60 minutes' } }
catch [System.Threading.AbandonedMutexException] { }
# -Fresh keeps the packwiz jars: their GitHub download is rate-limited and
# fails when several agents start fresh servers in one hour.
$keep = @('packwiz-installer-bootstrap.jar', 'packwiz-installer.jar')
$cache = Join-Path $repo 'run\cache'
if ($Fresh -and (Test-Path $run)) {
    New-Item -ItemType Directory -Force $cache | Out-Null
    $keep | ForEach-Object { if (Test-Path (Join-Path $run $_)) { Copy-Item (Join-Path $run $_) $cache -Force } }
    Remove-Item -Recurse -Force $run
}
New-Item -ItemType Directory -Force $run | Out-Null
$keep | ForEach-Object { $c = Join-Path $cache $_; if ((Test-Path $c) -and -not (Test-Path (Join-Path $run $_))) { Copy-Item $c $run } }
Push-Location $run
try {
    # 1. Forge server (installed once per Forge version).
    $argsFile = "libraries/net/minecraftforge/forge/$mc-$forge/win_args.txt"
    if (-not (Test-Path $argsFile)) {
        $installer = "forge-$mc-$forge-installer.jar"
        Invoke-WebRequest "https://maven.minecraftforge.net/net/minecraftforge/forge/$mc-$forge/$installer" -OutFile $installer
        & $java -jar $installer --installServer | Out-File forge-install.log
        if ($LASTEXITCODE -ne 0) { throw "Forge installer failed, see $run\forge-install.log" }
        Remove-Item $installer, "$installer.log" -ErrorAction SilentlyContinue
    }

    # 2. Server-side mods and configs from the repo.
    $bootstrap = 'packwiz-installer-bootstrap.jar'
    if (-not (Test-Path $bootstrap)) {
        Invoke-WebRequest 'https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar' -OutFile $bootstrap
    }
    $packUrl = 'file:///' + ($packToml -replace '\\', '/')
    & $java -jar $bootstrap -g -s server $packUrl | Out-File packwiz-sync.log
    if ($LASTEXITCODE -ne 0) { throw "packwiz sync failed, see $run\packwiz-sync.log" }

    # 3. World settings: Skyblock Builder world type, no player needed.
    if (-not (Test-Path server.properties)) {
        $seedLine = if ($Seed) { "level-seed=$Seed`n" } else { '' }
        "level-type=skyblockbuilder\:skyblock`nonline-mode=false`nspawn-protection=0`n$seedLine" | Set-Content server.properties -Encoding ascii
    }
    if ($AcceptEula) { 'eula=true' | Set-Content eula.txt -Encoding ascii }
    elseif (-not ((Test-Path eula.txt) -and (Select-String -Path eula.txt -Pattern 'eula=true' -Quiet))) {
        throw 'Minecraft EULA not accepted: re-run with -AcceptEula if you accept https://aka.ms/MinecraftEULA'
    }

    $dumpScript = Join-Path $run kubejs\server_scripts\zz_audit_dump.js
    if ($Dump) { New-Item -ItemType Directory -Force (Join-Path $run 'kubejs\probe') | Out-Null; Copy-Item (Join-Path $PSScriptRoot 'audit\dump.js') $dumpScript -Force }
    else { Remove-Item $dumpScript -ErrorAction SilentlyContinue }

    # 4. Start, wait for Done or a failure, then stop cleanly.
    if (Test-Path crash-reports) { $crashesBefore = @(Get-ChildItem crash-reports).Count } else { $crashesBefore = 0 }
    $psi = [System.Diagnostics.ProcessStartInfo]::new($java, "$JvmArgs @user_jvm_args.txt @$argsFile nogui")
    $psi.WorkingDirectory = $run
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.UseShellExecute = $false
    $proc = [System.Diagnostics.Process]::Start($psi)
    if ($Affinity) { $proc.ProcessorAffinity = [IntPtr]$Affinity }
    $deadline = (Get-Date).AddSeconds($TimeoutSec)
    $done = $false
    $doneLine = ''
    while (-not $proc.HasExited -and (Get-Date) -lt $deadline) {
        # Async read so a silent hang still respects the timeout.
        $read = $proc.StandardOutput.ReadLineAsync()
        $leftMs = [int][Math]::Max(1, ($deadline - (Get-Date)).TotalMilliseconds)
        if (-not $read.Wait($leftMs)) { break }
        $line = $read.Result
        if ($null -eq $line) { break }
        if ($line -match 'Done \(([\d.]+)s\)!') { $done = $true; $doneLine = $line; break }
    }
    $testFailed = $false
    if ($done) {
        $testOut = [System.Text.StringBuilder]::new()
        $commandFiles = @()
        if ($Tests) { $commandFiles += @(Get-ChildItem (Join-Path $PSScriptRoot 'tests') -Filter *.txt) }
        if ($Bench) { $commandFiles += Get-Item (Join-Path $PSScriptRoot 'perf\bench.txt') }
        if ($commandFiles) {
            # Commands run in game ticks, not wall time: a lagging server batches
            # queued console lines into one tick, so entities summoned right after
            # a forceload land in chunks that do not tick yet. After every command
            # the runner queries the game time and waits for the answer (a
            # barrier), `@wait <ticks>` waits for that many game ticks, and every
            # `forceload add` waits 40 ticks so the chunks finish loading.
            $script:pendingRead = $null
            function Read-ServerLine([int]$timeoutMs) {
                if (-not $script:pendingRead) { $script:pendingRead = $proc.StandardOutput.ReadLineAsync() }
                if (-not $script:pendingRead.Wait($timeoutMs)) { return $null }
                $l = $script:pendingRead.Result; $script:pendingRead = $null
                if ($null -ne $l) { [void]$testOut.AppendLine($l) }
                return $l
            }
            function Get-GameTime {
                $proc.StandardInput.WriteLine('time query gametime')
                $until = (Get-Date).AddSeconds(120)
                while ((Get-Date) -lt $until) {
                    $l = Read-ServerLine 5000
                    if ($l -match 'The time is (\d+)') { return [long]$Matches[1] }
                    if ($proc.HasExited) { break }
                }
                throw 'The server stopped answering console commands during the tests'
            }
            function Wait-Ticks([int]$ticks) {
                $target = (Get-GameTime) + $ticks
                while ((Get-GameTime) -lt $target) { Start-Sleep -Milliseconds 250 }
            }
            foreach ($file in $commandFiles) {
                foreach ($cmd in Get-Content $file.FullName) {
                    if ($cmd -match '^\s*(#|$)') { continue }
                    if ($cmd -match '^\s*@wait\s+(\d+)\s*$') { Wait-Ticks ([int]$Matches[1]); continue }
                    $proc.StandardInput.WriteLine($cmd)
                    [void](Get-GameTime)
                    if ($cmd -match '\bforceload add\b') { Wait-Ticks 40 }
                }
            }
            if ($script:pendingRead) { [void]$script:pendingRead.Wait(5000); if ($script:pendingRead.IsCompleted -and $null -ne $script:pendingRead.Result) { [void]$testOut.AppendLine($script:pendingRead.Result) } }
        }
        $proc.StandardInput.WriteLine('stop')
        $rest = $testOut.ToString() + $proc.StandardOutput.ReadToEnd()
        if ($commandFiles) {
            foreach ($line in $rest -split "`n") {
                if ($line -match 'TEST (PASS|FAIL).*') { Write-Host $Matches[0].Trim(); if ($Matches[1] -eq 'FAIL') { $testFailed = $true } }
                elseif ($line -match 'Unknown or incomplete command|Incorrect argument|unexpected error') { Write-Host "TEST FAIL command: $($line.Trim())"; $testFailed = $true }
            }
        }
    }
    if (-not $proc.WaitForExit(60000)) { $proc.Kill($true) }

    # 5. Report.
    if (Test-Path crash-reports) { $crashesAfter = @(Get-ChildItem crash-reports).Count } else { $crashesAfter = 0 }
    # Forge writes levels as [thread/LEVEL], KubeJS as [LEVEL]; check both logs.
    # Known benign: IronsLib calls its patreon service over the internet and logs
    # an ERROR when that fails; it has no config switch and does not touch the pack.
    $benign = 'iron431-patreon-service/ERROR'
    # P13 L25: the Nether portal tests generate Nether chunks, and on some seeds
    # Tinkers' ichor geode (a vanilla geode feature) reaches one block past its
    # 3x3 chunk window; vanilla logs that as an ERROR and still places the rest.
    # Only that exact line from that feature is ignored.
    $benignFarChunk = 'Detected setBlock in a far chunk .*placed_feature / tconstruct:ichor_geode\]'
    # D-384: Fragmentum (Loot Journal's library, side both) bundles YACL 3.6.6,
    # whose mixin config lacks "minVersion"; Mixin logs that at ERROR and goes on.
    $benignYaclMixin = 'Mixin config yacl\.mixins\.json does not specify "minVersion" property'
    $errors = @(Select-String -Path logs\latest.log -Pattern '/(ERROR|FATAL)\]' -ErrorAction SilentlyContinue | Where-Object { $_.Line -notmatch [regex]::Escape($benign) -and $_.Line -notmatch $benignFarChunk -and $_.Line -notmatch $benignYaclMixin })
    $kjsErrors = @(Select-String -Path logs\kubejs\server.log -Pattern '\[(ERROR|FATAL)\]' -ErrorAction SilentlyContinue)
    foreach ($e in $errors + $kjsErrors) { Write-Host "  $($e.Line.Trim())" }
    if ($Bench) {
        # spark prints a header line and its numbers on the next line.
        Write-Host 'Bench:'
        # Startup: the process start to "Done", from the first and the Done log lines.
        $stamp = { param($l) if ($l -match '^\[[^ ]+ (\d+:\d+:\d+\.\d+)\]') { [TimeSpan]::Parse($Matches[1]) } }
        $first = & $stamp (Get-Content logs\latest.log -TotalCount 1)
        $doneAt = & $stamp ((Select-String -Path logs\latest.log -Pattern 'Done \([\d.]+s\)!' | Select-Object -First 1).Line)
        if ($first -and $doneAt) { Write-Host ('  startup to Done: {0:N1} s' -f ($doneAt - $first).TotalSeconds) }
        Select-String -Path logs\latest.log -Pattern '(archipelago|netherbiomes|endbiomes) (gen|mspt)|archipelago census |TPS from last|Tick durations|Memory usage|CPU usage' -Context 0, 1 |
            ForEach-Object {
                Write-Host ('  ' + ($_.Line -replace '^.*?\]: ', ''))
                if ($_.Line -match 'TPS from|Tick durations|Memory usage|CPU usage') { $_.Context.PostContext | ForEach-Object { Write-Host ('    ' + ($_ -replace '^.*?\]: ', '').Trim()) } }
            }
    }
    Write-Host "Minecraft $mc / Forge $forge"
    Write-Host ("Mods synced: {0}" -f @(Get-ChildItem mods -Filter *.jar).Count)
    Write-Host ("Started: {0} {1}" -f $done, $doneLine)
    Write-Host ("New crash reports: {0}" -f ($crashesAfter - $crashesBefore))
    Write-Host ("ERROR/FATAL lines in logs/latest.log: {0}" -f $errors.Count)
    Write-Host ("ERROR/FATAL lines in logs/kubejs/server.log: {0}" -f $kjsErrors.Count)
    if (-not $done -or $crashesAfter -gt $crashesBefore -or $testFailed -or $errors.Count -or $kjsErrors.Count) { exit 1 }
}
finally {
    Pop-Location
    $lock.ReleaseMutex()
}
