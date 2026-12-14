> **Summary.** The structures of the Wilds (P13 L26, D-263 to D-272): ten Integrated Villages and a curated set of 54 IDAS structures, placed only past 1200 blocks, with Quark trimmed to its blocks. Metal stock in every template is swapped for Create look-alikes, spawners roll only Act 1 mobs, and villagers trade cozy goods that never pay out emeralds. This page lists what ships, how big it is, how to tune it and what L29 measured once terrain existed (D-293 to D-302) and how Q2 measured and raised density (D-480). Loot tables are L27's ([research note](research/notes/2026-12-13-p13-l26-structures.md) has the full list).

# Wilds structures

The Wilds are the wild floating islands past about 1000 blocks ([world-archipelago.md](world-archipelago.md)). L24 shapes them and owns `#starcrumbs:wilds`. This lote decides what stands on them.

## Mods

| Mod | Version | Side | Role |
|---|---|---|---|
| Integrated API | 1.10.1 | both | structure engine: jigsaw size, spread placement, spawner lists, map trades |
| Integrated Villages | 1.4.0+1.20.1-forge | both | the villages; its config turns vanilla villages off |
| Integrated Patches | 1.3.0 | both | compatibility fixes for the Integrated mods |
| Moonlight | 1.20-2.16.39-forge | both | library for Supplementaries |
| Supplementaries | 1.20-3.1.45-forge | both | blocks the village templates place (jars, signposts, flax, awnings) |
| IDAS | 1.13.0+1.20.1 | both | single structures: inns, castles, workshops, camps |
| Zeta | 1.0-31 | both | library for Quark |
| Quark | 4.0-462 | both | blocks the IDAS and Minka templates place; every module off |
| VillagersTradingPlus | 1.1.1 | both | datapack villager trades |

All Integrated mods are ARR; packwiz links them from Modrinth and ships no jar.

## What generates

Every structure set uses `integrated_api:advanced_random_spread` with `min_distance_from_world_origin: 1200`, so nothing spawns in the Commons or on the player islands (under 1000 blocks) [measured in L29: the nearest village from 0,0 was 1258 blocks out, and `/archipelago selftest` reads the distance from every set].

Over the void the surface heightmap is the empty world floor, so a surface structure whose start column was void landed at y -64, under the islands: 11 of 20 starts in one 2000-block square [measured]. Every kept surface structure of both mods now carries `min_y_allowed: 40` with a terrain check of at least one chunk (`tools/wilds/build-structure-floors.ps1` writes the overrides into `kubejs/data/<mod>/worldgen/structure/`); after it, 0 of 34 starts in three squares sat below y 40 [measured, `/archipelago census`]. The airship village starts at a fixed y 190 instead of 100 above the surface (D-295).

### Integrated Villages (D-264)

| Village | Jigsaw size | Max radius | Set | Weight | Biomes |
|---|---|---|---|---|---|
| tavern_village | 22 | 75 | regular_villages | 2 | `#starcrumbs:wilds` |
| marketstead_village | 11 | 128 (was 200) | regular_villages | 2 | `#starcrumbs:wilds` |
| cabin_village | 13 | 128 (was 200) | regular_villages | 1 | its theme (taiga, snowy) |
| mossy_mounds | 25 | 125 | regular_villages | 1 | its theme (forest, birch) |
| oasis_village | 16 (was 17) | 128 (was 250) | regular_villages | 1 | its theme (desert, badlands) |
| kutcha_village | 16 (was 18) | 128 (was 200) | regular_villages | 1 | its theme (savanna, jungle) |
| clockwork_village | 16 | 125 | regular_villages | 1 | its theme |
| mediterranean_village | 16 (was 25) | 128 (was 200) | regular_villages | 1 | its theme |
| quark/minka_village | 13 | (default) | regular_villages | 1 | its theme (cherry) |
| airship_village | 30 | 125 | air_villages | 1 | `#starcrumbs:wilds`; starts at absolute y 190 (box y 165 to 230 measured) |

- `regular_villages`: spacing 14, separation 7 (D-480; was 18 / 10 (D-413), 22 / 14, 26 / 19; L26 28 / 20, L29 denser because islands reject most starts, D-295). `air_villages`: spacing 56, separation 32 (D-413; was 64 / 40, 115 / 90): an airship needs no island, so it is the one structure that can greet a player crossing open sky.
- Off: pirate, pirate ocean, sunken, swamp and mangrove villages. They need sea level or water to stand on (`integrated_api:disabled_structures`, empty biome tags).
- Max radius 128 means a village can reach 128 blocks from its centre; on a small island the jigsaw stops where pieces fail the terrain check. L24 islands of about 100 blocks across hold a compact village [inferred].

### IDAS (D-265)

| Set | Spacing / separation | Kept |
|---|---|---|
| `idas_common` | 14 / 7 (D-413; was 18 / 10, 21 / 12; L26 24 / 14) | abandoned_vineyard, abandonedhouse, apothecary_abode, bearclaw_inn, beekeepers_house, botanist, brickhouse, castle, desert_ruins, dig_site (2), enchantingtower, farmhouse, hermits_hollow, hunters_cabin, mason_house, redhorn_guild, ruined_church, ruined_fort, ruined_well, the_log, treetop_tavern, tudor_pub, wacky_wares, winter_wagon, witches_treestump, wizard_tower |
| `idas_small` | 15 / 8 (D-413; was 20 / 12, 26 / 20; L26 28 / 18) | abandoned_lighthouse, ancient_statue (3), forest_den, polar_bear_den, cottage, desert_camp (4), desert_market (3), frozen_crypt, lumber_camp (acacia, birch, dark_oak, jungle, oak, spruce), snifferhenge, train_ruins, washing_camp |
| `idas_rare` | 28 / 14 (D-480; was 36 / 18 (D-413), 48 / 24, 45 / 20) | bazaar, tinkers_workshop, windswept_shrine |

IDAS jigsaw sizes are 1 to 4 for almost all of them (one building), 5 for windswept_shrine, 8 for tinkers_workshop and 9 for the bazaar. Each keeps its own `#idas:has_structure/*` biome tag.

Off (29, in `integrated_api:disabled_structures`): every Nether, ocean and underground structure (they need a sea, a cave or the Nether); fishermans_lodge (water); haunted_manor, labyrinth, tree_of_wisdom, collectors_museum, desert_pyramid, ancient_mines, ruins_of_the_deep, tinkers_citadel (large dungeons, overlap the Act 5 hub dungeons, heavy loot); pillager_camp and pillager_fortress (illagers, emerald loot); the BoP and BYG lumber camps (mods absent); the Ars Nouveau and Ice and Fire structures (mods absent).

## Placement and biomes (D-263)

- Neutral structures (tavern, marketstead, airship villages) use only `#starcrumbs:wilds`. Themed ones keep their theme biome tags, so a snowy Wilds island gets cabins and a desert one gets an oasis. Every reference is `required: false`: a missing tag never breaks loading.
- L24 owns `#starcrumbs:wilds` (`kubejs/data/starcrumbs/tags/worldgen/biome/wilds.json`). This lote ships no stand-in tag. Until L24 merges, the neutral villages have no biome and the themed ones only their themes.
- Every theme biome a Wilds island uses must also be a Wilds biome, or the structure there never finds an island. The selftest reports any kept structure that shares no biome with `#starcrumbs:wilds` once the tag exists.

## How to tune

| Want | Change |
|---|---|
| more or fewer villages | `spacing` / `separation` in `kubejs/data/integrated_villages/worldgen/structure_set/regular_villages.json` (keep separation below spacing) |
| a village type more often | its `weight` in the same file |
| more or fewer IDAS buildings | `kubejs/data/idas/worldgen/structure_set/idas_{common,small,rare}.json` |
| a structure allowed lower or higher | `pwsh tools/wilds/build-structure-floors.ps1 -MinY <y>` (or `-AirshipY`), then `packwiz refresh` |
| move the Wilds edge | `min_distance_from_world_origin` in every set above (blocks from 0,0) |
| smaller villages | `size` (jigsaw depth) and `max_distance_from_center` in `kubejs/data/integrated_villages/worldgen/structure/<village>.json` |
| turn a structure off | add its id to `kubejs/data/integrated_api/tags/worldgen/structure/disabled_structures.json` (also blocks `/locate`) |
| what a spawner rolls | `kubejs/data/<ns>/integrated_structure_spawners/<list>.json` |

The structure files are regenerated by scripts kept out of the repo (they read the mod jars); edit the files directly.

## Spawners and mobs (D-268)

- IDAS spawners that roll through `integrated_api:spawner_randomizing_processor` read the lists in `kubejs/data/idas/integrated_structure_spawners/`: `generic` (zombie 15, skeleton 10, spider 5), `pillager` (skeleton 10, spider 5), `frozen_crypt` (skeleton), `wizard_tower` (skeleton), `tinkers_workshop` and `tinkers_workshop_tuff` (skeleton 10, zombie 10). The originals rolled strays (zinc, Act 3), pillagers, vindicators and Quark wraiths.
- Integrated Villages keep their own generic list (zombie 15, skeleton 10).
- Spawners fixed in the NBT, with no randomizer: abandonedhouse (cave spider, zombie villager, zombie), farmhouse (zombie villager), brickhouse (spider). All Act 1 mobs.
- Mobs placed in templates: pillagers (8 in hunters_cabin, 2 in apothecary_abode), illusioners (4 in apothecary_abode), zoglins (3 in wizard_tower), witches (2 in witches_treestump), wandering traders (3) and snow golems (2) in winter_wagon, zombie villagers (5 in farmhouse), Quark forgotten (6 in tinkers_workshop), Iron's Spells priests (6, in village houses). Placed mobs are one-off, not farms. Witches are the Act 2 emerald source; a few placed ones are a trickle. The witches_treestump spawn override that let witches respawn there is removed. Priests become clerics (D-271).
- No blaze, slime, wither skeleton, stray or other later-act mob comes from a Wilds spawner.

## The hoard swap and the fixture trickle (D-269)

`kubejs/data/starcrumbs/worldgen/processor_list/wilds/hoard_swap.json` holds 87 `integrated_api:random_replace_with_properties_processor` rules (probability 1, blockstate kept). The same rules are appended to the 25 processor lists the kept templates use, and to three pools that used `minecraft:empty`.

| In the template | Becomes |
|---|---|
| iron, gold, emerald, diamond, lapis, redstone, brass, zinc blocks | Create industrial iron, polished cut ochrum, veridium, asurine, crimsite |
| raw iron, gold, copper, zinc blocks | crimsite, ochrum, veridium, asurine |
| copper blocks (all ages, waxed) and cut copper | Create copper shingles and tiles |
| Quark raw metal bricks | Create cut crimsite, ochrum, veridium bricks |
| every metal and gem ore | stone or deepslate |
| anvils, lodestone, jukebox, gilded blackstone, lightning rod, amethyst | grindstone, chiseled stone bricks, note block, blackstone, end rod, purpur |

Kept on purpose: lanterns, chains, iron bars, rails, iron doors and trapdoors, hoppers, bells, smithing tables, blast furnaces, cauldrons, pressure plates, tripwire hooks, pistons. They are what makes a village look lived in. They melt into a little Act 2 metal; the Wilds sit past 1000 blocks of open void, an Act 2 trip, and each structure holds a finite amount (the audit maps them as Act 2 sources). The Create stones crush into metal only with the crushing wheel, Act 3. L29 measured it: an airship village held 345 lanterns and 75 chains, about 415 ingots melted, so lanterns and chains no longer melt (D-301); one airship now yields about 7 ingots, the Tinker's Workshop about 26 and a castle about 46 iron and 10 gold [measured counts, `/archipelago inspect`].

## Villagers (D-270, D-271)

- VillagersTradingPlus replaces all 13 vanilla professions, the Friends and Foes beekeeper and the AE2 fluix researcher (`kubejs/data/starcrumbs/default_villager_trades/`); the researcher paid emeralds for certus and sold meteorite compasses, and now sells glass. Novice trades are barters for what an Act 1 island grows (wheat, seeds, cobblestone, logs, string); higher levels take emeralds. Results are food, Farmer's Delight seeds and dishes, flax, dyes, wool, banners, books, decor and maps. No trade sells metal, gear, enchanted books, potions or totems, and none pays emeralds.
- Cartographers sell a map to the nearest Wilds village (structure tag `starcrumbs:wilds/map_villages`, airship and Minka villages included since L29 so the search ends near: 13 ms to an airship against 2.4 to 4.7 s to the nearest ground village 5 to 6.5 km out [measured]) and, through Integrated API, maps to the castle, Tinker's Workshop, treetop tavern, bearclaw inn and bazaar. Wandering traders sell no structure maps: a map makes the server search for a structure the moment the offer is made, and near the hub it searches void.
- Farmer's Delight farmers no longer buy crops for emeralds (`enableFarmerFDTrades = false`).
- Mods can still append trades after VillagersTradingPlus (Friends and Foes pays emeralds for honey). When the server has started, `kubejs/server_scripts/wilds_structures.js` rolls every villager listing and blanks any that can give metal, gear, an enchanted book, a totem or emeralds; the log line `wilds_structures: N villager trade(s) blanked` names them.
- Iron golems drop 0 to 2 poppies and do not melt in the smeltery (`tconstruct:smeltery/entity_melting/iron_golem` removed).
- Iron's Spells priests become clerics when they spawn (with 1 xp, so they keep the job without a brewing stand): they would drop arcane essence, an Act 4 material.
- Cats stay; no guard mod.

## Quark and Supplementaries (D-266, D-272)

- Quark: all ten categories off in `config/quark-common.toml`, plus the Q button, onboarding and the Terrablender region. Zeta hides disabled content. The blocks stay registered for the templates (tested). Every Quark module off means no Quark worldgen, mobs, recipes or tweaks.
- Supplementaries: cave urns and the red merchant off; wild flax and way signs on. Its recipes are decor and pass the audit with 0 skips.

## Paths (D-362, D-410 to D-412)
Moog's Paths (`mods/mp-moogs-paths.pw.toml`, server logic, CC0) lays our own road and seven biome-family trails across the islands, plus paths out of every village, IDAS building and Supplementaries way sign, with our roadside decorations. The mod's own networks are off. Airship villages get no roads: they float. Everything about them, with numbers and how to tune: [wilds-paths.md](wilds-paths.md).

## Ties to existing systems (pillar 6)

| Mod | Tied to |
|---|---|
| Integrated Villages | Create (contraptions in marketstead and clockwork villages, Create stone palette), Farmer's Delight (kitchens, trades), the Market (emeralds are spent here, never earned) |
| IDAS | Tinkers (Tinker's Workshop), the Market (bazaar, maps cost emeralds), Friends and Foes (beekeeper's house), Create (stone look-alikes) |
| Supplementaries | Farmer's Delight and Create (flax, milled into string), the Bestiary (jars and cages hold mobs), navigation (way signs point to structures) |
| VillagersTradingPlus | Farmer's Delight (seeds, dishes), the Market (emerald sink), Littlestar (map purchase and first village are sticker candidates for L27) |
| Quark | only as a block library for the templates |

## What L29 measured (D-293 to D-302)

- Every set starts past 1200 blocks; nothing in the Commons or Open Sky (`/archipelago selftest`, 62 kept structures, all with a Wilds biome).
- Structures stand on islands: 0 starts below y 40 after the floor overrides (34 starts sampled). Villages on a small island stop at its edge; an airship village floats with about a quarter of its footprint over the void, by design.
- No pirate, sunken, swamp or mangrove village, no Nether or ocean IDAS structure, and no structure of Iron's Spells, Mowzie's Mobs, Friends and Foes or Apotheosis (D-294).
- Iron per village after D-301: see "The hoard swap and the fixture trickle" above.
- Searches run on the server thread. Guides search 16 placement cells (D-295); a search that finds nothing costs up to about 5 s at 16 cells. VillagersTradingPlus searches 100 cells for a cartographer map, so the map tag keeps the airship village, the most common village.
- `/locate structure #starcrumbs:wilds/...` is refused by Integrated API because the tags list disabled structures; operators locate one id at a time.
## What Q2 measured (D-480)

kitsuneislife still found few structures. `/worldmap structures` maps every start in a square and says why each other placement cell failed; `tools/world/render-map.ps1` draws it (one glyph per family, a legend, a count per structure). Seed 20261214, fresh world per run [measured]:

| Square | Starts | Per km2 | Distinct | Nearest neighbour (mean) | Villages |
|---|---|---|---|---|---|
| 2000 x 2000 from 1200, -1000, before | 16 | 4.0 | 11 | 371 | 0 |
| same, after | 26 | 6.5 | 17 | 243 | 3 |
| 4000 x 4000 from 1100, -2000, before | 70 | 4.4 | 25 | 279 | 1 |
| same, after | 96 | 6.0 | 31 | 211 | 8 + 1 airship |

Before: ![2k before](img/q2-wilds-2k-before.png) ![4k before](img/q2-wilds-4k-before.png)
After: ![2k after](img/q2-wilds-2k-after.png) ![4k after](img/q2-wilds-4k-after.png)

What was real:
- **Void.** 536 of 1002 candidate chunks in the 4k square sat over void: the Wilds are 43 to 44% land. A placement cell over the void is simply lost; it is the price of islands, and spacing is the only lever.
- **Continental checks.** Integrated API refuses a start unless every chunk in a square around it has ground above y 40 (our floor, D-295), a valid biome and a small height spread. The mods ship radius 2 or 3 for villages (a 5x5 or 7x7 chunk square of flat land) and a height spread of 10 for IDAS, which few floating islands offer: only 1 village start from 157 candidates, and 66 of 263 IDAS building candidates refused on land that fit their biome. `tools/wilds/build-structure-floors.ps1` now caps every check radius at 1 (3x3 chunks) and lifts IDAS's height spread to 16. A village height spread of 32 changed nothing (same seed, same starts): the 3x3 land square is the limit, not slope.
- **Villages and rare buildings too sparse for what survives.** Villages went from spacing 18 / 10 to 14 / 7, IDAS rare from 36 / 18 to 28 / 14.
- **Biomes.** About 11% of IDAS candidates sat on a biome no structure of that set takes (34 of 263 common, 27 of 268 small). Left as is: themed buildings on the right biome are the point.

What is perception:
- Most starts are small: 51 of 96 are IDAS small sites (dens, wagons, a sniffer henge, statues), one building each. A village is still one per 2 km2.
- `idas_ocean`, `idas_underground` and `idas_underground_rare` never start on floating islands (0 of 171 candidates), and Supplementaries way signs started nowhere (0 of 107).
- Nothing starts within 1200 blocks of 0,0, and lighthouses land a player at about 1000.

Starts stay on the islands: the lowest bounding box in the after square is 34, the Tinker's Workshop basement, and every village box starts at y 87 or higher. Cost: the scan loads only the candidate chunks to `STRUCTURE_STARTS`, 4.7 s for the 2k square (279 chunks) and 11.7 s for the 4k (1125) on the server thread; an operator command for planning, not for play. Raw runs: [research note](research/notes/2026-12-14-q2-wilds-flight.md).
