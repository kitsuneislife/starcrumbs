> **Summary.** Raw notes for lote Q2 End (D-490 to D-493): what Act 6 really needs from the End, how the pack's End is generated, every End terrain or biome option checked for Forge 1.20.1 with versions, dates, licenses, issues and what was taken or left, and the dead ends. The study and the recommendation are in [end-terrain.md](../../end-terrain.md).

# Q2 End terrain: research notes (2026-12-14)

## What Act 6 needs from the End [measured in `tools/quests/act6_end.jsonc` and the scripts]
| Need | Where it comes from | Required for |
|---|---|---|
| Ender dragon kill | main island | quest `dragon`, then scales, breath, the dragon heart (awakened draconium, D-155) |
| Dragon scales | bed bombing the dragon | Dragonborn (legend armor, D-037) |
| Dragon's breath | the dragon | Unbreakable (legend tool), infused breath, the Ascension key |
| Chorus fruit (16) | outer islands | quest `outer`, the door to every outer-End quest |
| **An End city** (structure task) | outer islands, End city biome tag | quest `end_city`, which unlocks `shulker`, `elytra`, `citadel` |
| **Shulker shells** (8) | End city shulkers | Unbreakable and Shulking (legend), the four AE2 presses, wyvern core and injectors (D-155); the Market sells shells only after quest `shulker` |
| **Elytra** | End ship | Wings (legend armor), the Chaos Guardian quest |
| **Dragon head** | End ship | the Last Gate key (`modpack:last_gate`) |
| Ender slime | Tinkers ender slime islands (`#tconstruct:islands/enderslime`) | quest `ender_slime`, the awakening |
| Ruined Citadel | `#cataclysm:has_structure/ruined_citadel_biomes` (highlands, midlands), placed at least 10 chunks from an End city set | void cores, void eye, the Gauntlet of Guard, both in the Last Gate key |
| Chaos islands | Draconic feature on `#minecraft:is_end`, every 10,000 blocks, crystal at y 80 | Chaos Guardian, chaotic tier, reactor (D-157) |
| End stone, certus | anywhere | AE2 |

So End cities are required, three times over: the `end_city` structure task gates the rest of the row, shells feed the legend, AE2 and Draconic, and the elytra and dragon head of an End ship gate the legend armor and the Last Gate key. The post-game Ascension later pays shells, an elytra and a dragon head, but only after the finale [measured in `kubejs/data/modpack/gateways/ascension.json`].

## How the pack's End is made [measured in the jar]
- Skyblock Builder 5.1.34, `config/skyblockbuilder/dimensions.json5` `End.Default: true`: `WorldPresetUtil.defaultEndGenerator` builds a vanilla `NoiseBasedChunkGenerator` with `TheEndBiomeSource.create(biomes)` and the `NoiseGeneratorSettings.END` holder (constant pool; no JDK on primarina).
- The End already carries: YUNG's Better End Island 2.0.6 (mixins on the dragon fight, spikes, gateways; no worldgen data), Moog's End Structures 2.2.0 (24 structure sets on `#mes:has_structure/end_biomes` = `#minecraft:is_end` plus `#c:end_islands`), Cataclysm 3.16 (Ruined Citadel, spacing 50, separation 25, exclusion 10 chunks from End cities), Tinkers (end slime islands, spacing 25, separation 6, frequency 0.5; ender geode and ender slime spawns on `#is_end`), Draconic Evolution 3.1.2 (chaos island at `raw_generation`, End comet, End draconium ore, all on `#is_end`).
- Regions Unexplored 0.5.6 has no End biomes: its `#minecraft:is_end` file is empty; `RuEndFeatures` holds no biome [measured].

## Candidates (Modrinth API, Forge, 1.20.1, 2026-12-14)
| Mod | Version, date | Size | License | What it is | Verdict |
|---|---|---|---|---|---|
| [Nullscape](https://modrinth.com/mod/nullscape) | 1.2.8, 2024-09-26 | 0.4 MB | Stardust Labs License (modpacks allowed) | terrain (noise settings, density functions), 3 biomes, a dragon-skeleton structure; vanilla blocks only; a `lowcodefml` data mod | **taken** |
| [Stellarity Lite](https://modrinth.com/mod/stellarity-lite) | 1.20.1+mod, 2024-09-06 | 4.7 MB | MIT | 8 `far_end` biomes, custom noise; also replaces End city, shulker, enderman and phantom loot, the stronghold set, chorus and leaf loot, and runs tick and load functions that redo the exit portal and the dragon | left: "world-gen only" is not true for 1.20.1; would fight YUNG's island and our loot |
| [Stellarity](https://modrinth.com/mod/stellarity) | 2.0e, 2023-08-20 | 12.6 MB | custom | the full version of the above with items and mobs | left |
| [BetterEnd: Before Dawn](https://modrinth.com/mod/betterend-forge) | 20.0.18, 2026-12-12 | 98 MB + BCLib + WunderLib | MIT | unofficial port; dozens of biomes, hundreds of blocks and items, mobs | left: weight, BCLib rebuilds biome sources (see the Nether notes), the strip would be enormous |
| [The Endergetic Expansion](https://modrinth.com/mod/endergetic) | 5.0.1, 2025-02-04 | 15.6 MB + Blueprint | Abnormals License | biomes, mobs (booflo, puffbug, eetle), items | left again (D-096) |
| [Echovoids](https://modrinth.com/mod/echovoids) | 2.0.3b, 2026-04-13 | 171 MB | BSD-2 | 6 biomes, woods, 2 mobs, armor and tools, music; needs Blueprint and Formations | left: size and content |
| [The Outer End](https://modrinth.com/mod/the-outer-end) | 1.0.13, 2026-03-14 | 14 MB | ARR | 3 biomes, End towers with labyrinths and loot (elytra), mobs | left: mobs, loot that competes with End cities, ARR |
| [Endless Biomes](https://modrinth.com/mod/endless-biomes) | 1.6.0, 2024-08-31 | 3 MB | ARR | biomes, structures, misc features | left: ARR, items to strip |
| [Eldritch End](https://modrinth.com/mod/eldritch-end) | 0.3.4, 2025-05-25 | 5.3 MB + 2 libs | ARR | Lovecraftian biomes, items, mobs, corruption | left |
| [Enlightend](https://modrinth.com/mod/enlightend) | 5.0.14, 2023-11-16 | 21.5 MB | ARR | biomes, Upper End, mobs, materials | left |
| [Astrological](https://modrinth.com/mod/astrological) | 1.7.0, 2025-11-03 | 0.5 MB | MIT | End noise override plus jade, selenite, purpurite and cryo-fire features on the five vanilla biomes, new blocks and recipes | runner-up for "terrain only" if Nullscape fails; adds blocks and ore-like crystals to strip or audit; 21 k downloads |
| [Lithosphere](https://modrinth.com/mod/lithosphere) | 1.8.2, 2026-08-28 | 1 MB | ARR | overworld terrain only | not an End mod |
| Unusual End, Phantasm, Enderscape, Outer End (Fabric) | | | | no Forge 1.20.1 build on Modrinth | dead end |

## Nullscape in detail [measured in the 1.2.8 jar]
- Data it overrides: `dimension/the_end.json` (a `multi_noise` biome source: small_end_islands, end_highlands, the_end, and `nullscape:shadowlands`, `void_barrens`, `crystal_peaks`), `dimension_type/the_end.json` (height 384 instead of 256, min y 0), `worldgen/noise_settings/end.json` and `end_island.json`, `density_function/end/map_simple_terrain.json`, the five vanilla End biome files (new feature lists: glowstone trees and patches, its own chorus; spawns unchanged), the End city structure set (spacing 26, separation 18; vanilla 20, 11), `#minecraft:has_structure/end_city` (adds its three biomes), `#minecraft:is_end` (adds its three biomes), `#c:end_islands` (shadowlands), and the amethyst block loot table (1 in 8 in the End, unchanged elsewhere).
- Drops end_midlands and end_barrens on purpose ([issue #5](https://github.com/Stardust-Labs-MC/Nullscape/issues/5), "an intentional choice").
- Adds: the `nullscape:dragon_skeleton` jigsaw structure (shadowlands, bones, no loot table in the jar), rift gateway platforms, an advancement "Desolation", phantoms in shadowlands. No item, block, mob type or ore of its own.
- Warns: do not add to an existing End, do not remove from one ([issue #13](https://github.com/Stardust-Labs-MC/Nullscape/issues/13), [#15](https://github.com/Stardust-Labs-MC/Nullscape/issues/15)).
- Issues read (all 30 on the [tracker](https://github.com/Stardust-Labs-MC/Nullscape/issues), 2026-12-14): #2 End cities too rare after 1.2a (fixed in 1.2.1); #7 End gateways missing on a Paper server (not reproduced); #8 "setBlock in a far chunk" log spam from `highland/patch_bottom` (fixed in 1.2.5); #21 crash with Unusual End and Phantasm (1.21.1, not our mods); #30 beds do not explode in the End (26.2 only; bed bombing is how Act 6 gets dragon scales, so `/endbiomes selftest` checks the End dimension type still has `bed_works` false on 1.20.1). Nothing open for Forge 1.20.1.
- YUNG's Better End Island lists Nullscape as compatible; [YUNG issue #28](https://github.com/YUNG-GANG/YUNGs-Better-End-Island/issues/28) (Forge 1.20, BEI 2.0.5 with Nullscape 1.2.4, "nothing but the center island") was not reproduced by YUNG: outer terrain about 1000 blocks out, gateways work.
- Earlier rejection: D-096 left Nullscape because new terrain "risks the citadel and ender slime islands". Both attach by biome tag, so two tag files and the selftest answer that risk.

## Searches and dead ends
- Modrinth API search, Forge, 1.20.1: "end biomes", "the end", "end terrain", "end overhaul", "end dimension" (2026-12-14): the table above; the rest were single structures, ores or unrelated.
- GitHub search "nullscape" in Cataclysm, Draconic Evolution and Tinkers repositories: nothing. "nullscape skyblock": only an unrelated plugin issue.
- Whether a datapack `dimension/the_end.json` beats Skyblock Builder's preset stem could not be settled from the bytecode (the Nether notes inferred that the preset wins). Measured on the spike: it does beat it; `/endbiomes census` reports a `MultiNoiseBiomeSource` with the Nullscape biomes, where main reports `TheEndBiomeSource` with the five vanilla ones.
- Baseline numbers needed a second run: the first `/endbiomes structures` threw (Rhino picked the `List` overload of `HolderSet.direct` and passed null); fixed with `HolderSet.direct(List.of(holder))`, then rerun on the same vanilla world.
