<#
.SYNOPSIS
  Renders a /worldmap sample (kubejs/server_scripts/world_map.js) to a PNG.
.DESCRIPTION
  Reads run/server/local/worldmap-<Name>.json and draws one cell per sample:
  void is a sky gradient, land is coloured by biome (or by top block for a
  "blocks" sample: water, leaves, sand) and shaded by height, so high islands
  read lighter than low ones. A thin red circle marks the Commons edge
  (1000 blocks from 0,0) when it crosses the area. Windows only (System.Drawing).
.EXAMPLE
  pwsh tools/world/render-map.ps1 -Name wilds -Out docs/knowledge/img/l24-wilds.png
#>
param(
  [Parameter(Mandatory)][string]$Name,
  [string]$Out,
  [int]$Pixel = 2,
  [int]$CommonsRadius = 1000
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$repo = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$src = Join-Path $repo "run/server/local/worldmap-$Name.json"
if (-not (Test-Path $src)) { throw "No sample at ${src}: run /worldmap noise|blocks $Name ... on the test server first" }
if (-not $Out) { $Out = Join-Path $repo "run/worldmap-$Name.png" }
$map = Get-Content $src -Raw | ConvertFrom-Json

# Biome colours: families by name, so modded biomes get a sensible colour too.
function Get-BiomeColor([string]$id) {
  $rules = @(
    @('open_sky', '#9ec4ff'), @('cherry', '#f2a7c8'), @('flower|meadow|lavender|poppy|blooming', '#c9d86a'),
    @('mushroom|fungal|mycotoxic', '#9a7aa6'), @('magnolia|orchard', '#e6b8d0'), @('maple|autumn', '#d07a2c'),
    @('redwood|old_growth|mega', '#3f6b2e'), @('dark_forest|black|dead', '#2d4a24'), @('birch', '#8fb35a'),
    @('jungle|bamboo|rainforest', '#2f8f2f'), @('swamp|marsh|fen|bayou|mangrove', '#4f6b3a'),
    @('desert|dune|outback', '#e3d39a'), @('badlands|mesa|canyon', '#c46a3a'), @('savanna|baobab|prairie|steppe', '#b8b35a'),
    @('snow|frozen|ice|glacier|grove|peaks|slopes|tundra|alpine', '#e8f0f4'), @('taiga|pine|boreal|spruce', '#4d7a55'),
    @('beach|shore', '#eadfa8'), @('river|lake|ocean', '#3f76e4'), @('stony|rocky|windswept|cliff', '#8a8a8a'),
    @('forest|wood|grove', '#4f8f3a'), @('plains|field|meadow|pasture|shrub', '#8db360')
  )
  foreach ($r in $rules) { if ($id -match $r[0]) { return [System.Drawing.ColorTranslator]::FromHtml($r[1]) } }
  $h = [Math]::Abs($id.GetHashCode())
  return [System.Drawing.Color]::FromArgb(80 + $h % 120, 120 + ($h -shr 8) % 100, 60 + ($h -shr 16) % 80)
}
function Get-BlockColor([string]$id) {
  switch -Regex ($id) {
    'water' { return [System.Drawing.ColorTranslator]::FromHtml('#2f6fe0') }
    'leaves' { return [System.Drawing.ColorTranslator]::FromHtml('#3d7a2a') }
    'log|wood' { return [System.Drawing.ColorTranslator]::FromHtml('#6b5232') }
    'sand' { return [System.Drawing.ColorTranslator]::FromHtml('#e3d39a') }
    'snow|ice' { return [System.Drawing.ColorTranslator]::FromHtml('#f4f8fb') }
    'stone|andesite|gravel|cobble' { return [System.Drawing.ColorTranslator]::FromHtml('#8a8a8a') }
    'flower|tulip|poppy|dandelion|orchid|allium|daisy|cornflower|lily|rose|peony|lilac' { return [System.Drawing.ColorTranslator]::FromHtml('#d9a1d0') }
  }
  return $null
}
function Set-Shade([System.Drawing.Color]$c, [double]$f) {
  $k = { param($v) [int][Math]::Max(0, [Math]::Min(255, $v * $f)) }
  return [System.Drawing.Color]::FromArgb((& $k $c.R), (& $k $c.G), (& $k $c.B))
}

$rows = $map.rows
$n = $rows.Count; $m = $rows[0].Count
$bmp = [System.Drawing.Bitmap]::new($m * $Pixel, $n * $Pixel)
$g = [System.Drawing.Graphics]::FromImage($bmp)
for ($j = 0; $j -lt $n; $j++) {
  for ($i = 0; $i -lt $m; $i++) {
    $s = $rows[$j][$i]
    $y = [int]$s[0]; $biome = $map.biomes[[int]$s[1]]; $block = $map.blocks[[int]$s[2]]
    if ($block -eq 'minecraft:air') {
      $c = [System.Drawing.Color]::FromArgb(24, 40 + [int](40 * $j / $n), 92)
    } else {
      $base = $null
      if ($map.mode -eq 'blocks') { $base = Get-BlockColor $block }
      if (-not $base) { $base = Get-BiomeColor $biome }
      $c = Set-Shade $base (0.55 + 0.6 * [Math]::Max(0, [Math]::Min(1, ($y - 40) / 200.0)))
    }
    $brush = [System.Drawing.SolidBrush]::new($c)
    $g.FillRectangle($brush, $i * $Pixel, $j * $Pixel, $Pixel, $Pixel)
    $brush.Dispose()
  }
}
# Commons edge: the circle of radius $CommonsRadius around 0,0, in pixels.
$scale = $Pixel / [double]$map.step
$pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(200, 230, 60, 60), 1)
$cx = (0 - $map.x0) * $scale; $cz = (0 - $map.z0) * $scale; $rr = $CommonsRadius * $scale
$g.DrawEllipse($pen, [float]($cx - $rr), [float]($cz - $rr), [float](2 * $rr), [float](2 * $rr))
$g.Dispose()
New-Item -ItemType Directory -Force (Split-Path $Out) | Out-Null
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Output "Wrote $Out ($($m)x$($n) samples, step $($map.step), mode $($map.mode))"
