> **Summary.** Raw research (2026-12-13) for the Archipelago proposal ([world-archipelago.md](../../world-archipelago.md)): how Skyblock Builder builds the overworld, which Integrated mods exist for Forge 1.20.1 and what they need, how floating-island packs keep structures off the void, and how to control villager trades and loot. Includes dead ends.

# World archipelago: research notes (2026-12-13)

Tags: [measured] = I read the source, the generated config or the Modrinth API today. [search] = search snippet only. [inferred] = my reasoning.

## 1. Skyblock Builder internals (1.20.x branch, MelanX/SkyblockBuilder)
- `SkyblockPreset.configuredOverworldChunkGenerator`: when `DimensionsConfig.Overworld.Default` is true it returns a plain `NoiseBasedChunkGenerator` with the vanilla overworld biome preset and `noiseGeneratorSettings.getOrThrow(NoiseGeneratorSettings.OVERWORLD)`, the registry entry a datapack can override. Otherwise it builds `SkyblockNoiseBasedChunkGenerator` (void, filtered biomes, `centeredBiomes`) [measured].
- `SkyblockNoiseBasedChunkGenerator.applyBiomeDecoration` filters structures and features through `StructuresConfig.generationStructures` / `generationFeatures`; that list does not apply with `Default: true` [measured].
- `run/server/config/skyblockbuilder/world.json5`: `"islandDistance": 8192` (range 64 to 29999900, Nether 1/8), `surface`, `biomes` (oceans excluded) [measured]. The repo's `config/skyblockbuilder/` does not ship `world.json5` or `structures.json5`; they are generated defaults.
- Online docs at `melanx.github.io/SkyblockBuilder/1.20.x/config/world/` return 404 (dead end); the source was the reliable path.

## 2. Integrated mods (Modrinth API, Forge 1.20.1, 2026-12-13)
| Slug | Latest | License | Required deps |
|---|---|---|---|
| integrated-api | 1.10.1, 2026-12-05 | AGPL-3.0 | none |
| integrated-villages | 1.4.0, 2026-11-25 | ARR | page: Integrated API, Create, Supplementaries; recommends Farmer's Delight, Quark, Villager Guards |
| idas | 1.13.0, 2026-03-25 | ARR | Integrated API, Create, Quark, Supplementaries |
| integrated-dungeons-arise | 2.1.3, 2026-10-02 | ARR | Integrated API, Integrated Patches, Create, Farmer's Delight, Quark, Supplementaries, Amendments; must not run with the original When Dungeons Arise |
| integrated-catalcysm | 1.0.5, 2026-03-25 | ARR | Integrated API, Cataclysm, Create, Quark, Supplementaries |
| integrated-stronghold | 1.1.1, 2024-03-13 | ARR | Integrated API, Create, Quark, Zeta, Supplementaries |
| integrated-seven-seas | 1.2.0, 2026-12-01 | ARR | needs WDA Seven Seas (ocean ships, no use without oceans) |
| integrated-patches | 1.3.0, 2026-11-27 | ARR | Integrated API; fixes "structures pieces generating in the air" |
| supplementaries 3.1.45 / amendments 2.2.6 | 2026-11 / 2026-08 | team license | Moonlight 2.16.39 |
| quark 4.0-462 (2025-04) + zeta 1.0-31 (2025-12) | | CC-BY-NC-SA-3.0 | |

Page facts [measured via fetch]: IDAS has 50+ Overworld and Nether structures (Labyrinth, Pillager Fortress, Ancient Mines, Tinker's Workshop, towers, castles, sunken ships); spawn rates via structure-set spacing and separation, biomes via `has_structure` tags, a config datapack. Integrated Villages disables vanilla villages by default. Dungeons Arise (IDA) spawners are in `integrated_structure_spawners`; its loot is tuned to "loot all the structure". None of the pages mention skyblock or floating islands; Terralith is the named terrain compat.
Sources: https://modrinth.com/mod/idas, https://modrinth.com/mod/integrated-villages, https://modrinth.com/datapack/integrated-dungeons-arise, https://modrinth.com/mod/integrated-catalcysm, https://modrinth.com/mod/integrated-stronghold, https://modrinth.com/mod/integrated-patches, https://www.curseforge.com/minecraft/texture-packs/idas-config

## 3. Floating-island terrain
- Datapacks that replace overworld terrain (all MIT, Forge 1.20.1 builds): Aetherial Islands 2.0.2, Revamped Floating Islands 1.1.6, Angel Islands 2.0.3; Sky Islands Dimension adds a separate dimension [measured API]. They show the pattern (override `noise_settings/overworld` or the continents function); we only need their approach, since they cover the whole world and have no calm ring.
- `No Void Structures` (MIT, Lithostitched) stops vanilla structures generating over void in floating-island presets; mechanism not documented on the pages [search]. Lithostitched 1.4.12 (MIT) is maintained [measured].
- The vanilla `minecraft:end_islands` density function yields the main island, a void ring and outer islands; using it in the overworld router is my idea, not found in a published pack [inferred]. Legacy Islands relies on the More Density Functions mod instead (dead end for us: one more mod).
- Precedent packs: SkylandTraveler (Forge 1.20.1, sky-island exploration, ruins on floating islands), Isle in the Sky (custom resource structures floating around the start), FTB Skies 2 [search]. None pairs a close player ring with a far wild zone.
Sources: https://modrinth.com/mod/no-void-structures, https://modrinth.com/mod/aetherial-islands, https://www.github.com/Quidvio/Revamped-Floating-Islands, https://modrinth.com/mod/legacy-islands-datapack, https://www.curseforge.com/minecraft/modpacks/skylandtraveler, https://www.curseforge.com/minecraft/modpacks/isle-sky

## 4. Villager trades and loot
- KubeJS 6 has no trade event; options for Forge 1.20.1: MoreJS 0.10.1 (LGPL, last build 2025-05), VillagersTradingPlus 1.1.1 (GPL, datapack trades, 2026-10), Custom Villager Trades (config) [measured API / search]. CraftTweaker docs are irrelevant here (dead end).
- LootJS 2.13.1 exists for Forge 1.20.1 [measured], but the pack already swaps chest tables on first open in `kubejs/server_scripts/act5_dungeon_loot.js` (Lootr honours `setLootTable`), so no new loot mod is needed [inferred].

## 5. Performance
- No IDAS- or Integrated-Villages-specific lag reports found; general worldgen lag advice is pregeneration (Chunky 1.3.146 Forge) and spark profiling [search]. Quark has older cascading-worldgen reports [search, old versions].
Sources: https://forum.feed-the-beast.com/threads/loading-chunks-causing-server-lag-even-after-generation.209570/, https://modrinth.com/mod/chunky
