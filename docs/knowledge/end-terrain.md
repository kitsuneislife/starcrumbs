> **Summary.** Study of the Act 6 End (lote Q2, 2026-12-14, D-490 to D-492): what the progression needs from it, the terrain options for Forge 1.20.1, and the Nullscape spike. End cities are required (structure quest, shulker shells, the elytra and the dragon head of the Last Gate key), so they stay and stay findable. Recommendation, built on `feat/q2-end-terrain`: Nullscape, a 0.4 MB terrain data mod with vanilla blocks only, plus two biome tags; nothing to strip. Cost: End chunk generation about 3 to 6 times slower. Raw notes and every source: [research/notes/2026-12-14-end-terrain.md](research/notes/2026-12-14-end-terrain.md).

# End terrain (Q2)

## The request
kitsuneislife, after the Nether lote (D-460): give the End the same treatment; he guessed it is as raw as the Nether was. If progression does not send players to End cities, better; if it does, give it the Nether treatment.

## What the progression needs from the End
Read from `tools/quests/act6_end.jsonc`, the Act 6 scripts and recipes [measured]; table with sources in the raw notes.
- **The main island:** the dragon kill gates scales (bed bombing, Dragonborn), dragon's breath (Unbreakable, infused breath, the Ascension key) and the dragon heart (awakened draconium, D-155).
- **End cities: yes, required.** Quest `end_city` is a structure task that opens the shulker, elytra and Citadel quests. Shulker shells feed Unbreakable and Shulking (the legend, D-037), the four AE2 presses and the wyvern tier (D-155); the Market sells shells only after the shulker quest. The End ship's elytra gives Wings (legend armor) and opens the Chaos Guardian quest; its dragon head is part of the Last Gate key. The Ascension pays these back only after the finale.
- **Other outer-End content:** chorus fruit (quest `outer`), Tinkers ender slime islands (the awakening), Cataclysm's Ruined Citadel (void cores, the gauntlet, both in the Last Gate key), Draconic chaos islands every 10,000 blocks (D-157), End stone and certus for AE2.
- So the End is a required destination for every team, and the treatment must keep cities, ships, the Citadel, slime islands and chaos islands generating and findable.

## Constraints from the pack
- The End is Skyblock Builder's "default" End (D-028): its preset builds a vanilla `TheEndBiomeSource` with the vanilla End noise settings [measured in the jar]. **A datapack's `dimension/the_end.json` does replace the preset's End** [measured: with Nullscape the End runs a `MultiNoiseBiomeSource` with its biomes]. This corrects the inference in [nether-biomes.md](nether-biomes.md) that the preset stem wins; Incendium's dimension file would probably apply too [inferred].
- Already in the End: YUNG's Better End Island (dragon island, code only), Moog's End Structures (`#is_end`), the Citadel (End highlands and midlands), Tinkers slime islands (four vanilla outer biomes), Draconic chaos islands, comets and ore (`#is_end`) (D-096).
- The portal is crafted (D-149); the End is shared by all teams; depth before breadth (vision pillar 6).

## Options compared
| Option (Forge 1.20.1) | Look | Terrain | Cost | Fits the Skyblock End | Strip work | Verdict |
|---|---|---|---|---|---|---|
| **Nullscape** 1.2.8 (Stardust Labs License) | 3 biomes: shadowlands (blackstone, basalt, bone trees, ash), void barrens, crystal peaks (amethyst, calcite); glowstone trees and new chorus in the highlands | tall, surreal floating mountains, height 384 | 0.4 MB, one jar; chunk generation 3–6x slower [measured] | yes [measured] | none: vanilla blocks, vanilla mobs (phantoms in shadowlands), no items; two tag files keep the Citadel and slime islands | **taken (D-490)** |
| Stellarity Lite (MIT) | 8 biomes | custom | 4.7 MB | likely (dimension file) | replaces End city, shulker and enderman loot, the stronghold set and the dragon and exit portal by tick functions | left |
| Astrological 1.7.0 (MIT) | jade, selenite, purpurite features on vanilla biomes | noise override | 0.5 MB | yes (noise only) | new blocks, recipes and crystals to audit | runner-up for terrain only |
| BetterEnd: Before Dawn (MIT port) | dozens of biomes | BCLib | 98 MB, three jars | [unverified] | hundreds of items, mobs | left (as BetterNether) |
| Endergetic 5.0.1, Echovoids, The Outer End, Endless Biomes, Eldritch End, Enlightend | biomes with mobs, items or loot | | 3–171 MB, mostly ARR | | heavy | left |
| Unusual End, Phantasm, Enderscape | | | | no Forge 1.20.1 build | | dead end |

## Recommendation
1. **Now (spike done on `feat/q2-end-terrain`): Nullscape** for a new world, plus the strip plan, which is short because the mod adds no content to strip:
   - Config: none. Nullscape has no config; it is a data mod.
   - Datapack (`kubejs/data`, D-491): `cataclysm/tags/worldgen/biome/has_structure/ruined_citadel_biomes.json` adds void barrens and shadowlands (Nullscape drops end_midlands, half of the Citadel's ground; crystal peaks are too spiky for it); `tconstruct/tags/worldgen/biome/islands/enderslime.json` adds all three (the islands float, terrain does not matter). The End city tag and `#is_end` (MES, Draconic, Tinkers geodes and spawns) come from Nullscape itself.
   - KubeJS scripts: none needed. Audit fragment `tools/audit/progression.d/q2-end.jsonc` lists what the new biomes place as Act 6 sources.
   - End cities keep Nullscape's spacing (26 chunks, separation 18; vanilla 20 and 11) (D-492): measured distances stay close to vanilla, so no override.
2. **If chunk generation hurts on elytra flights:** pregenerate the outer End ring a team will fly first, or fall back to Astrological (terrain only).
3. **Never** add or remove Nullscape on an existing world's End (its issues #13 and #15): the End would have to be reset.

## Performance and findability
Measured on primarina, fresh worlds (seeds differ), `/endbiomes gen` on two lines of 33 fresh outer chunks forced on the server thread, `/endbiomes structures` from four outer points (2000 0, 0 -3000, -4000 4000, 6000 -2000) [measured 2026-12-14]:

| | vanilla End (main) | Nullscape |
|---|---|---|
| gen line 1 (x 2000..2512, z 0): total, mean, p50, p95 | 705 ms, 21, 16, 37 ms | 2158 ms, 65, 58, 103 ms |
| gen line 2 (x -3000..-2488, z 3000) | 578 ms, 18, 14, 35 ms | 3756 ms, 114, 111, 168 ms |
| nearest End city (blocks; mean) | 724 620 695 714; 688 | 1949 142 244 705; 760 |
| nearest Ruined Citadel | 967 443 756 1207; 843 | 532 377 400 1302; 653 |
| nearest ender slime island | 260 503 665 451; 470 | 697 474 324 544; 510 |
| nearest MES enderwatch tower | 2727 2122 1707 2404; 2240 | 5294 4764 5025 1886; 4242 |
| outer biomes (12,000 samples) | small islands 47.6%, midlands 24.1%, highlands 16.8%, barrens 11.4% | highlands 65.0%, small islands 10.7%, void barrens 8.3%, shadowlands 6.5%, the_end 6.4% (deep samples), crystal peaks 3.1% |

- Generation is 3–6x slower per chunk: Nullscape's 3D terrain is much denser than vanilla's thin islands. Normal play generates on worker threads, so the risk is pop-in on fast elytra flights, not a server freeze [inferred].
- End cities, the Citadel and slime islands stay as findable as in vanilla (one seed each, noisy). MES builds are about half as common: they need flat ground within 4 blocks (`allowed_terrain_height_range`), rare on Nullscape terrain; they are decoration, not progression [inferred].

## What was checked
Full gate on the branch, 2026-12-14 [measured]: `pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests`: 596 TEST PASS, 0 FAIL, 0 crash reports, 0 ERROR lines; `pwsh tools/audit/audit.ps1`: 0 skips, 0 late or unreachable.
- `/endbiomes selftest` (16 checks): the End biome source holds the three Nullscape biomes; every outer biome holds 1% or more of an 8192 square; the main island keeps `minecraft:the_end`; the dragon fight is set up; beds still explode (dimension type height 384); Draconic chaos islands and End draconium and the Tinkers ender geode are placed in every outer biome; the End city, MES, Citadel and ender slime island tags reach the new biomes; End cities, the Citadel, slime islands and an MES tower are found from four outer points.
- `tools/tests/q2-end.txt`: each Nullscape biome, End highlands, the Citadel and a slime island found by `/locate` (`store success`).
- Unchanged and passing: `act5.txt` (End sealed, End city and highlands located), `act6.txt` (the chaos crystal at 10000 80 0, `mes:enderwatch_tower` located).

## Needs a client [unverified in game]
- The look from the arrival platform and in flight; fog, ash and ambient sounds of the new biomes.
- YUNG's dragon island next to Nullscape terrain, the dragon fight and the gateways out (YUNG reports them compatible).
- End cities and ships on Nullscape mountains: reachable on foot from a gateway, the ship's elytra and dragon head in place.
- Bed bombing the dragon for scales, chunk pop-in on elytra flights, and how a chaos island sits inside the denser terrain.
