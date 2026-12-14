# Checks config/tooltipoverhaul/custom_frames.json the way Tooltip Overhaul 2.2.0
# loads it, then reports which items of the pack get a frame (D-421).
#
# Usage: pwsh tools/audit/tooltip_frames.ps1 [-List] [-Family <frame id>]
#   Needs run/server/kubejs/probe/items.json from `pwsh tools/smoke-server.ps1 -Dump`
#   for the coverage part; the checks run without it.
#   -List prints every unframed item that is not a plain block or spawn egg, by namespace.
#   -Family prints the items one frame wins.
#
# Checks (each one makes the mod skip that frame, with only a log line):
#   every `extends` names a template, without cycles; effectSettings values sit
#   in EffectParameter's ranges (integers where it wants them), speed <= 10,
#   density <= 5, colors are three #RRGGBB; rarities are names; nbt rules read
#   "path", "path=value" or "path!=value".
# Matching follows CustomFrameManager.findMatch: highest priority wins, then the
# most specific selector (item 4, tag 3, namespace 2, rarity 1), then file order.
# A frame with conditions (nbt, enchanted, durability, name) never matches the
# plain stacks counted here, as in game for an item without that NBT.
# A frame with no style keys (only selectors) is the "plain" carve-out: its
# items keep the global look, so they count as unframed.
[CmdletBinding()]
param([switch]$List, [string]$Family)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$doc = Get-Content (Join-Path $repo 'config/tooltipoverhaul/custom_frames.json') -Raw | ConvertFrom-Json -AsHashtable

# EffectParameter (1.20.1-4/rewrite, 2.2.0): key = min, max, integer.
$params = @{
    size = 0.25, 3, $false; thickness = 0.25, 3, $false; glow = 0, 3, $false; variation = 0, 100, $true
    saturation = 0, 2, $false; trailLength = 0, 3, $false; turbulence = 0, 3, $false; travel = 0, 2, $false
    stretch = 0.25, 3, $false; rotationSpeed = 0, 4, $false; twinkleSpeed = 0, 4, $false; twinkleDepth = 0, 1, $false
    orbitRadius = 0.25, 1.5, $false; armCount = 1, 8, $true; twist = 0, 3, $false; expansion = 0.25, 2, $false
    waveCount = 1, 5, $true; waveSpacing = 0.5, 3, $false; originX = 0, 1, $false; originY = 0, 1, $false
    starPoints = 3, 12, $true; burstDuration = 0.25, 3, $false; fieldScale = 0.5, 2.5, $false
    distortion = 0, 3, $false; sharpness = 0.25, 2, $false; curtainHeight = 0.25, 3, $false
    bandWidth = 0.25, 3, $false; slant = 0, 2, $false; dutyCycle = 0.1, 1, $false; arcLength = 0.2, 1.7, $false
    glyphSize = 0.25, 3, $false; direction = 0, 360, $false; forks = 0, 5, $true
    speed = 0, 10, $false; density = 0, 5, $false; intensity = 0, 1, $false
}
$selectors = 'items', 'tags', 'namespace', 'rarity', 'rarities', 'priority'
$conditionKeys = 'durabilityMin', 'durabilityMax', 'enchanted', 'hasCustomName', 'customName', 'enchantments', 'nbt'
$selectorKeys = 'id', 'priority', 'extends', 'items', 'tags', 'namespace', 'rarity', 'rarities'
$problems = [System.Collections.Generic.List[string]]::new()

# Merges copy nested tables, so resolving a frame never changes the
# template it extends (shared tables corrupted later frames).
function Copy-Table($t) {
    $c = @{}
    foreach ($k in @($t.Keys)) { $c[$k] = if ($t[$k] -is [hashtable]) { Copy-Table $t[$k] } else { $t[$k] } }
    return $c
}
function Merge-Style($target, $source) {
    foreach ($k in @($source.Keys)) {
        if ($target[$k] -is [hashtable] -and $source[$k] -is [hashtable]) { Merge-Style $target[$k] $source[$k] }
        elseif ($source[$k] -is [hashtable]) { $target[$k] = Copy-Table $source[$k] }
        else { $target[$k] = $source[$k] }
    }
}
function Resolve-Frame($entry, $seen) {
    $out = @{}
    if ($entry.ContainsKey('extends')) {
        $name = $entry.extends
        if ($seen -contains $name -or $seen.Count -gt 16) { throw "template cycle: $($seen -join ' -> ') -> $name" }
        if (-not $doc.templates.ContainsKey($name)) { throw "unknown template: $name" }
        $parent = Resolve-Frame $doc.templates[$name] (@($seen) + $name)
        foreach ($k in @($parent.Keys)) { if ($selectors -notcontains $k) { $out[$k] = if ($parent[$k] -is [hashtable]) { Copy-Table $parent[$k] } else { $parent[$k] } } }
    }
    $own = @{}; foreach ($k in $entry.Keys) { if ($k -ne 'extends') { $own[$k] = $entry[$k] } }
    Merge-Style $out $own
    return $out
}

$frames = @()
$i = 0
foreach ($entry in $doc.frames) {
    $id = if ($entry.id) { $entry.id } else { "#$i" }
    try {
        $f = Resolve-Frame $entry @()
        foreach ($eff in @($f.effectSettings.Keys | Where-Object { $_ })) {
            $set = $f.effectSettings[$eff]
            foreach ($k in $set.Keys) {
                if ($k -eq 'colors') {
                    if (@($set.colors).Count -ne 3 -or @($set.colors | Where-Object { $_ -notmatch '^#[0-9A-Fa-f]{6}$' }).Count) { $problems.Add("$id ${eff}: colors must be three #RRGGBB") }
                    continue
                }
                if (-not $params.ContainsKey($k)) { continue }
                $min, $max, $int = $params[$k]
                $v = [double]$set[$k]
                if ($v -lt $min -or $v -gt $max -or ($int -and $v -ne [math]::Round($v))) { $problems.Add("$id ${eff}.${k} = $v outside $min..$max") }
            }
        }
        foreach ($rule in @($f.nbt)) { if ($rule -and $rule -notmatch '^[^=!]+((!=|=).*)?$') { $problems.Add("$id nbt rule: $rule") } }
        foreach ($sel in 'items', 'tags') { foreach ($x in @($f[$sel])) { if ($x -and $x -notmatch '^[a-z0-9_.-]+:[a-z0-9_./-]+$') { $problems.Add("$id ${sel}: bad id $x") } } }
        $rar = @($f.rarity) + @($f.rarities) | Where-Object { $_ }
        $frames += [pscustomobject]@{
            Id = $id; Priority = [int]($f.priority ?? 0); Items = [System.Collections.Generic.HashSet[string]]@($f.items | Where-Object { $_ })
            Tags = @($f.tags | Where-Object { $_ }); Namespace = $f.namespace; Rarities = @($rar | ForEach-Object { $_.ToLower() })
            Conditional = [bool](@($conditionKeys | Where-Object { $f.ContainsKey($_) }).Count)
            # A frame with no style keys keeps the global look: it marks items as plain.
            Plain = -not @($f.Keys | Where-Object { $_ -notin $selectorKeys -and $_ -notin $conditionKeys }).Count
        }
    } catch { $problems.Add("$id`: $($_.Exception.Message)") }
    $i++
}
$dupes = $doc.frames | Group-Object { $_.id } | Where-Object { $_.Count -gt 1 -and $_.Name }
foreach ($d in $dupes) { $problems.Add("duplicate frame id $($d.Name)") }
"Frames: $($frames.Count) entries, $($doc.templates.Count) templates; problems: $($problems.Count)"
$problems | ForEach-Object { "  PROBLEM $_" }

$dump = Join-Path $repo 'run/server/kubejs/probe/items.json'
if (-not (Test-Path $dump)) { 'No items.json: run pwsh tools/smoke-server.ps1 -Dump for coverage.'; if ($problems.Count) { exit 1 }; exit 0 }
$items = Get-Content $dump -Raw | ConvertFrom-Json -AsHashtable
# The mod ignores an id or tag that names nothing, so a typo only shows here.
$knownTags = [System.Collections.Generic.HashSet[string]]::new()
foreach ($row in $items.Values) { foreach ($t in $row.t) { [void]$knownTags.Add($t) } }
foreach ($f in $frames) {
    foreach ($i in $f.Items) { if (-not $items.ContainsKey($i)) { "  unknown item in $($f.Id): $i" } }
    foreach ($t in $f.Tags) { if (-not $knownTags.Contains($t)) { "  tag with no item in $($f.Id): $t" } }
}

function Find-Frame($id, $row) {
    $best = $null; $bestScore = 0
    $ns = $id.Split(':')[0]
    foreach ($f in $frames) {
        if ($f.Conditional) { continue }
        $score = 0
        if ($f.Items.Contains($id)) { $score = 4 }
        elseif ($f.Tags.Count -and @($f.Tags | Where-Object { $row.t -contains $_ }).Count) { $score = 3 }
        elseif ($f.Namespace -and ($f.Namespace -in '*', 'all' -or $f.Namespace -eq $ns)) { $score = 2 }
        elseif ($f.Rarities.Count -and $f.Rarities -contains $row.r) { $score = 1 }
        if ($score -gt 0 -and ($null -eq $best -or $f.Priority -gt $best.Priority -or ($f.Priority -eq $best.Priority -and $score -gt $bestScore))) {
            $best = $f; $bestScore = $score
        }
    }
    return $best
}

$won = @{}; $unframed = @(); $plain = 0; $plainFramed = 0; $eggs = 0; $worthFramed = 0
foreach ($id in ($items.Keys | Sort-Object)) {
    if ($id -eq 'minecraft:air') { continue }
    $row = $items[$id]
    $f = Find-Frame $id $row
    if ($f -and $f.Plain) { $f = $null }
    $isPlain = $row.b -and -not $row.be; $isEgg = $id.EndsWith('_spawn_egg')
    if ($f -and $isPlain) { $plainFramed++ }
    if ($f -and -not $isPlain -and -not $isEgg) { $worthFramed++ }
    if ($f) { if (-not $won.ContainsKey($f.Id)) { $won[$f.Id] = [System.Collections.Generic.List[string]]::new() }; $won[$f.Id].Add($id) }
    elseif ($isPlain) { $plain++ }
    elseif ($isEgg) { $eggs++ }
    else { $unframed += $id }
}
$total = $items.Count - [int]$items.ContainsKey('minecraft:air')
$framed = ($won.Values | ForEach-Object { $_.Count } | Measure-Object -Sum).Sum
'Coverage: {0} of {1} items framed ({2:P1}, {5} of them plain blocks); unframed: {3} plain blocks without a block entity, {6} spawn eggs, {4} other items' -f $framed, $total, ($framed / $total), $plain, $unframed.Count, $plainFramed, $eggs
$worth = $worthFramed + $unframed.Count
'Items worth a frame (not plain blocks or spawn eggs): {0} of {1} framed ({2:P1})' -f $worthFramed, $worth, ($worthFramed / [Math]::Max(1, $worth))
$frames | Where-Object { -not $_.Conditional -and -not $_.Plain -and -not $won.ContainsKey($_.Id) } | ForEach-Object { "  frame wins no plain item: $($_.Id)" }
if ($Family) { @($won[$Family]) -join "`n" }
if ($List) {
    $unframed | Group-Object { $_.Split(':')[0] } | Sort-Object Count -Descending | ForEach-Object {
        "{0} ({1}): {2}" -f $_.Name, $_.Count, (($_.Group | ForEach-Object { $_.Split(':')[1] }) -join ' ')
    }
}
if ($problems.Count) { exit 1 }
