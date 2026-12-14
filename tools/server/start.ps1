# Starcrumbs dedicated server on Windows (docs/knowledge/performance.md, "Server profile").
# Run from the server folder, where the Forge 1.20.1-47.4.29 server is installed,
# packwiz-installer-bootstrap.jar sits and user_jvm_args.txt is the pack's copy.
# Syncs the server-side mods and configs from main, then starts Forge.
param([string]$PackUrl = 'https://raw.githubusercontent.com/kitsuneislife/starcrumbs/main/pack.toml')
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
java -jar packwiz-installer-bootstrap.jar -g -s server $PackUrl
if ($LASTEXITCODE -ne 0) { throw 'packwiz sync failed' }
java '@user_jvm_args.txt' '@libraries/net/minecraftforge/forge/1.20.1-47.4.29/win_args.txt' nogui
