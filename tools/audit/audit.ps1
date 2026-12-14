<#
.SYNOPSIS
  Progression audit: finds the earliest act where each item becomes reachable
  and flags items that skip ahead of the progression map.
.DESCRIPTION
  Reads the recipe dump written by `tools/smoke-server.ps1 -Dump`
  (run/server/kubejs/probe/recipes.json and tags.json) and
  tools/audit/progression.jsonc. Starting from each act's sources it relaxes
  every recipe (all inputs reachable + the station that runs it) until nothing
  changes. Writes run/audit-report.md and prints a summary; exits 1 when a key
  item is reachable before its act, so it can gate an act.
.EXAMPLE
  pwsh tools/smoke-server.ps1 -Dump; pwsh tools/audit/audit.ps1
#>
[CmdletBinding()]
param([int]$ListAct = 1)
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$probe = Join-Path $root 'run/server/kubejs/probe'
if (-not (Test-Path "$probe/recipes.json")) { throw 'No dump: run pwsh tools/smoke-server.ps1 -Dump first' }
$recipes = Get-Content "$probe/recipes.json" -Raw | ConvertFrom-Json -AsHashtable
$tags = Get-Content "$probe/tags.json" -Raw | ConvertFrom-Json -AsHashtable
$entityTags = Get-Content "$probe/entity_tags.json" -Raw | ConvertFrom-Json -AsHashtable
$map = Get-Content (Join-Path $PSScriptRoot 'progression.jsonc') -Raw | ConvertFrom-Json -AsHashtable
function New-Map { [hashtable]::new([StringComparer]::Ordinal) }

# Station that runs each recipe type; $null = hand or crafting table.
$stations = @{
  'minecraft:smelting' = 'minecraft:furnace'; 'minecraft:blasting' = 'minecraft:blast_furnace'
  'minecraft:smoking' = 'minecraft:smoker'; 'minecraft:campfire_cooking' = 'minecraft:campfire'
  'minecraft:stonecutting' = 'minecraft:stonecutter'; 'minecraft:smithing_transform' = 'minecraft:smithing_table'
  'tconstruct:melting' = 'tconstruct:seared_melter'; 'tconstruct:ore_melting' = 'tconstruct:seared_melter'
  'tconstruct:damagable_melting' = 'tconstruct:seared_melter'; 'tconstruct:material_melting' = 'tconstruct:seared_melter'
  'tconstruct:alloy' = 'tconstruct:smeltery_controller'; 'tconstruct:entity_melting' = 'tconstruct:smeltery_controller'
  'tconstruct:casting_table' = 'tconstruct:seared_table'; 'tconstruct:table_casting_material' = 'tconstruct:seared_table'
  'tconstruct:table_casting_composite' = 'tconstruct:seared_table'; 'tconstruct:molding_table' = 'tconstruct:seared_table'
  'tconstruct:casting_table_potion' = 'tconstruct:seared_table'
  'tconstruct:casting_basin' = 'tconstruct:seared_basin'; 'tconstruct:retextured_casting_basin' = 'tconstruct:seared_basin'
  'tconstruct:basin_tool_casting' = 'tconstruct:seared_basin'; 'tconstruct:basin_casting_composite' = 'tconstruct:seared_basin'
  'tconstruct:basin_casting_material' = 'tconstruct:seared_basin'; 'tconstruct:table_tool_casting' = 'tconstruct:seared_table'
  'tconstruct:part_builder' = 'tconstruct:part_builder'; 'tconstruct:item_part_builder' = 'tconstruct:part_builder'
  'tconstruct:material_fluid' = 'tconstruct:seared_table'
  'tconstruct:severing' = 'modifier:tconstruct:severing'; 'tconstruct:ageable_severing' = 'modifier:tconstruct:severing'
  # Create machines. Fan processing needs its catalyst: water (island) or soul fire.
  'create:crushing' = 'create:crushing_wheel'; 'create:milling' = 'create:millstone'; 'create:cutting' = 'create:mechanical_saw'
  'create:pressing' = 'create:mechanical_press'; 'create:compacting' = @('create:mechanical_press', 'create:basin')
  'create:mixing' = @('create:mechanical_mixer', 'create:basin'); 'create:deploying' = 'create:deployer'
  'create:filling' = 'create:spout'; 'create:emptying' = 'create:item_drain'; 'create:mechanical_crafting' = 'create:mechanical_crafter'
  'create:splashing' = 'create:encased_fan'; 'create:haunting' = @('create:encased_fan', 'minecraft:soul_campfire')
  'create:sequenced_assembly' = 'create:deployer'
  # Botania. "audit:mana" stands for a working mana setup (pool, spreader and a
  # generating flower), added below as a synthetic recipe.
  'botania:petal_apothecary' = 'botania:apothecary_default'; 'botania:pure_daisy' = 'botania:pure_daisy'
  'botania:state_copying_pure_daisy' = 'botania:pure_daisy'; 'botania:mana_infusion' = 'audit:mana'
  'botania:runic_altar' = @('botania:runic_altar', 'audit:mana'); 'botania:runic_altar_head' = @('botania:runic_altar', 'audit:mana')
  'botania:orechid' = @('botania:orechid', 'audit:mana'); 'botania:orechid_ignem' = @('botania:orechid_ignem', 'audit:mana')
  'botania:marimorphosis' = @('botania:marimorphosis', 'audit:mana'); 'botania:terra_plate' = @('botania:terra_plate', 'audit:mana')
  'botania:elven_trade' = @('botania:alfheim_portal', 'botania:natura_pylon', 'audit:mana')
  'botania:elven_trade_lexicon' = @('botania:alfheim_portal', 'botania:natura_pylon', 'audit:mana')
  'botania:brew' = @('botania:brewery', 'audit:mana')
  # Mystical Agriculture. Growing seeds into essence is the same step as the
  # seed reprocessor recipe, so that recipe stands for the crop.
  'mysticalagriculture:infusion' = @('mysticalagriculture:infusion_altar', 'mysticalagriculture:infusion_pedestal')
  'mysticalagriculture:awakening' = @('mysticalagriculture:awakening_altar', 'mysticalagriculture:awakening_pedestal', 'mysticalagriculture:essence_vessel')
  'mysticalagriculture:reprocessor' = 'mysticalagriculture:seed_reprocessor'; 'mysticalagriculture:soul_extraction' = 'mysticalagriculture:soul_extractor'
  # Applied Energistics 2. Transform recipes happen in the world (water, explosions).
  'ae2:inscriber' = 'ae2:inscriber'; 'ae2:charger' = 'ae2:charger'; 'ae2:entropy' = 'ae2:entropy_manipulator'
  # Iron's Spells, Apotheosis, Cataclysm.
  'irons_spellbooks:alchemist_cauldron_brew' = 'irons_spellbooks:alchemist_cauldron'
  'irons_spellbooks:alchemist_cauldron_empty' = 'irons_spellbooks:alchemist_cauldron'
  'irons_spellbooks:alchemist_cauldron_fill' = 'irons_spellbooks:alchemist_cauldron'
  'apotheosis:enchanting' = 'minecraft:enchanting_table'; 'apotheosis:keep_nbt_enchanting' = 'minecraft:enchanting_table'
  'apotheosis:potion_charm_enchanting' = 'minecraft:enchanting_table'; 'apotheosis:fletching' = 'minecraft:fletching_table'
  'apotheosis:salvaging' = 'apotheosis:salvaging_table'; 'apotheosis:socketing' = 'minecraft:smithing_table'
  'apotheosis:add_sockets' = 'minecraft:smithing_table'; 'apotheosis:unnaming' = 'minecraft:smithing_table'
  'apotheosis:widthdrawal' = 'minecraft:smithing_table'
  'cataclysm:weapon_fusion' = 'cataclysm:mechanical_fusion_anvil'; 'cataclysm:amethyst_bless' = 'cataclysm:altar_of_amethyst'
  # Types written without a namespace by some mods.
  'smelting' = 'minecraft:furnace'; 'campfire_cooking' = 'minecraft:campfire'
}
$craftingTypes = 'minecraft:crafting_shaped', 'minecraft:crafting_shapeless', 'mantle:crafting_shaped_retextured',
  'tconstruct:crafting_shaped_materials', 'tconstruct:crafting_shapeless_materials', 'tconstruct:crafting_overslime_modifier',
  'tconstruct:tipped_tool_transform', 'crafting_shaped', 'crafting_shapeless', 'tconstruct:material', 'create:item_application', 'create:sandpaper_polishing',
  'botania:armor_upgrade', 'botania:mana_upgrade', 'botania:mana_upgrade_shapeless', 'botania:twig_wand',
  'botania:water_bottle_matching_shaped', 'botania:terra_pick_tipping', 'botania:nbt_output_wrapper',
  'mysticalagriculture:farmland_till', 'cucumber:shaped_no_mirror', 'cucumber:shaped_tag', 'cucumber:shaped_transfer_damage',
  'cucumber:shaped_transfer_nbt', 'ae2:transform', 'gateways:gate_recipe', 'minecraft:crafting'
# Types that only re-arrange existing things (salvage, recycling, swaps, fills, cosmetic attachments).
$skipType = '^(minecraft:crafting_special_|minecraft:crafting_decorated_pot|minecraft:smithing_trim|tconstruct:(modifier_salvage|tool_building|.*recycling|.*swapping|basin_filling|table_filling|tinker_station_damaging|remove_modifier|extract_modifier|enchantment_converting|material_value|instrument|tool_hook|config)|botania:(ancient_will_attach|cosmetic_|keep_ivy|lens_dye|mana_gun_|merge_vial|phantom_ink_apply|spell_cloth_apply|split_lens|composite_lens|black_hole_talisman_extract|laputa_shard_upgrade)|mysticalagriculture:(soulium_spawner|soul_jar_empty)|apotheosis:reforging)'
# Mystical Agriculture crop components name a crop, not an item. A crop's tier
# is not in the recipe, so every tier essence and seed base is an alternative
# (this can only make an item look earlier). The material comes from the
# recipe's "tag is not empty" condition, or is left open when there is none.
$maEssences = 'inferium', 'prudentium', 'tertium', 'imperium', 'supremium' | ForEach-Object { "mysticalagriculture:${_}_essence" }
$maSeeds = 'mysticalagriculture:prosperity_seed_base', 'mysticalagriculture:soulium_seed_base'
$script:cropMaterial = $null
$noSlot = 'type', 'result', 'results', 'output', 'outputs', 'byproducts', 'conditions', 'group', 'category', 'tools', 'slots',
  'level', 'title_key', 'cooling_time', 'temperature', 'time', 'rate', 'cost', 'needed', 'value', 'damage', 'material',
  'show_notification', 'experience', 'cookingtime', 'count', 'switch_slots', 'cast_consumed', 'allow_crystal', 'check_trait_level',
  'amount_per_item', 'needed_per_level', 'looting_bonus', 'per_level_chance', 'item_cost', 'fluid_amount',
  'processingTime', 'heatRequirement', 'keepHeldItem', 'loops', 'transitionalItem', 'acceptMirrored', 'chance',
  'byproduct', 'circumstance', 'mana', 'weight', 'souls', 'requirements', 'max_requirements', 'mode', 'gateway', 'transfer_nbt'

# Fragments: tools/audit/progression.d/*.jsonc extend the map, so parallel
# lotes never edit the same file. Each may hold "sources" (act -> ids, appended),
# "expect" and "ignore_recipes" (new keys only), "stations" (recipe type ->
# station id or list), "crafting_types", "skip_types" (regex alternatives) and
# "no_slot" (recipe keys that are not ingredients).
foreach ($f in Get-ChildItem (Join-Path $PSScriptRoot 'progression.d') -Filter *.jsonc -ErrorAction SilentlyContinue | Sort-Object Name) {
  $frag = Get-Content $f.FullName -Raw | ConvertFrom-Json -AsHashtable
  foreach ($a in @($frag.sources.Keys | Where-Object { $_ })) {
    if (-not $map.sources.Contains($a)) { $map.sources[$a] = @() }
    $map.sources[$a] = @($map.sources[$a]) + @($frag.sources[$a])
  }
  foreach ($sec in 'expect', 'ignore_recipes') {
    foreach ($k in @($frag[$sec].Keys | Where-Object { $_ })) {
      if ($map[$sec].Contains($k)) { throw "$($f.Name): $sec key $k is already defined" }
      $map[$sec][$k] = $frag[$sec][$k]
    }
  }
  foreach ($t in @($frag.stations.Keys | Where-Object { $_ })) {
    if ($stations.Contains($t)) { throw "$($f.Name): station for $t is already defined" }
    $stations[$t] = if ($frag.stations[$t] -is [System.Collections.IList]) { @($frag.stations[$t]) } else { $frag.stations[$t] }
  }
  if ($frag.crafting_types) { $craftingTypes = @($craftingTypes) + @($frag.crafting_types) }
  if ($frag.skip_types) { $skipType = $skipType.TrimEnd(')') + '|' + (@($frag.skip_types) -join '|') + ')' }
  if ($frag.no_slot) { $noSlot = @($noSlot) + @($frag.no_slot) }
}

# P13-L27: the Wilds loot tables (kubejs/data/starcrumbs/loot_tables/wilds/
# <tier>_act<N>.json, docs/knowledge/hub-wilds.md) are sources of act N, so an
# item in them that would open a later act early shows up as a skip. Nested
# modpack tables are followed; item tags are read from the dump.
function Get-WildsLoot([string]$table, [System.Collections.Generic.HashSet[string]]$seen) {
  if (-not $seen.Add($table)) { return }
  $file = Join-Path $root ('kubejs/data/starcrumbs/loot_tables/' + ($table -replace '^starcrumbs:', '') + '.json')
  if (-not (Test-Path $file)) { throw "wilds loot: $table has no file" }
  foreach ($pool in (Get-Content $file -Raw | ConvertFrom-Json -AsHashtable).pools) {
    foreach ($e in $pool.entries) {
      switch ($e.type) {
        'minecraft:item' { $e.name }
        'minecraft:tag' { $t = $e.name -replace '^#', ''; if ($tags.Contains($t)) { $tags[$t] } }
        'minecraft:loot_table' { if ($e.name -like 'starcrumbs:*') { Get-WildsLoot $e.name $seen } }
      }
    }
  }
}
foreach ($f in Get-ChildItem (Join-Path $root 'kubejs/data/starcrumbs/loot_tables/wilds') -Filter '*_act?.json' -ErrorAction SilentlyContinue) {
  $a = $f.BaseName -replace '^.*_act', ''
  if (-not $map.sources.Contains($a)) { $map.sources[$a] = @() }
  $map.sources[$a] = @($map.sources[$a]) + @(Get-WildsLoot "starcrumbs:wilds/$($f.BaseName)" ([System.Collections.Generic.HashSet[string]]::new()))
}

function Get-Fluid([string]$id) { 'fluid:' + ($id -split '[:/]')[-1] }
function Get-Nodes($v, [bool]$fluid, [bool]$entity) {
  if ($null -eq $v) { return }
  if ($v -is [string]) {
    if ($entity) { "entity:$v" } elseif ($fluid) { Get-Fluid $v } else { $v }
    return
  }
  if ($v -is [System.Collections.IList]) { foreach ($e in $v) { Get-Nodes $e $fluid $entity }; return }
  if ($v -isnot [System.Collections.IDictionary]) { return }
  if ($entity) {
    if ($v.type -is [string]) { "entity:$($v.type)" }
    foreach ($t in @($v.types)) { if ($t) { "entity:$t" } }
    if ($v.tag) { if ($entityTags.Contains($v.tag)) { $entityTags[$v.tag] | ForEach-Object { "entity:$_" } } else { "entitytag:$($v.tag)" } }
    return
  }
  # P11 L23: a Tinkers material ingredient (a part or a fake storage block of
  # a given material) counts as that material, not as the bare item; the
  # fake storage block is castable from any metal, so the Tinkers anvil
  # looked like an act 1 craft. A material tag stays unresolved.
  if ($v.type -eq 'tconstruct:material') {
    if ($v.material -is [string]) { "material:$(($v.material -split '#')[0])" }
    elseif ($v.material.tag) { "materialtag:$($v.material.tag)" }
    return
  }
  if ($v.type -eq 'mysticalagriculture:crop_component') {
    switch ($v.component) {
      'essence' { $maEssences }
      'seed' { $maSeeds }
      default { if ($script:cropMaterial) { $script:cropMaterial } else { 'audit:any' } }
    }
    return
  }
  if ($v.item -is [string]) { $v.item }
  if ($v.tag -is [string]) {
    if ($fluid -or $v.Contains('amount')) { Get-Fluid $v.tag }
    elseif ($tags.Contains($v.tag) -and $tags[$v.tag].Count) { $tags[$v.tag] }
    else { "tag:$($v.tag)" }
  }
  if ($v.fluid -is [string]) { Get-Fluid $v.fluid }
  foreach ($k in $v.Keys) {
    if ($k -in 'item', 'tag', 'fluid', 'count', 'amount', 'nbt', 'type', 'Count') { continue }
    Get-Nodes $v[$k] ($fluid -or $k -match 'fluid') ($k -eq 'entity')
  }
}

$parsed = [System.Collections.Generic.List[object]]::new()
$unknownTypes = New-Map
foreach ($id in $recipes.Keys) {
  $r = $recipes[$id]; $type = [string]$r.type
  # Botania Garden of Glass alternation: outside that mode the base recipe is the live one.
  if ($type -eq 'botania:gog_alternation') { $r = $r.base; $type = [string]$r.type }
  if ($map.ignore_recipes.Contains($id) -or $type -match $skipType) { continue }
  $slots = [System.Collections.Generic.List[object]]::new()
  $outs = @()
  $script:cropMaterial = $null
  if ($type -like 'mysticalagriculture:*') {
    $m = [regex]::Match(($r.conditions | ConvertTo-Json -Depth 6 -Compress), '"tag":"([^"]+)"')
    if ($m.Success) { $t = $m.Groups[1].Value; $script:cropMaterial = if ($tags.Contains($t) -and $tags[$t].Count) { $tags[$t] } else { "tag:$t" } }
  }
  $stepReq = @()
  foreach ($k in $r.Keys) {
    if ($k -in $noSlot) { continue }
    $v = $r[$k]
    # P11 L20: Create sequenced assembly. Each step's first ingredient is the
    # transitional item; every other ingredient (item or fluid) is a slot of
    # its own, and each step needs its machine. Before, the whole sequence was
    # one slot that any of its items (even the base) satisfied.
    if ($k -eq 'sequence' -and $type -eq 'create:sequenced_assembly') {
      foreach ($step in @($v)) {
        $ings = @($step.ingredients)
        for ($i = 1; $i -lt $ings.Count; $i++) { $n = @(Get-Nodes $ings[$i] $false $false); if ($n.Count) { $slots.Add($n) } }
        if ($stations.Contains([string]$step.type)) { $stepReq += $stations[[string]$step.type] }
      }
      continue
    }
    if ($k -in 'ingredients', 'inputs', 'essences' -and $v -is [System.Collections.IList]) { foreach ($e in $v) { $slots.Add(@(Get-Nodes $e ($k -eq 'inputs' -and $type -eq 'tconstruct:alloy') $false)) } }
    # Named slots (AE2 inscriber top / middle / bottom).
    elseif ($k -eq 'ingredients' -and $v -is [System.Collections.IDictionary] -and -not ($v.Contains('item') -or $v.Contains('tag') -or $v.Contains('type'))) {
      foreach ($e in $v.Values) { $n = @(Get-Nodes $e $false $false); if ($n.Count) { $slots.Add($n) } }
    }
    elseif ($k -eq 'key') { foreach ($e in $v.Values) { $slots.Add(@(Get-Nodes $e $false $false)) } }
    elseif ($k -eq 'pattern' -and ($v -is [string] -or $v[0] -is [string])) { continue }
    # P11 L23: a composite material (slimeskin, blazewood) names its base
    # material in "input", not an item; before, the slot never matched.
    elseif ($k -eq 'input' -and $type -eq 'tconstruct:material_fluid') { $slots.Add(@("material:$(($v -split '#')[0])")) }
    elseif ($v -is [string]) { if ($k -in 'input', 'container', 'cast', 'base', 'template', 'addition') { $slots.Add(@($v)) } }
    elseif ($v -is [bool] -or $v -is [ValueType]) { continue }
    else { $n = @(Get-Nodes $v ($k -match 'fluid') ($k -eq 'entity')); if ($n.Count) { $slots.Add($n) } }
  }
  # A wood or rock variant (`tconstruct:slimewood#greenheart`) counts as its material.
  if ($type -eq 'tconstruct:material') { $outs = @("material:$(($r.material -split '#')[0])") }
  elseif ($type -eq 'tconstruct:material_fluid') { $outs = @("material:$($r.output)") }
  elseif ($type -match 'modifier' -and $r.result -is [string]) { $outs = @("modifier:$($r.result)") }
  else {
    foreach ($k in 'result', 'results', 'output', 'outputs', 'byproducts', 'byproduct') {
      if ($r.Contains($k)) { $outs += @(Get-Nodes $r[$k] $false $false) }
    }
  }
  $outs = @($outs | Where-Object { $_ } | Select-Object -Unique)
  if (-not $outs.Count) { continue }
  $req = @($stepReq)
  if ($stations.Contains($type)) { $req += $stations[$type] }
  elseif ($type -match 'modifier') { $req += 'tconstruct:tinker_station' }
  elseif ($type -notin $craftingTypes) { $unknownTypes[$type] = 1 + [int]$unknownTypes[$type] }
  if ([int]$r.temperature -gt 1000) { $req += 'fluid:blazing_blood' }
  # Heated Create recipes need a blaze burner, which needs a captured blaze.
  if ($r.heatRequirement) { $req += 'entity:minecraft:blaze' }
  $parsed.Add([pscustomobject]@{ Id = $id; Slots = $slots; Out = $outs; Req = $req })
}
# Synthetic: Botania mana needs a pool, a spreader and any generating flower.
$parsed.Add([pscustomobject]@{ Id = 'audit:botania_mana'; Req = @(); Out = @('audit:mana'); Slots = @(
  , @('botania:mana_pool', 'botania:diluted_pool', 'botania:fabulous_pool')
  , @('botania:mana_spreader', 'botania:redstone_spreader', 'botania:elven_spreader', 'botania:gaia_spreader')
  , @('endoflame', 'hydroangeas', 'thermalily', 'rosa_arcana', 'munchdew', 'entropinnyum', 'kekimurus', 'gourmaryllia',
      'narslimmus', 'spectrolus', 'dandelifeon', 'rafflowsia', 'shulk_me_not' | ForEach-Object { "botania:$_" })) })

# Earliest act per node, by relaxation.
$act = New-Map; $via = New-Map
foreach ($a in $map.sources.Keys) { foreach ($n in $map.sources[$a]) { if (-not $act.Contains($n) -or $act[$n] -gt [int]$a) { $act[$n] = [int]$a; $via[$n] = 'source' } } }
# An open crop material (see Get-Nodes) is satisfied by anything.
$act['audit:any'] = 1; $via['audit:any'] = 'source'
function Get-SlotAct($alts) { $best = 99; foreach ($n in $alts) { if ($act.Contains($n) -and $act[$n] -lt $best) { $best = $act[$n] } }; $best }
do {
  $changed = $false
  foreach ($p in $parsed) {
    $need = 1
    foreach ($q in $p.Req) { $a = if ($act.Contains($q)) { $act[$q] } else { 99 }; if ($a -gt $need) { $need = $a } }
    if ($need -ge 99) { continue }
    foreach ($s in $p.Slots) { $a = Get-SlotAct $s; if ($a -gt $need) { $need = $a; if ($a -ge 99) { break } } }
    if ($need -ge 99) { continue }
    foreach ($o in $p.Out) { if (-not $act.Contains($o) -or $act[$o] -gt $need) { $act[$o] = $need; $via[$o] = $p.Id; $changed = $true } }
  }
} while ($changed)

$byId = New-Map; foreach ($p in $parsed) { $byId[$p.Id] = $p }
function Get-Chain([string]$node, [int]$depth, [System.Collections.Generic.HashSet[string]]$seen) {
  $pad = '  ' * $depth
  if (-not $act.Contains($node)) { return "$pad- $node (never)" }
  $src = $via[$node]
  if ($src -eq 'source' -or $depth -ge 5 -or -not $seen.Add($node)) { return "$pad- $node (act $($act[$node]), $src)" }
  $p = $byId[$src]
  "$pad- $node (act $($act[$node])) by ``$src``"
  foreach ($q in $p.Req) { Get-Chain $q ($depth + 1) $seen }
  foreach ($s in $p.Slots) {
    $best = $s | Where-Object { $act.Contains($_) } | Sort-Object { $act[$_] } | Select-Object -First 1
    if ($best -and $act[$best] -gt 1 -or ($best -and $via[$best] -ne 'source')) { Get-Chain $best ($depth + 1) $seen }
  }
}

$early = @(); $late = @()
foreach ($k in $map.expect.Keys | Sort-Object { $map.expect[$_] }, { $_ }) {
  $want = [int]$map.expect[$k]
  if (-not $act.Contains($k)) { $late += "- ``$k`` (act $want): never reachable" }
  elseif ($act[$k] -lt $want) { $early += , @($k, $want) }
  elseif ($act[$k] -gt $want) { $late += "- ``$k`` (act $want): only from act $($act[$k])" }
}

$out = [System.Text.StringBuilder]::new()
[void]$out.AppendLine("# Progression audit`n`nRecipes analysed: $($parsed.Count) of $($recipes.Count). Nodes reachable: $($act.Count).`n")
[void]$out.AppendLine("## Skips (reachable before their act): $($early.Count)`n")
foreach ($e in $early) {
  [void]$out.AppendLine("### ``$($e[0])``: act $($act[$e[0]]), expected $($e[1])")
  (Get-Chain $e[0] 0 ([System.Collections.Generic.HashSet[string]]::new())) | ForEach-Object { [void]$out.AppendLine($_) }
  [void]$out.AppendLine()
}
[void]$out.AppendLine("## Late or unreachable: $($late.Count)`n"); $late | ForEach-Object { [void]$out.AppendLine($_) }
[void]$out.AppendLine("`n## Recipe types with no station mapping (treated as hand crafting)`n")
$unknownTypes.Keys | Sort-Object | ForEach-Object { [void]$out.AppendLine("- ``$_``: $($unknownTypes[$_])") }
[void]$out.AppendLine("`n## Reachable in act $ListAct`n")
$inAct = $act.Keys | Where-Object { $act[$_] -le $ListAct } | Sort-Object
$inAct | Group-Object { if ($_ -match '^(material|modifier|fluid|entity):') { $Matches[1] } else { ($_ -split ':')[0] } } | ForEach-Object {
  [void]$out.AppendLine("**$($_.Name)** ($($_.Count)): " + (($_.Group | ForEach-Object { $_ -replace '^(minecraft|tconstruct|material|modifier|fluid|entity):', '' }) -join ', ') + "`n")
}
$report = Join-Path $root 'run/audit-report.md'
[IO.File]::WriteAllText($report, $out.ToString())
Write-Output "Skips: $($early.Count); late or unreachable: $($late.Count); unmapped types: $($unknownTypes.Count); act $ListAct nodes: $(@($inAct).Count)"
foreach ($e in $early) { Write-Output "  SKIP $($e[0]): act $($act[$e[0]]) (expected $($e[1])) via $($via[$e[0]])" }
Write-Output "Report: $report"
if ($early.Count) { exit 1 }
