<#
.SYNOPSIS
  Builds Starcrumbs.zip, a Prism Launcher instance that installs and updates
  the pack from GitHub on every launch.
.DESCRIPTION
  The zip holds only the launcher setup: instance.cfg (Forge versions from
  pack.toml, 6 GB, a pre-launch command), the star icon and
  packwiz-installer-bootstrap.jar (MIT). Mods and configs are never inside:
  packwiz-installer downloads them from the pack.toml on main before each
  launch, so a push to main reaches every player the next time they play.
  Import it in Prism with Add Instance > Import. The release workflow
  (.github/workflows/release.yml) attaches it to every v* tag.
.EXAMPLE
  pwsh tools/build-prism-zip.ps1 -Out dist/Starcrumbs.zip
#>
param(
  [string]$Out,
  [string]$PackUrl = 'https://raw.githubusercontent.com/kitsuneislife/starcrumbs/main/pack.toml',
  [int]$MaxMemoryMB = 6144
)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
if (-not $Out) { $Out = Join-Path $repo 'dist/Starcrumbs.zip' }

$pack = Get-Content (Join-Path $repo 'pack.toml') -Raw
$mc = [regex]::Match($pack, '(?m)^minecraft\s*=\s*"([^"]+)"').Groups[1].Value
$forge = [regex]::Match($pack, '(?m)^forge\s*=\s*"([^"]+)"').Groups[1].Value
$ver = [regex]::Match($pack, '(?m)^version\s*=\s*"([^"]+)"').Groups[1].Value
if (-not $mc -or -not $forge -or -not $ver) { throw 'Could not read minecraft/forge/pack versions from pack.toml' }

$stage = Join-Path ([IO.Path]::GetTempPath()) ("starcrumbs-zip-" + [guid]::NewGuid())
$game = Join-Path $stage 'minecraft'
New-Item -ItemType Directory -Force $game | Out-Null
try {
  # Client GC flags (D-506): one home in tools/client-jvm-args.txt.
  $jvmArgs = (Get-Content (Join-Path $PSScriptRoot 'client-jvm-args.txt') | Where-Object { $_ -match '^\s*-' } | ForEach-Object { $_.Trim() }) -join ' '
  # No Java path: Prism picks (or downloads) a Java 17 itself.
  @"
[General]
ConfigVersion=1.2
InstanceType=OneSix
name=Starcrumbs $ver
iconKey=starcrumbs
OverrideCommands=true
PreLaunchCommand="\"`$INST_JAVA\" -jar packwiz-installer-bootstrap.jar \"$PackUrl\""
OverrideMemory=true
MinMemAlloc=2048
MaxMemAlloc=$MaxMemoryMB
OverrideJavaArgs=true
JvmArgs=$jvmArgs
"@ | Set-Content (Join-Path $stage 'instance.cfg') -Encoding utf8

  @"
{
    "components": [
        { "uid": "net.minecraft", "version": "$mc", "important": true },
        { "uid": "net.minecraftforge", "version": "$forge" }
    ],
    "formatVersion": 1
}
"@ | Set-Content (Join-Path $stage 'mmc-pack.json') -Encoding utf8

  # Prism imports <iconKey>.png from the instance root as its icon.
  Copy-Item (Join-Path $repo 'config/fancymenu/assets/starcrumbs/icon_256.png') (Join-Path $stage 'starcrumbs.png')

  $url = 'https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar'
  Invoke-WebRequest $url -OutFile (Join-Path $game 'packwiz-installer-bootstrap.jar')

  New-Item -ItemType Directory -Force (Split-Path $Out -Parent) | Out-Null
  if (Test-Path $Out) { Remove-Item $Out }
  Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $Out
  Write-Host "Prism instance: $Out (Minecraft $mc, Forge $forge, pack $PackUrl)"
} finally {
  Remove-Item -Recurse -Force $stage
}
