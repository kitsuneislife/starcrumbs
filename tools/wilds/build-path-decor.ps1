# Writes the roadside decorations of the wild paths (lote Q1, D-411,
# docs/knowledge/wilds-paths.md) as structure templates: every entry of
# tools/wilds/path-decor.jsonc becomes kubejs/data/starcrumbs/structures/paths/<name>.nbt,
# a gzipped NBT template (DataVersion 3465, Minecraft 1.20.1). Entries whose
# name starts with "$" are shared block entity data, not templates.
# Run after editing the spec, then `packwiz refresh`:
#   pwsh tools/wilds/build-path-decor.ps1
param(
  [string]$Spec = (Join-Path $PSScriptRoot 'path-decor.jsonc'),
  [string]$Out = (Join-Path $PSScriptRoot '../../kubejs/data/starcrumbs/structures/paths')
)
$ErrorActionPreference = 'Stop'
$DataVersion = 3465

# --- NBT writer (big-endian, named tags) ---
$script:buf = $null
function W-Byte([int]$v) { $script:buf.WriteByte([byte]($v -band 0xFF)) }
function W-Short([int]$v) { W-Byte ($v -shr 8); W-Byte $v }
function W-Int([int]$v) { W-Byte ($v -shr 24); W-Byte ($v -shr 16); W-Byte ($v -shr 8); W-Byte $v }
function W-Str([string]$s) { $b = [Text.Encoding]::UTF8.GetBytes($s); W-Short $b.Length; $script:buf.Write($b, 0, $b.Length) }
# A value is a tagged pair: @{ t = <tag id>; v = <payload> }; lists carry `et`, their element type.
function Tag($t, $v, $et = 0) { [pscustomobject]@{ t = $t; v = $v; et = $et } }
function W-Payload($tag) {
  switch ($tag.t) {
    1 { W-Byte $tag.v }
    3 { W-Int $tag.v }
    8 { W-Str $tag.v }
    9 { W-Byte $tag.et; W-Int @($tag.v).Count; foreach ($e in @($tag.v)) { W-Payload $e } }
    10 { foreach ($k in $tag.v.Keys) { W-Byte $tag.v[$k].t; W-Str $k; W-Payload $tag.v[$k] }; W-Byte 0 }
    default { throw "unsupported tag $($tag.t)" }
  }
}
function Compound([System.Collections.Specialized.OrderedDictionary]$map) { Tag 10 $map }
function IntList([int[]]$xs) { Tag 9 @($xs | ForEach-Object { Tag 3 $_ }) 3 }

# JSON block entity data to NBT, as the spec header describes.
function From-Json($value) {
  if ($value -is [bool]) { return Tag 1 ([int]$value) }
  if ($value -is [string]) { return Tag 8 $value }
  if ($value -is [int] -or $value -is [long]) { return Tag 3 ([int]$value) }
  if ($value -is [System.Collections.IList]) { return Tag 9 @($value | ForEach-Object { Tag 8 ([string]$_) }) 8 }
  $map = [ordered]@{}
  foreach ($p in $value.PSObject.Properties) { $map[$p.Name] = From-Json $p.Value }
  return Compound $map
}

# "minecraft:oak_fence[north=true]" to a palette compound.
function State-Tag([string]$state) {
  if ($state -notmatch '^([a-z0-9_.-]+:[a-z0-9_/.-]+)(?:\[(.*)\])?$') { throw "bad block state $state" }
  $map = [ordered]@{ Name = (Tag 8 $Matches[1]) }
  if ($Matches[2]) {
    $props = [ordered]@{}
    foreach ($kv in $Matches[2] -split ',') { $k, $v = $kv -split '=', 2; $props[$k.Trim()] = Tag 8 $v.Trim() }
    $map['Properties'] = Compound $props
  }
  Compound $map
}

$text = (Get-Content $Spec -Raw) -replace '(?m)^\s*//.*$', ''
$decor = $text | ConvertFrom-Json
New-Item -ItemType Directory -Force $Out | Out-Null
$written = 0
foreach ($entry in $decor.PSObject.Properties) {
  if ($entry.Name.StartsWith('$')) { continue }
  $t = $entry.Value
  $palette = [System.Collections.Generic.List[string]]::new()
  $blocks = foreach ($b in $t.blocks) {
    $state = [string]$b[0]
    $x, $y, $z = [int]$b[1], [int]$b[2], [int]$b[3]
    if ($x -ge $t.size[0] -or $y -ge $t.size[1] -or $z -ge $t.size[2] -or $y -lt 1) { throw "$($entry.Name): $state at $x $y $z is outside size or on layer 0" }
    if (-not $palette.Contains($state)) { $palette.Add($state) }
    $map = [ordered]@{ pos = (IntList @($x, $y, $z)); state = (Tag 3 $palette.IndexOf($state)) }
    if ($b.Count -gt 4) {
      $data = $b[4]
      if ($data -is [string]) { $data = $decor.($data); if (-not $data) { throw "$($entry.Name): unknown block entity $($b[4])" } }
      $map['nbt'] = From-Json $data
    }
    Compound $map
  }
  $root = Compound ([ordered]@{
    DataVersion = (Tag 3 $DataVersion)
    size = (IntList @($t.size))
    palette = (Tag 9 @($palette | ForEach-Object { State-Tag $_ }) 10)
    blocks = (Tag 9 @($blocks) 10)
    entities = (Tag 9 @() 0)
  })
  $script:buf = [IO.MemoryStream]::new()
  W-Byte 10; W-Str ''; W-Payload $root
  $file = Join-Path $Out "$($entry.Name).nbt"
  $fs = [IO.File]::Create($file)
  $gz = [IO.Compression.GZipStream]::new($fs, [IO.Compression.CompressionLevel]::Optimal)
  $bytes = $script:buf.ToArray(); $gz.Write($bytes, 0, $bytes.Length); $gz.Dispose(); $fs.Dispose()
  $written++
}
Write-Host "Wrote $written templates to $((Resolve-Path $Out).Path)"
