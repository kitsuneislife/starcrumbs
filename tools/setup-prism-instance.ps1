# Creates (or updates) a Prism Launcher instance for this pack.
# The instance syncs mods and configs on every launch through packwiz-installer.
#   pwsh tools/setup-prism-instance.ps1              dev instance "modpack-dev", reads this working tree (file:// URL)
#   pwsh tools/setup-prism-instance.ps1 -FromGitHub  play instance "Starcrumbs", reads main on GitHub (what friends get)
[CmdletBinding()]
param(
    [string]$InstanceName,
    [int]$MaxMemoryMB = 6144,
    [switch]$FromGitHub,
    [string]$PackUrl = 'https://raw.githubusercontent.com/kitsuneislife/starcrumbs/main/pack.toml'
)
if (-not $InstanceName) { $InstanceName = if ($FromGitHub) { 'Starcrumbs' } else { 'modpack-dev' } }
$ErrorActionPreference = 'Stop'

$repo = Split-Path -Parent $PSScriptRoot
$packToml = Join-Path $repo 'pack.toml'
$prismData = Join-Path $env:APPDATA 'PrismLauncher'
if (-not (Test-Path $prismData)) { throw "Prism Launcher data folder not found: $prismData" }

# Read the pinned versions from pack.toml so the instance always matches it.
$pack = Get-Content $packToml -Raw
$mc = [regex]::Match($pack, '(?m)^minecraft\s*=\s*"([^"]+)"').Groups[1].Value
$forge = [regex]::Match($pack, '(?m)^forge\s*=\s*"([^"]+)"').Groups[1].Value
$ver = [regex]::Match($pack, '(?m)^version\s*=\s*"([^"]+)"').Groups[1].Value
if (-not $mc -or -not $forge) { throw "Could not read minecraft/forge versions from $packToml" }
# Prism shows the display name; the folder keeps $InstanceName so re-runs update it in place.
$displayName = if ($FromGitHub) { "Starcrumbs $ver" } else { "Starcrumbs $ver (dev)" }

$inst = Join-Path $prismData "instances\$InstanceName"
$gameDir = Join-Path $inst 'minecraft'
New-Item -ItemType Directory -Force $gameDir | Out-Null

# Forge 1.20.1 needs Java 17: pin the newest installed Temurin 17 (re-run after Java updates).
$java = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -Filter 'jre-17*' -ErrorAction SilentlyContinue |
    Sort-Object Name -Descending | Select-Object -First 1
if (-not $java) { throw 'Temurin 17 not found: winget install EclipseAdoptium.Temurin.17.JRE' }
$javaw = (Join-Path $java.FullName 'bin\javaw.exe') -replace '\\', '/'

# Values are written in QSettings INI form: quoted, with inner quotes escaped.
$packUrl = if ($FromGitHub) { $PackUrl } else { 'file:///' + ($packToml -replace '\\', '/') }
# Client GC flags (D-506): one home in tools/client-jvm-args.txt.
$jvmArgs = (Get-Content (Join-Path $PSScriptRoot 'client-jvm-args.txt') | Where-Object { $_ -match '^\s*-' } | ForEach-Object { $_.Trim() }) -join ' '
@"
[General]
ConfigVersion=1.2
InstanceType=OneSix
name=$displayName
iconKey=starcrumbs
OverrideJavaLocation=true
JavaPath=$javaw
OverrideCommands=true
PreLaunchCommand="\"`$INST_JAVA\" -jar packwiz-installer-bootstrap.jar \"$packUrl\""
OverrideMemory=true
MinMemAlloc=2048
MaxMemAlloc=$MaxMemoryMB
OverrideJavaArgs=true
JvmArgs=$jvmArgs
"@ | Set-Content (Join-Path $inst 'instance.cfg') -Encoding utf8

@"
{
    "components": [
        { "uid": "net.minecraft", "version": "$mc", "important": true },
        { "uid": "net.minecraftforge", "version": "$forge" }
    ],
    "formatVersion": 1
}
"@ | Set-Content (Join-Path $inst 'mmc-pack.json') -Encoding utf8

# The Starcrumbs star as the instance icon (docs/knowledge/identity.md).
$icons = Join-Path $prismData 'icons'
New-Item -ItemType Directory -Force $icons | Out-Null
Copy-Item (Join-Path $repo 'config/fancymenu/assets/starcrumbs/icon_256.png') (Join-Path $icons 'starcrumbs.png') -Force

$bootstrap = Join-Path $gameDir 'packwiz-installer-bootstrap.jar'
if (-not (Test-Path $bootstrap)) {
    $url = 'https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar'
    Invoke-WebRequest $url -OutFile $bootstrap
}

Write-Host "Instance ready: $inst (Minecraft $mc, Forge $forge). Restart Prism if it was open."
