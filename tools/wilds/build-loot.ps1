# Builds the Wilds loot tables (P13-L27, docs/knowledge/hub-wilds.md):
# kubejs/data/starcrumbs/loot_tables/wilds/<tier>_act<N>.json and the parts they
# share. This script is the one source: edit it, run
#   pwsh tools/wilds/build-loot.ps1
# then `packwiz refresh`, the smoke test with -Dump and the audit (the audit
# reads these tables as sources of their act, so it catches any item that
# would open a later act early).
# Rule (D-273): sideways, never ahead. A table for act N holds more of what
# act N already has, wild-only goods (other biomes' plants, decor, discs,
# sherds, food), relics and guides; nothing from a later act.
param([string]$Out = (Join-Path $PSScriptRoot '../../kubejs/data/starcrumbs/loot_tables/wilds'))
$parts = Join-Path $Out 'parts'
New-Item -ItemType Directory -Force $parts | Out-Null
function I($name, $w, $min, $max) { if ($null -eq $min) { "{ ""type"": ""minecraft:item"", ""name"": ""$name"", ""weight"": $w }" } else { "{ ""type"": ""minecraft:item"", ""name"": ""$name"", ""weight"": $w, ""functions"": [{ ""function"": ""minecraft:set_count"", ""count"": { ""min"": $min, ""max"": $max } }] }" } }
function T($name, $w) { "{ ""type"": ""minecraft:loot_table"", ""name"": ""$name"", ""weight"": $w }" }
function G($name, $w) { "{ ""type"": ""minecraft:tag"", ""name"": ""$name"", ""expand"": true, ""weight"": $w }" }
function E($w) { "{ ""type"": ""minecraft:empty"", ""weight"": $w }" }
function Book($w, $levels, $treasure) { "{ ""type"": ""minecraft:item"", ""name"": ""minecraft:book"", ""weight"": $w, ""functions"": [{ ""function"": ""minecraft:enchant_with_levels"", ""levels"": $levels, ""treasure"": $treasure }] }" }
function Pool($name, $rolls, $entries) {
  "    {`n      ""name"": ""$name"",`n      ""rolls"": $rolls,`n      ""entries"": [`n        " + ($entries -join ",`n        ") + "`n      ]`n    }"
}
function Write-Table($path, $pools) {
  $text = "{`n  ""type"": ""minecraft:chest"",`n  ""pools"": [`n" + ($pools -join ",`n") + "`n  ]`n}`n"
  [IO.File]::WriteAllText($path, $text)
}
function Part($name, $entries) { Write-Table (Join-Path $parts "$name.json") @(Pool "starcrumbs:wilds/$name" 1 $entries) }

# ---- supplies: more of what the opener's act already has (cumulative) ----
Part 'supplies_act1' @(
  (I minecraft:bone_meal 4 4 10), (I minecraft:string 3 3 8), (I minecraft:flint 2 2 6), (I minecraft:clay_ball 3 4 12),
  (I minecraft:paper 2 3 8), (I minecraft:torch 3 4 12), (I minecraft:leather 2 2 5), (I minecraft:feather 2 2 6),
  (I minecraft:experience_bottle 2 1 3), (I minecraft:spruce_log 2 4 12), (I minecraft:birch_log 2 4 12),
  (I minecraft:charcoal 2 2 6), (I minecraft:wheat_seeds 1 4 8), (I minecraft:pumpkin_seeds 1 2 4),
  (I minecraft:beetroot_seeds 1 2 6), (I minecraft:gunpowder 1 1 3), (I tconstruct:grout 2 4 12),
  (I tconstruct:seared_brick 1 4 8), (I minecraft:ender_pearl 1))
Part 'supplies_act2' @(
  (T starcrumbs:wilds/parts/supplies_act1 10), (I minecraft:iron_nugget 4 6 18), (I minecraft:iron_ingot 2 1 3),
  (I minecraft:copper_ingot 3 2 6), (I minecraft:gold_nugget 3 4 12), (I create:andesite_alloy 3 4 10),
  (I create:shaft 2 4 8), (I create:cogwheel 2 2 6), (I minecraft:lantern 2 1 3), (I minecraft:chain 1 2 6),
  (I minecraft:emerald 1 1 2))
Part 'supplies_act3' @(
  (T starcrumbs:wilds/parts/supplies_act2 12), (I create:zinc_nugget 3 4 10), (I create:brass_nugget 2 3 8),
  (I minecraft:slime_ball 3 2 5), (I tconstruct:sky_slime_ball 2 1 3), (I minecraft:honeycomb 2 2 4),
  (I minecraft:honey_bottle 1 1 2), (I botania:manasteel_nugget 2 3 8), (I botania:mana_powder 1 2 6),
  (I botania:livingwood_twig 1 2 6), (I botania:white_petal 1 2 6), (I botania:pink_petal 1 2 6), (I minecraft:candle 1 1 3))
Part 'supplies_act4' @(
  (T starcrumbs:wilds/parts/supplies_act3 14), (I minecraft:quartz 3 4 12), (I minecraft:glowstone_dust 2 4 10),
  (I minecraft:nether_wart 2 2 6), (I minecraft:blaze_powder 2 2 6), (I tconstruct:cobalt_nugget 2 3 9),
  (I minecraft:amethyst_shard 2 2 6), (I minecraft:lapis_lazuli 2 3 9), (I apotheosis:gem_dust 1 2 6),
  (I irons_spellbooks:arcane_essence 2 1 4), (I minecraft:ghast_tear 1 1 2), (I minecraft:soul_lantern 1 1 3),
  (I minecraft:diamond 1), (Book 2 '{ "min": 5, "max": 20 }' 'false'))
Part 'supplies_act5' @(
  (T starcrumbs:wilds/parts/supplies_act4 16), (I tconstruct:manyullyn_nugget 2 2 6), (I tconstruct:hepatizon_nugget 2 2 6),
  (I tconstruct:knightslime_nugget 1 2 6), (I tconstruct:queens_slime_nugget 1 2 6), (I botania:terrasteel_nugget 1 1 3),
  (I create:blaze_cake 1 1 2), (I minecraft:magma_cream 2 2 6), (I minecraft:blaze_rod 2 2 4),
  (I tconstruct:ichor_slime_ball 1 1 3), (Book 2 '{ "min": 15, "max": 30 }' 'false'))
Part 'supplies_act6' @(
  (T starcrumbs:wilds/parts/supplies_act5 18), (I minecraft:end_stone 2 8 16), (I minecraft:chorus_fruit 2 4 8),
  (I minecraft:popped_chorus_fruit 1 4 8), (I tconstruct:ender_slime_ball 2 1 3), (I ae2:certus_quartz_crystal 2 2 6),
  (I botania:elementium_nugget 1 3 8), (I minecraft:purpur_block 1 8 16), (I minecraft:shulker_shell 1),
  (I minecraft:dragon_breath 1 1 2), (Book 2 '30' 'true'))

# ---- wild-only goods: the same in every act ----
Part 'garden' @(
  (I minecraft:cherry_sapling 3 1 2), (I minecraft:jungle_sapling 3 1 2), (I minecraft:acacia_sapling 3 1 2),
  (I minecraft:dark_oak_sapling 3 2 4), (I minecraft:mangrove_propagule 2 1 2), (I minecraft:azalea 2 1 2),
  (I minecraft:flowering_azalea 2 1 2), (I minecraft:cactus 2 1 3),
  (I minecraft:sweet_berries 2 3 8), (I minecraft:glow_berries 1 2 5),
  (I minecraft:cocoa_beans 2 2 5), (I minecraft:pink_petals 2 2 6), (I minecraft:pitcher_pod 1), (I minecraft:torchflower_seeds 1 1 2),
  (I minecraft:spore_blossom 1), (I minecraft:moss_block 2 2 6), (I minecraft:big_dripleaf 1 1 2), (I minecraft:small_dripleaf 1 1 3),
  (I minecraft:lily_of_the_valley 1 1 3), (I minecraft:allium 1 1 3), (I minecraft:blue_orchid 1 1 3), (I minecraft:red_tulip 1 1 3),
  (I minecraft:orange_tulip 1 1 3), (I minecraft:pink_tulip 1 1 3), (I minecraft:white_tulip 1 1 3), (I minecraft:sunflower 1 1 2),
  (I minecraft:lilac 1 1 2), (I minecraft:rose_bush 1 1 2), (I minecraft:peony 1 1 2), (I minecraft:lily_pad 1 2 4),
  (I minecraft:sea_pickle 1 2 4), (I minecraft:kelp 1 3 8), (I minecraft:melon_seeds 1 2 4),
  (I farmersdelight:wild_cabbages 1 1 2), (I farmersdelight:wild_tomatoes 1 1 2), (I farmersdelight:wild_onions 1 1 2),
  (I farmersdelight:wild_rice 1 1 2), (I farmersdelight:wild_carrots 1 1 2), (I farmersdelight:wild_potatoes 1 1 2),
  (I farmersdelight:wild_beetroots 1 1 2), (G starcrumbs:wilds/garden 3))
Part 'pantry' @(
  (I farmersdelight:apple_pie 2), (I farmersdelight:sweet_berry_cheesecake 2), (I farmersdelight:sweet_berry_cookie 3 4 8),
  (I farmersdelight:mixed_salad 2 1 2), (I farmersdelight:stuffed_potato 2 1 3), (I farmersdelight:shepherds_pie_block 1),
  (I farmersdelight:roast_chicken_block 1), (I minecraft:baked_potato 3 3 8), (I minecraft:pumpkin_pie 2 1 3),
  (I minecraft:cake 1), (I minecraft:cooked_salmon 2 2 5), (I minecraft:bread 3 2 6), (I minecraft:beetroot_soup 1),
  (G starcrumbs:wilds/pantry 2))
Part 'decor' @(
  (I minecraft:painting 2 1 2), (I minecraft:item_frame 2 2 4), (I minecraft:flower_pot 2 2 4), (I minecraft:decorated_pot 1),
  (I farmersdelight:canvas_rug 2 2 4), (I farmersdelight:full_tatami_mat 1 2 4), (I farmersdelight:canvas_sign 1 1 3),
  (I create:white_seat 1), (I create:red_seat 1), (I create:yellow_seat 1), (I create:blue_seat 1),
  (I create:tiled_glass 1 4 12), (I create:framed_glass 1 4 12), (I minecraft:mud_bricks 1 8 16), (I minecraft:bookshelf 1 1 3),
  (I minecraft:white_glazed_terracotta 1 4 8), (I minecraft:orange_glazed_terracotta 1 4 8), (I minecraft:light_blue_glazed_terracotta 1 4 8),
  (I minecraft:yellow_glazed_terracotta 1 4 8), (I minecraft:pink_glazed_terracotta 1 4 8), (I minecraft:cyan_glazed_terracotta 1 4 8),
  (I minecraft:red_dye 1 2 6), (I minecraft:yellow_dye 1 2 6), (I minecraft:blue_dye 1 2 6), (I minecraft:green_dye 1 2 6),
  (I minecraft:pink_dye 1 2 6), (I minecraft:purple_dye 1 2 6), (I minecraft:orange_dye 1 2 6), (I minecraft:light_blue_dye 1 2 6),
  (I minecraft:lime_dye 1 2 6), (I minecraft:magenta_dye 1 2 6), (I minecraft:cyan_dye 1 2 6), (I minecraft:brown_dye 1 2 6),
  (I minecraft:white_dye 1 2 6), (I minecraft:black_dye 1 2 6), (G starcrumbs:wilds/decor 6))
$sherds = 'angler','archer','arms_up','blade','brewer','burn','danger','explorer','friend','heart','heartbreak','howl','miner','mourner','plenty','prize','sheaf','shelter','skull','snort'
Part 'curios' (@(
  (I minecraft:music_disc_13 1), (I minecraft:music_disc_mall 1), (I minecraft:music_disc_stal 1), (I minecraft:music_disc_blocks 1),
  (I minecraft:music_disc_chirp 1), (I minecraft:music_disc_wait 1), (I minecraft:music_disc_ward 1), (I minecraft:music_disc_otherside 1),
  (I minecraft:music_disc_relic 1), (I minecraft:globe_banner_pattern 2), (I minecraft:name_tag 3),
  '{ "type": "minecraft:item", "name": "minecraft:goat_horn", "weight": 2, "functions": [{ "function": "minecraft:set_instrument", "options": "#minecraft:regular_goat_horns" }] }'
) + @($sherds | ForEach-Object { I "minecraft:$($_)_pottery_sherd" 1 }))
Part 'trims' @('coast','wild','wayfinder','host','shaper','raiser','dune','sentry' | ForEach-Object { I "minecraft:$($_)_armor_trim_smithing_template" 1 })

# ---- relics and guides ----
Part 'relic_common' @((I starcrumbs:relic_wind_feather 3 1 2), (I starcrumbs:relic_starglass 2))
Part 'relic_rare' @((I starcrumbs:relic_clockwork_heart 1), (I starcrumbs:relic_moon_idol 1))
Part 'guides_act1' @((I starcrumbs:wild_chart 1))
Part 'guides' @((I starcrumbs:wild_chart 2), (I starcrumbs:wayfinder_village 2), (I starcrumbs:wayfinder_dungeon 1))

# ---- brushed blocks: exactly one item, safe in every act ----
Write-Table (Join-Path $Out 'dig.json') @(Pool 'starcrumbs:wilds/dig' 1 (@(
  (I starcrumbs:relic_wind_feather 2), (I starcrumbs:relic_starglass 1), (I minecraft:music_disc_relic 1), (I minecraft:globe_banner_pattern 1)
) + @($sherds | ForEach-Object { I "minecraft:$($_)_pottery_sherd" 2 })))

# ---- the 18 tables a wild chest rolls ----
$tiers = @{
  common = @{ sup = '{ "min": 2, "max": 3 }'; wild = '{ "min": 1, "max": 2 }'; goods = @(4,3,3,1,0); relic = @(8,0,0,92); guide = 4 }
  rare   = @{ sup = '{ "min": 3, "max": 4 }'; wild = '{ "min": 2, "max": 3 }'; goods = @(3,3,3,2,0); relic = @(15,6,0,79); guide = 10 }
  epic   = @{ sup = '{ "min": 4, "max": 5 }'; wild = '{ "min": 3, "max": 4 }'; goods = @(3,2,3,3,1); relic = @(30,25,10,35); guide = 20 }
}
foreach ($tier in 'common','rare','epic') {
  $c = $tiers[$tier]
  foreach ($n in 1..6) {
    $goods = @((T starcrumbs:wilds/parts/garden $c.goods[0]), (T starcrumbs:wilds/parts/pantry $c.goods[1]), (T starcrumbs:wilds/parts/decor $c.goods[2]), (T starcrumbs:wilds/parts/curios $c.goods[3]))
    if ($c.goods[4]) { $goods += T starcrumbs:wilds/parts/trims $c.goods[4] }
    $relic = @()
    if ($c.relic[0]) { $relic += T starcrumbs:wilds/parts/relic_common $c.relic[0] }
    if ($c.relic[1]) { $relic += T starcrumbs:wilds/parts/relic_rare $c.relic[1] }
    if ($c.relic[2]) { $relic += I starcrumbs:relic_drift_crown $c.relic[2] }
    $relic += E $c.relic[3]
    $guide = if ($n -eq 1) { 'guides_act1' } else { 'guides' }
    Write-Table (Join-Path $Out "$($tier)_act$n.json") @(
      (Pool "starcrumbs:wilds/$($tier)_act$n/supplies" $c.sup @(T "starcrumbs:wilds/parts/supplies_act$n" 1)),
      (Pool "starcrumbs:wilds/$($tier)_act$n/goods" $c.wild $goods),
      (Pool "starcrumbs:wilds/$($tier)_act$n/relic" 1 $relic),
      (Pool "starcrumbs:wilds/$($tier)_act$n/guide" 1 @((T "starcrumbs:wilds/parts/$guide" $c.guide), (E (100 - $c.guide)))))
  }
}
Get-ChildItem $Out -Recurse -Filter *.json | ForEach-Object { $null = Get-Content $_.FullName -Raw | ConvertFrom-Json }
'ok ' + (Get-ChildItem $Out -Recurse -Filter *.json).Count
