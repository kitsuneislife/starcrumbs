<#
.SYNOPSIS
  Generates FTB Quests files and their en/pt lang files from tools/quests/*.jsonc,
  plus the script messages in tools/strings.jsonc.
.DESCRIPTION
  Each chapter source (format: see tools/quests/welcome.jsonc) becomes
  config/ftbquests/quests/chapters/<key>.snbt. Text is written as lang keys
  ({starcrumbs.quest...}) resolved by kubejs/assets/starcrumbs/lang/en_us.json and
  pt_br.json. Ids are derived from stable keys, so editing a chapter never
  resets progress unless a key is renamed. Format reference:
  docs/knowledge/ftbquests-format.md.
.EXAMPLE
  pwsh tools/build-quests.ps1
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$srcDir = Join-Path $PSScriptRoot 'quests'
$questDir = Join-Path $root 'config/ftbquests/quests'
$langDir = Join-Path $root 'kubejs/assets/starcrumbs/lang'
$sha = [System.Security.Cryptography.SHA256]::Create()

# 16-digit hex id in 2..7FFFFFFFFFFFFFFF, stable for a given key.
function Get-QuestId([string]$key) {
  $bytes = $sha.ComputeHash([Text.Encoding]::UTF8.GetBytes("starcrumbs:$key"))
  $bytes[0] = $bytes[0] -band 0x7F
  $hex = -join ($bytes[0..7] | ForEach-Object { $_.ToString('X2') })
  if ([Convert]::ToInt64($hex, 16) -lt 2) { throw "Degenerate id for $key" }
  return $hex
}

function ConvertTo-SnbtString([string]$s) { '"' + $s.Replace('\', '\\').Replace('"', '\"') + '"' }
function ConvertTo-SnbtDouble($n) { ([double]$n).ToString('0.0###', [Globalization.CultureInfo]::InvariantCulture) + 'd' }

$lang = @{ en = [ordered]@{}; pt = [ordered]@{} }
$seenIds = @{}
# FTB Quests reads & as a formatting code (&6, &r) and rejects "& " with
# "Invalid formatting", so quest-book text escapes & before whitespace.
# Script strings ($ftb = $false) go through vanilla translation, which would
# show the backslash.
function Add-Text([string]$key, $text, [string]$where, [bool]$ftb = $true) {
  if ($null -eq $text) { return $null }
  foreach ($l in 'en', 'pt') {
    if ([string]::IsNullOrEmpty($text.$l)) { throw "$where is missing '$l' text" }
    $lang[$l][$key] = if ($ftb) { $text.$l -replace '&(?=\s|$)', '\&' } else { $text.$l }
  }
  return ConvertTo-SnbtString "{$key}"
}

function ConvertTo-ItemSnbt([string]$item) {
  if ($item.StartsWith('#')) {
    $filter = "ftbfiltersystem:item_tag($($item.Substring(1)))"
    return "{ Count: 1b, id: `"ftbfiltersystem:smart_filter`", tag: { `"ftbfiltersystem:filter`": $(ConvertTo-SnbtString $filter) } }"
  }
  # "mod:item{snbt}" carries NBT (a potion type, a firework): kept as raw SNBT.
  $brace = $item.IndexOf('{')
  if ($brace -gt 0) { return "{ Count: 1b, id: $(ConvertTo-SnbtString $item.Substring(0, $brace)), tag: $($item.Substring($brace)) }" }
  return ConvertTo-SnbtString $item
}
function Get-ItemId([string]$item) { $b = $item.IndexOf('{'); if ($b -gt 0) { $item.Substring(0, $b) } else { $item } }

# An item with NBT (SNBT text, e.g. '{Material:"tconstruct:manyullyn"}') as a stack compound.
function ConvertTo-StackSnbt([string]$item, [string]$nbt) {
  if (-not $nbt) { return ConvertTo-ItemSnbt $item }
  return "{ Count: 1b, id: $(ConvertTo-SnbtString $item), tag: $nbt }"
}

$sources = Get-ChildItem $srcDir -Filter *.jsonc | Sort-Object Name | ForEach-Object {
  $s = Get-Content $_.FullName -Raw | ConvertFrom-Json
  $s | Add-Member -NotePropertyName '_file' -NotePropertyValue $_.Name -Force
  $s
}
# A fragment ({ "extends": "<chapter key>", "quests": [...] }) adds quests to a
# chapter defined in another file, so parallel lotes never edit the same source.
$chapters = @($sources | Where-Object { -not $_.extends })
foreach ($frag in $sources | Where-Object { $_.extends }) {
  $target = $chapters | Where-Object { $_.key -eq $frag.extends }
  if (-not $target) { throw "$($frag._file) extends unknown chapter $($frag.extends)" }
  $target.quests = @($target.quests) + @($frag.quests)
}
# The Littlestar album chapter is built from tools/album/album.jsonc.
. (Join-Path $PSScriptRoot 'album/album.ps1')
$album = Read-Album
$chapters += Get-AlbumChapter $album
# Starlit Records (D-470): the Magic Jukebox discs from tools/jukebox/discs.jsonc.
. (Join-Path $PSScriptRoot 'jukebox/jukebox.ps1')
$discs = Read-Discs
foreach ($ch in $chapters) {
  $cells = @{}
  foreach ($q in $ch.quests) {
    $cell = "$($q.x),$($q.y)"
    if ($cells.ContainsKey($cell)) { throw "Quests $($ch.key)/$($cells[$cell]) and $($ch.key)/$($q.key) overlap at $cell" }
    $cells[$cell] = $q.key
  }
}
$questIds = @{}
foreach ($ch in $chapters) {
  foreach ($q in $ch.quests) {
    $k = "$($ch.key)/$($q.key)"
    if ($questIds.ContainsKey($k)) { throw "Duplicate quest key $k" }
    $questIds[$k] = Get-QuestId "quest/$k"
  }
}

$usedItems = [System.Collections.Generic.HashSet[string]]::new()
New-Item -ItemType Directory -Force (Join-Path $questDir 'chapters'), $langDir | Out-Null
Get-ChildItem (Join-Path $questDir 'chapters') -Filter *.snbt | Remove-Item

foreach ($ch in $chapters) {
  $ck = $ch.key
  $quests = foreach ($q in $ch.quests) {
    $qk = "$ck/$($q.key)"; $lk = "starcrumbs.quest.$ck.$($q.key)"
    $lines = @("id: `"$($questIds[$qk])`"", "x: $(ConvertTo-SnbtDouble $q.x)", "y: $(ConvertTo-SnbtDouble $q.y)")
    if ($q.shape) { $lines += "shape: `"$($q.shape)`"" }
    if ($q.size) { $lines += "size: $(ConvertTo-SnbtDouble $q.size)" }
    if ($q.icon) { $lines += "icon: $(ConvertTo-ItemSnbt $q.icon)"; [void]$usedItems.Add((Get-ItemId $q.icon)) }
    $lines += "title: $(Add-Text "$lk.title" $q.title $qk)"
    if ($q.subtitle) { $lines += "subtitle: $(Add-Text "$lk.subtitle" $q.subtitle $qk)" }
    if ($q.description) {
      $en = @($q.description.en); $pt = @($q.description.pt)
      if ($en.Count -ne $pt.Count) { throw "$qk description has $($en.Count) en lines and $($pt.Count) pt lines" }
      $desc = for ($i = 0; $i -lt $en.Count; $i++) {
        if ($en[$i] -eq '' -and $pt[$i] -eq '') { '""' }
        else { Add-Text "$lk.desc$i" ([pscustomobject]@{ en = $en[$i]; pt = $pt[$i] }) $qk }
      }
      $lines += "description: [$($desc -join ', ')]"
    }
    if ($q.deps) {
      $deps = foreach ($d in $q.deps) {
        $full = if ($d.Contains('/')) { $d } else { "$ck/$d" }
        if (-not $questIds.ContainsKey($full)) { throw "$qk depends on unknown quest $full" }
        "`"$($questIds[$full])`""
      }
      $lines += "dependencies: [$($deps -join ', ')]"
    }
    if ($q.optional) { $lines += 'optional: true' }
    # Hidden until completed (album stickers).
    if ($q.invisible) { $lines += 'invisible: true' }
    if ($q.repeatable) { $lines += 'can_repeat: true' }
    # Seconds between claiming a repeatable quest and starting it again (contracts).
    if ($q.cooldown) { $lines += "repeat_cooldown: $([int]$q.cooldown)" }

    $i = 0
    $tasks = foreach ($t in $q.tasks) {
      $parts = @("id: `"$(Get-QuestId "task/$qk/$i")`"", "type: `"$($t.type)`"")
      # Optional task title: en/pt text ("title") or a lang key defined elsewhere
      # ("lang", e.g. an album sticker title), and an icon.
      if ($t.title) { $parts += "title: $(Add-Text "$lk.task$i" $t.title $qk)" }
      elseif ($t.lang) { $parts += "title: $(ConvertTo-SnbtString "{$($t.lang)}")" }
      if ($t.icon) { $parts += "icon: $(ConvertTo-ItemSnbt $t.icon)"; [void]$usedItems.Add((Get-ItemId $t.icon)) }
      switch ($t.type) {
        'item' {
          $parts += "item: $(ConvertTo-StackSnbt $t.item $t.nbt)"; [void]$usedItems.Add((Get-ItemId $t.item))
          if ($t.count) { $parts += "count: $($t.count)L" }
          # With nbt, the item must carry those tags (extra tags allowed).
          if ($t.nbt) { $parts += 'match_nbt: true', 'weak_nbt_match: true' }
          elseif ($null -ne $t.match_nbt) { $parts += "match_nbt: $($t.match_nbt.ToString().ToLower())" }
          # Shop quests take the items when the player submits them.
          if ($t.consume) { $parts += 'consume_items: true' }
        }
        'kill' { $parts += "entity: `"$($t.entity)`"", "value: $($t.value)L" }
        'advancement' { $parts += "advancement: `"$($t.advancement)`"", 'criterion: ""' }
        'checkmark' { }
        'gamestage' { $parts += "stage: $(ConvertTo-SnbtString $t.stage)" }
        'dimension' { $parts += "dimension: $(ConvertTo-SnbtString $t.dimension)" }
        'structure' { $parts += "structure: $(ConvertTo-SnbtString $t.structure)" }
        # Fluid (mb) and Forge Energy tasks; a Task Screen takes both from pipes and cables.
        'fluid' { $parts += "fluid: $(ConvertTo-SnbtString $t.fluid)", "amount: $([long]$t.amount)L" }
        'forge_energy' { $parts += "value: $([long]$t.value)L" }
        default { throw "$qk uses unsupported task type $($t.type)" }
      }
      $i++
      "{ $($parts -join ', ') }"
    }
    $lines += "tasks: [$($tasks -join ', ')]"

    $i = 0
    $rewards = foreach ($r in $q.rewards) {
      $parts = @("id: `"$(Get-QuestId "reward/$qk/$i")`"", "type: `"$($r.type)`"")
      switch ($r.type) {
        'item' {
          $parts += "item: $(ConvertTo-StackSnbt $r.item $r.nbt)"; [void]$usedItems.Add((Get-ItemId $r.item))
          if ($r.count) { $parts += "count: $($r.count)" }
        }
        'xp' { $parts += "xp: $($r.value)" }
        'xp_levels' { $parts += "xp_levels: $($r.value)" }
        'command' {
          # Personal: every player who claims it runs it for themselves, unless
          # "team" is set (one claim per team, e.g. a dungeon key bought once).
          $parts += "command: $(ConvertTo-SnbtString $r.command)", "elevate_perms: $([bool]$r.elevate | ForEach-Object { $_.ToString().ToLower() })", "team_reward: $([bool]$r.team | ForEach-Object { $_.ToString().ToLower() })"
          if ($r.silent) { $parts += 'silent: true' }
          if ($r.auto) { $parts += "auto: `"$($r.auto)`"" }
        }
        default { throw "$qk uses unsupported reward type $($r.type)" }
      }
      $i++
      "{ $($parts -join ', ') }"
    }
    if ($rewards) { $lines += "rewards: [$($rewards -join ', ')]" }
    "`t`t{`n`t`t`t$($lines -join "`n`t`t`t")`n`t`t}"
  }

  $chLines = @(
    "id: `"$(Get-QuestId "chapter/$ck")`"",
    "filename: `"$ck`"",
    'group: ""',
    "order_index: $($ch.order)",
    "icon: $(ConvertTo-ItemSnbt $ch.icon)",
    "title: $(Add-Text "starcrumbs.chapter.$ck.title" $ch.title $ck)",
    "subtitle: [$(Add-Text "starcrumbs.chapter.$ck.subtitle" $ch.subtitle $ck)]",
    'default_quest_shape: "square"'
  )
  if ($ch.hideLines) { $chLines += 'default_hide_dependency_lines: true' }
  # Chapter images: x, y are centres; "dependency" is a quest key of this
  # chapter (the image shows once it is completed); "hover" is a lang key.
  if ($ch.images) {
    $imgs = foreach ($im in $ch.images) {
      $parts = @("image: $(ConvertTo-SnbtString $im.image)", "x: $(ConvertTo-SnbtDouble $im.x)", "y: $(ConvertTo-SnbtDouble $im.y)",
        "width: $(ConvertTo-SnbtDouble $im.width)", "height: $(ConvertTo-SnbtDouble $im.height)", 'rotation: 0.0d', "order: $([int]$im.order)")
      if ($im.hover) { $parts += "hover: [$(ConvertTo-SnbtString "{$($im.hover)}")]" }
      if ($im.dependency) {
        $full = "$ck/$($im.dependency)"
        if (-not $questIds.ContainsKey($full)) { throw "$ck image depends on unknown quest $full" }
        $parts += "dependency: `"$($questIds[$full])`""
      }
      "{ $($parts -join ', ') }"
    }
    $chLines += "images: [`n`t`t$($imgs -join "`n`t`t")`n`t]"
  }
  $chLines += @(
    "quests: [`n$($quests -join "`n")`n`t]",
    'quest_links: [ ]'
  )
  [void]$usedItems.Add((Get-ItemId $ch.icon))
  $snbt = "{`n`t$($chLines -join "`n`t")`n}`n"
  [IO.File]::WriteAllText((Join-Path $questDir "chapters/$ck.snbt"), $snbt.Replace("`r`n", "`n"))
}

$data = @'
{
	version: 13
	title: "{starcrumbs.quests.title}"
	default_reward_team: true
	default_consume_items: false
	default_autoclaim_rewards: "disabled"
	default_quest_shape: "square"
	progression_mode: "flexible"
	detection_delay: 20
	show_lock_icons: true
}
'@
[IO.File]::WriteAllText((Join-Path $questDir 'data.snbt'), $data.Replace("`r`n", "`n") + "`n")
$lang.en['starcrumbs.quests.title'] = 'Quests'; $lang.pt['starcrumbs.quests.title'] = 'Missões'
# Game text outside the quest book (chat and action-bar messages from scripts).
# tools/strings.d/*.jsonc hold the same shape, one file per lote or topic.
$stringFiles = @(Get-Item (Join-Path $PSScriptRoot 'strings.jsonc')) +
  @(Get-ChildItem (Join-Path $PSScriptRoot 'strings.d') -Filter *.jsonc -ErrorAction SilentlyContinue | Sort-Object Name)
foreach ($sf in $stringFiles) {
  $strings = Get-Content $sf.FullName -Raw | ConvertFrom-Json
  foreach ($p in $strings.PSObject.Properties) {
    if ($lang.en.Contains($p.Name)) { throw "$($sf.Name): string $($p.Name) is already defined" }
    [void](Add-Text $p.Name $p.Value "$($sf.Name) $($p.Name)" $false)
  }
}

Add-DiscText $discs
Write-DiscData $discs $root
Write-JukeboxArt $discs $root
Write-AlbumData $album $questIds $root
# Quest ids by "chapter/quest" for scripts that react to quest completions
# (little_star/journey.js); the ids are stable while the keys are.
$idLines = ($questIds.Keys | Sort-Object | ForEach-Object { "$(ConvertTo-Json $_ -Compress):`"$($questIds[$_])`"" }) -join ",`n  "
[IO.File]::WriteAllText((Join-Path $root 'kubejs/server_scripts/little_star/quest_ids.js'),
  "// priority: 100`n// Generated by tools/build-quests.ps1. Do not edit.`nglobal.littleStarQuestIds = {`n  $idLines`n}`n", [Text.UTF8Encoding]::new($false))

# A task title given as a lang key must name a key this build defines.
foreach ($ch in $chapters) { foreach ($q in $ch.quests) { foreach ($t in $q.tasks) {
  if ($t.lang -and -not $lang.en.Contains($t.lang)) { throw "$($ch.key)/$($q.key) task names unknown lang key $($t.lang)" }
} } }

$utf8 = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText((Join-Path $langDir 'en_us.json'), ($lang.en | ConvertTo-Json -Depth 2).Replace("`r`n", "`n") + "`n", $utf8)
[IO.File]::WriteAllText((Join-Path $langDir 'pt_br.json'), ($lang.pt | ConvertTo-Json -Depth 2).Replace("`r`n", "`n") + "`n", $utf8)

# Check modded item ids against the jars of the local test server, when present.
$modsDir = Join-Path $root 'run/server/mods'
if (Test-Path $modsDir) {
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $known = [System.Collections.Generic.HashSet[string]]::new()
  foreach ($jar in Get-ChildItem $modsDir -Filter *.jar) {
    $z = [IO.Compression.ZipFile]::OpenRead($jar.FullName)
    foreach ($e in $z.Entries) { if ($e.FullName -match '^assets/([a-z0-9_.-]+)/models/item/([a-z0-9_/.-]+)\.json$') { [void]$known.Add("$($Matches[1]):$($Matches[2])") } }
    $z.Dispose()
  }
  $missing = $usedItems | Where-Object { -not $_.StartsWith('#') -and -not $_.StartsWith('minecraft:') -and -not $_.StartsWith('starcrumbs:') -and -not $known.Contains($_) }
  foreach ($m in $missing) { Write-Warning "Unknown item id: $m" }
}
Write-Output "Generated $($chapters.Count) chapters, $($questIds.Count) quests, $($lang.en.Count) lang keys"
