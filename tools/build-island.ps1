<#
.SYNOPSIS
  Builds a Skyblock Builder island template (.snbt) from a layered text design.
.DESCRIPTION
  Reads tools/islands/<Name>.txt ("legend <char> <block[state]> [{nbt}]" lines and
  "layer <y>" blocks of top-down rows) and writes a vanilla structure file in
  SNBT to config/skyblockbuilder/templates/<Name>.snbt. Leaf distances are
  computed from the logs so the tree does not decay.
  With -Js it writes kubejs/server_scripts/islands/<Name>.js instead: the same
  blocks as global.islandTemplates[<Name>] (size, then [x, y, z, block[state],
  nbt] in placement order, bottom up), for a script that places the template
  itself with /setblock (the Wilds lighthouses, D-390).
.EXAMPLE
  pwsh tools/build-island.ps1 -Name spark
.EXAMPLE
  pwsh tools/build-island.ps1 -Name lighthouse -Js
#>
param([Parameter(Mandatory)][string]$Name, [switch]$Js)
$ErrorActionPreference = 'Stop'

$root = Split-Path $PSScriptRoot -Parent
$src = Join-Path $PSScriptRoot "islands/$Name.txt"
$out = Join-Path $root "config/skyblockbuilder/templates/$Name.snbt"
$dataVersion = 3465  # Minecraft 1.20.1

$legend = [hashtable]::new([StringComparer]::Ordinal)  # "s" and "S" are different blocks
$blockNbt = [hashtable]::new([StringComparer]::Ordinal)  # optional block entity data per char
$layers = @{}  # int keys; an [ordered] dictionary would index by position
$current = $null
foreach ($line in Get-Content $src) {
  if ($line -match '^\s*#' -or $line -match '^\s*$') { continue }
  if ($line -match '^legend (\S) (\S+)(?: (\{.*\}))?$') {
    $legend[[string]$Matches[1]] = $Matches[2]
    if ($Matches[3]) { $blockNbt[[string]$Matches[1]] = $Matches[3] }
    continue
  }
  if ($line -match '^layer (\d+)$') { $current = [int]$Matches[1]; $layers[$current] = @(); continue }
  if ($null -eq $current) { throw "Row before any layer: $line" }
  $layers[$current] += $line
}

$sizeY = ($layers.Keys | Measure-Object -Maximum).Maximum + 1
$sizeZ = ($layers.Values | ForEach-Object { $_.Count } | Measure-Object -Maximum).Maximum
$sizeX = ($layers.Values | ForEach-Object { $_ } | ForEach-Object { $_.Length } | Measure-Object -Maximum).Maximum

# grid[x,y,z] -> legend char
$grid = @{}
foreach ($y in ($layers.Keys | Sort-Object)) {
  $rows = $layers[$y]
  for ($z = 0; $z -lt $rows.Count; $z++) {
    for ($x = 0; $x -lt $rows[$z].Length; $x++) {
      $c = [string]$rows[$z][$x]
      if ($c -eq '.') { continue }
      if (-not $legend.ContainsKey($c)) { throw "Unknown block '$c' at layer $y row $z col $x" }
      $grid["$x,$y,$z"] = $c
    }
  }
}

function Test-Log([string]$c) { $legend[$c] -match '_log\b|_wood\b' }
function Test-Leaf([string]$c) { $legend[$c] -match '_leaves\b' }

# Breadth-first leaf distance from logs (1..7), as vanilla computes it.
$dist = @{}
$queue = [System.Collections.Generic.Queue[string]]::new()
foreach ($k in $grid.Keys) { if (Test-Log $grid[$k]) { $dist[$k] = 0; $queue.Enqueue($k) } }
$dirs = @(@(1,0,0), @(-1,0,0), @(0,1,0), @(0,-1,0), @(0,0,1), @(0,0,-1))
while ($queue.Count -gt 0) {
  $k = $queue.Dequeue(); $p = $k.Split(',') | ForEach-Object { [int]$_ }
  if ($dist[$k] -ge 7) { continue }
  foreach ($d in $dirs) {
    $n = "$($p[0]+$d[0]),$($p[1]+$d[1]),$($p[2]+$d[2])"
    if ($grid.ContainsKey($n) -and (Test-Leaf $grid[$n]) -and -not $dist.ContainsKey($n)) {
      $dist[$n] = $dist[$k] + 1; $queue.Enqueue($n)
    }
  }
}

# Skyblock Builder reads .snbt through NbtUtils.snbtToStructure, which expects the
# vanilla text format (the one /test export writes): a palette of packed state
# strings "name{prop:value,...}" and a "data" list whose state is that string.
# The binary-style form (palette of {Name,Properties}, "blocks" with indices)
# loads as an empty template, which left the hub and the islands empty (P13-L24-T1).
function ConvertTo-PackedState([string]$spec) {
  if ($spec -notmatch '^([^\[]+)(?:\[(.*)\])?$') { throw "Bad block spec $spec" }
  $name = $Matches[1]; $props = $Matches[2]
  if (-not $props) { return $name }
  $pairs = $props.Split(',') | ForEach-Object { $kv = $_.Split('='); "$($kv[0]):$($kv[1])" } | Sort-Object
  return "$name{$($pairs -join ',')}"
}

$palette = [System.Collections.Generic.List[string]]::new()
$paletteIndex = @{}
$blocks = [System.Collections.Generic.List[string]]::new()
foreach ($k in ($grid.Keys | Sort-Object { $p = $_.Split(','); [int]$p[1] * 1e6 + [int]$p[2] * 1e3 + [int]$p[0] })) {
  $spec = $legend[$grid[$k]]
  if (Test-Leaf $grid[$k]) {
    $d = if ($dist.ContainsKey($k)) { [Math]::Min($dist[$k], 7) } else { 7 }
    if ($d -ge 7) { Write-Warning "Leaf at $k is too far from a log and will decay" }
    $spec = $spec -replace '\[', "[distance=$d,"
  }
  $state = ConvertTo-PackedState $spec
  if (-not $paletteIndex.ContainsKey($state)) { $paletteIndex[$state] = $palette.Count; $palette.Add("`"$state`"") }
  $nbt = if ($blockNbt.ContainsKey($grid[$k])) { ",nbt:$($blockNbt[$grid[$k]])" } else { '' }
  $blocks.Add("{pos:[$k],state:`"$state`"$nbt}")
}

if ($Js) {
  # The bracket form ("id[k=v]") is what /setblock reads; the order is the one
  # above (bottom up), so a block is placed after the block it rests on.
  $entries = foreach ($k in ($grid.Keys | Sort-Object { $p = $_.Split(','); [int]$p[1] * 1e6 + [int]$p[2] * 1e3 + [int]$p[0] })) {
    $spec = $legend[$grid[$k]]
    if (Test-Leaf $grid[$k]) {
      $d = if ($dist.ContainsKey($k)) { [Math]::Min($dist[$k], 7) } else { 7 }
      $spec = $spec -replace '\[', "[distance=$d,"
    }
    $p = $k.Split(',') | ForEach-Object { [int]$_ }
    $nbt = if ($blockNbt.ContainsKey($grid[$k])) { $blockNbt[$grid[$k]] } else { '' }
    , @($p[0], $p[1], $p[2], $spec, $nbt)
  }
  $json = [ordered]@{ size = @([int]$sizeX, [int]$sizeY, [int]$sizeZ); blocks = @($entries) } | ConvertTo-Json -Compress -Depth 5
  $jsOut = Join-Path $root "kubejs/server_scripts/islands/$Name.js"
  $jsText = "// Generated by tools/build-island.ps1 -Name $Name -Js from tools/islands/$Name.txt; do not edit.`n" +
    "global.islandTemplates = global.islandTemplates || {}`n" +
    "global.islandTemplates['$Name'] = $json`n"
  New-Item -ItemType Directory -Force (Split-Path $jsOut) | Out-Null
  [IO.File]::WriteAllText($jsOut, $jsText)
  Write-Output "Wrote $jsOut ($sizeX x $sizeY x $sizeZ, $(@($entries).Count) blocks)"
  return
}

$snbt = @"
{
  DataVersion: $dataVersion,
  size: [$sizeX, $sizeY, $sizeZ],
  palette: [
    $($palette -join ",`n    ")
  ],
  data: [
    $($blocks -join ",`n    ")
  ],
  entities: []
}
"@
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
[IO.File]::WriteAllText($out, $snbt.Replace("`r`n", "`n") + "`n")
Write-Output "Wrote $out ($sizeX x $sizeY x $sizeZ, $($blocks.Count) blocks, $($palette.Count) states)"
