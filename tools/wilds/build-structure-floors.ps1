# Keeps the Wilds structures on the islands (P13-L29, D-295,
# docs/knowledge/wilds-structures.md "Island floors").
# Over the void the surface heightmap is the empty world floor, so a surface
# structure whose start column is void was placed at y -64, under the islands
# (11 of 20 starts in a 2000-block square). Integrated API's structures take
# `min_y_allowed`: with `terrain_height_radius_check` it rejects a start when
# any sampled column is below it. This script copies every kept surface
# structure of Integrated Villages and IDAS into kubejs/data with
#   "min_y_allowed": 40   (the lowest floating rock, world-terrain.md)
#   "terrain_height_radius_check": 1   when the structure had none
# and floats the airship village at a fixed height instead of 100 blocks
# above a surface that may be the floor.
# Q2 (D-480): the mods' checks were tuned for continents. A radius of 2 or 3
# chunks asks for a 5x5 or 7x7 chunk square of land within 20 blocks of
# height, which a floating island rarely has (1 village start in 157 land
# and void candidates over 16 km2). Every check radius is capped at
#   -MaxRadius 1   (3x3 chunks, 48 blocks)
# and every allowed height range is at least
#   -MinRange 16   (IDAS shipped 10, which refused a third of land starts)
# A structure L26 already overrides in kubejs/data is edited in place, so its
# own changes stay. Structures listed in #integrated_api:disabled_structures
# are skipped. Run after a mod update:
#   pwsh tools/wilds/build-structure-floors.ps1 [-Mods run/server/mods]
# then `packwiz refresh` and the smoke test with -Tests (`/archipelago census`
# shows the starts left under y 40).
param(
  [string]$Mods = (Join-Path $PSScriptRoot '../../run/server/mods'),
  [int]$MinY = 40,
  [int]$AirshipY = 190,
  [int]$MaxRadius = 1,
  [int]$MinRange = 16
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$data = Join-Path $root 'kubejs/data'
$disabledFile = Join-Path $data 'integrated_api/tags/worldgen/structure/disabled_structures.json'
$disabled = @((Get-Content $disabledFile -Raw | ConvertFrom-Json).values | ForEach-Object { if ($_ -is [string]) { $_ } else { $_.id } })

$jars = @{ idas = 'idas_forge-*.jar'; integrated_villages = 'integrated_villages-*.jar' }
$written = 0; $skipped = 0
foreach ($ns in $jars.Keys) {
  $jar = Get-ChildItem $Mods -Filter $jars[$ns] | Select-Object -First 1
  if (-not $jar) { throw "no $($jars[$ns]) in $Mods (run the smoke test once to install the mods)" }
  $zip = [IO.Compression.ZipFile]::OpenRead($jar.FullName)
  try {
    foreach ($e in $zip.Entries) {
      if ($e.FullName -notmatch "^data/$ns/worldgen/structure/(.+)\.json$") { continue }
      $path = $Matches[1]; $id = "${ns}:$path"
      $target = Join-Path $data "$ns/worldgen/structure/$path.json"
      if (Test-Path $target) { $text = Get-Content $target -Raw }
      else { $r = [IO.StreamReader]::new($e.Open()); $text = $r.ReadToEnd(); $r.Close() }
      $s = $text | ConvertFrom-Json
      $airship = $id -eq 'integrated_villages:airship_village'
      if ($disabled -contains $id -or $s.step -ne 'surface_structures' -or $s.type -notlike 'integrated_api:*' -or (-not $s.project_start_to_heightmap -and -not $airship)) { $skipped++; continue }
      if ($airship) {
        # Always in the sky, above the island tops (110 to 157 typical).
        $s.PSObject.Properties.Remove('project_start_to_heightmap')
        $s.start_height = [ordered]@{ absolute = $AirshipY }
      } else {
        if (-not $s.terrain_height_radius_check) { $s | Add-Member -NotePropertyName terrain_height_radius_check -NotePropertyValue 1 }
        $s | Add-Member -Force -NotePropertyName min_y_allowed -NotePropertyValue $MinY
        foreach ($k in 'terrain_height_radius_check', 'valid_biome_radius_check') {
          if ($s.$k -gt $MaxRadius) { $s.$k = $MaxRadius }
        }
        if ($s.allowed_terrain_height_range -and $s.allowed_terrain_height_range -lt $MinRange) { $s.allowed_terrain_height_range = $MinRange }
      }
      New-Item -ItemType Directory -Force (Split-Path $target) | Out-Null
      [IO.File]::WriteAllText($target, (($s | ConvertTo-Json -Depth 64) -replace "`r`n", "`n") + "`n", [Text.UTF8Encoding]::new($false))
      $written++
    }
  } finally { $zip.Dispose() }
}
"build-structure-floors: $written structures written, $skipped skipped (disabled, not surface or not Integrated API)"
