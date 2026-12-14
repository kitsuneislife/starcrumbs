<#
.SYNOPSIS
  Renders a /worldmap sample (kubejs/server_scripts/world_map.js) to a PNG.
.DESCRIPTION
  Reads run/server/local/worldmap-<Name>.json and draws one cell per sample:
  void is a sky gradient, land is coloured by biome (or by top block for a
  "blocks" sample: water, leaves, sand) and shaded by height, so high islands
  read lighter than low ones. A thin red circle marks the Commons edge
  (1000 blocks from 0,0) when it crosses the area. Windows only (System.Drawing).
  A "structures" sample (/worldmap structures, W1 in wilds-structures.md) also
  gets one glyph per structure start, coloured and shaped by its structure set
  (its family), a small grey ring for every candidate that failed on land
  (biome or terrain), and a legend panel on the right with the density, the
  count per family and the count per structure.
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
$hasStructures = $null -ne $map.structures
$legendW = if ($hasStructures) { 420 } else { 0 }
$bmp = [System.Drawing.Bitmap]::new($m * $Pixel + $legendW, [Math]::Max($n * $Pixel, $(if ($hasStructures) { 900 } else { 0 })))
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(24, 26, 34))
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

if ($hasStructures) {
  # Families: one per structure set, in legend order; anything else is "other".
  $families = [ordered]@{
    'integrated_villages:regular_villages' = @('Villages', '#ffd23f', 'square')
    'integrated_villages:air_villages'     = @('Airship villages', '#5ce1e6', 'triangle')
    'idas:idas_common'                     = @('IDAS buildings', '#ff5c5c', 'circle')
    'idas:idas_small'                      = @('IDAS small sites', '#ff9f43', 'dot')
    'idas:idas_rare'                       = @('IDAS rare', '#e056fd', 'diamond')
    'supplementaries:way_signs'            = @('Way signs', '#ffffff', 'cross')
    'other'                                = @('Other', '#b0b0b0', 'cross')
  }
  function Get-Family([string]$set) { if ($families.Contains($set)) { $set } else { 'other' } }
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  function Draw-Glyph($gr, [string]$shape, [System.Drawing.Color]$col, [float]$x, [float]$y, [float]$r) {
    $fill = [System.Drawing.SolidBrush]::new($col)
    $edge = [System.Drawing.Pen]::new([System.Drawing.Color]::Black, 1.4)
    switch ($shape) {
      'square' { $gr.FillRectangle($fill, $x - $r, $y - $r, 2 * $r, 2 * $r); $gr.DrawRectangle($edge, $x - $r, $y - $r, 2 * $r, 2 * $r) }
      'triangle' { $p = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new($x, $y - $r - 1), [System.Drawing.PointF]::new($x + $r + 1, $y + $r), [System.Drawing.PointF]::new($x - $r - 1, $y + $r)); $gr.FillPolygon($fill, $p); $gr.DrawPolygon($edge, $p) }
      'diamond' { $p = [System.Drawing.PointF[]]@([System.Drawing.PointF]::new($x, $y - $r - 1), [System.Drawing.PointF]::new($x + $r + 1, $y), [System.Drawing.PointF]::new($x, $y + $r + 1), [System.Drawing.PointF]::new($x - $r - 1, $y)); $gr.FillPolygon($fill, $p); $gr.DrawPolygon($edge, $p) }
      'dot' { $gr.FillEllipse($fill, $x - $r + 1, $y - $r + 1, 2 * $r - 2, 2 * $r - 2); $gr.DrawEllipse($edge, $x - $r + 1, $y - $r + 1, 2 * $r - 2, 2 * $r - 2) }
      'cross' { $pc = [System.Drawing.Pen]::new($col, 2.2); $gr.DrawLine($pc, $x - $r, $y - $r, $x + $r, $y + $r); $gr.DrawLine($pc, $x - $r, $y + $r, $x + $r, $y - $r); $pc.Dispose() }
      default { $gr.FillEllipse($fill, $x - $r, $y - $r, 2 * $r, 2 * $r); $gr.DrawEllipse($edge, $x - $r, $y - $r, 2 * $r, 2 * $r) }
    }
    $fill.Dispose(); $edge.Dispose()
  }
  $glyphR = [float][Math]::Max(3.5, [Math]::Min(7, 5000.0 / $map.size * 1.2))
  # Candidates refused on land: a thin grey ring (void misses are not drawn).
  $ring = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(150, 20, 20, 20), 1.2)
  foreach ($miss in $map.misses) {
    if ($miss[1] -eq 'void') { continue }
    $mx = ([double]$miss[2] - $map.x0) * $scale; $mz = ([double]$miss[3] - $map.z0) * $scale
    $g.DrawEllipse($ring, [float]($mx - $glyphR + 1), [float]($mz - $glyphR + 1), [float](2 * $glyphR - 2), [float](2 * $glyphR - 2))
  }
  $famCount = @{}
  foreach ($s in $map.structures) {
    $fam = Get-Family $s[1]; $famCount[$fam] = 1 + [int]$famCount[$fam]
    $f = $families[$fam]
    $sx = ([double]$s[2] - $map.x0) * $scale; $sz = ([double]$s[4] - $map.z0) * $scale
    Draw-Glyph $g $f[2] ([System.Drawing.ColorTranslator]::FromHtml($f[1])) ([float]$sx) ([float]$sz) $glyphR
  }
  # Legend panel.
  $lx = $m * $Pixel
  $bg = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(24, 26, 34))
  $g.FillRectangle($bg, $lx, 0, $legendW, $bmp.Height); $bg.Dispose()
  $white = [System.Drawing.Brushes]::White; $grey = [System.Drawing.Brushes]::Silver
  $fontB = [System.Drawing.Font]::new('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
  $font = [System.Drawing.Font]::new('Segoe UI', 10)
  $small = [System.Drawing.Font]::new('Segoe UI', 8.5)
  $st = $map.stats
  $y = 12
  $g.DrawString("Structures, $($map.size) x $($map.size) from $($map.x0), $($map.z0)", $fontB, $white, $lx + 12, $y); $y += 26
  $g.DrawString([string]::Format([Globalization.CultureInfo]::InvariantCulture, "{0} starts, {1}/km2, {2} distinct, nearest {3} blocks", $st.starts, $st.per_km2, $st.distinct, $st.nearest_mean), $font, $white, $lx + 12, $y); $y += 20
  $voidN = 0; $landN = 0
  foreach ($p in $map.sets.PSObject.Properties) { $voidN += $p.Value.void; $landN += $p.Value.biome + $p.Value.terrain }
  $g.DrawString(("{0} candidates: {1} over void, {2} refused on land (rings)" -f ($st.starts + $voidN + $landN), $voidN, $landN), $small, $grey, $lx + 12, $y); $y += 26
  foreach ($k in $families.Keys) {
    if (-not $famCount[$k]) { continue }
    $f = $families[$k]
    Draw-Glyph $g $f[2] ([System.Drawing.ColorTranslator]::FromHtml($f[1])) ([float]($lx + 22)) ([float]($y + 9)) 6
    $g.DrawString("$($f[0]): $($famCount[$k])", $font, $white, $lx + 36, $y); $y += 22
  }
  $y += 8
  $by = $st.by_structure.PSObject.Properties | Sort-Object { -[int]$_.Value }, Name
  foreach ($p in $by) {
    if ($y -gt $bmp.Height - 16) { $g.DrawString('...', $small, $grey, $lx + 12, $y); break }
    $g.DrawString(("{0,3}  {1}" -f $p.Value, $p.Name), $small, $grey, $lx + 12, $y); $y += 15
  }
  $fontB.Dispose(); $font.Dispose(); $small.Dispose(); $ring.Dispose()
}
$g.Dispose()
New-Item -ItemType Directory -Force (Split-Path $Out) | Out-Null
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Output "Wrote $Out ($($m)x$($n) samples, step $($map.step), mode $($map.mode))"
