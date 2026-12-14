> **Summary.** Raw research (2026-12-13) behind D-360 to D-362: the islet threshold sweep, the stepping-stone model, and the Forge 1.20.1 path and signpost mods read as candidates for floating islands. Moog's Paths won: server-side logic, CC0, data-driven, structure-anchored roads, and a pathfinder that cannot cross the void.

# Wilds islets, stepping stones and paths: research notes (2026-12-13)

Tags: [measured] = read today in the Modrinth API, the mod's source on GitHub, a downloaded jar (data files and class constant pool; nothing was run) or the offline model. [inferred] = my reasoning. [unverified] = needs a client or a new world.

## 1. Islet threshold (D-360)
- Model: `tools/world/model/islets.py`, a numpy port of vanilla `ImprovedNoise`, `PerlinNoise` and `NormalNoise` with 4 x 8 x 4 cell interpolation, 3 model seeds of 2048 x 2048 Wilds blocks at 2-block steps. The D-314 model was not kept anywhere, so this one was written again from the JSON.

| Threshold | Bodies per km² | Under 10 blocks | 20 to 80 | Over 80 | Median / p90 / max across | Rock blocks per km² |
|---|---|---|---|---|---|---|
| 0.80 (D-314) | 14.5 | 1.7 | 10.0 | 1.2 | 41 / 74 / 113 | 264k |
| 0.76 | 19.7 | 1.8 | 13.6 | 2.0 | 42 / 79 | 422k |
| **0.73 (chosen)** | 25.8 | 3.0 | 16.3 | 3.0 | 40 / 84 / 153 | 593k |
| 0.70 | 31.1 | 2.8 | 20.4 | 4.9 | – / 90 / 169 | 823k |
| 0.66 | 35.2 | 2.3 | 21.1 | 8.3 | – / 105 / 218 | 1.25M |

- Land share stays 0.38: islands are not touched [measured].
- Water gap, 5 seeds of 1024² at 1-block steps: the nearest column where an islet can be solid (`island_mask` < 0) lies 12.2 to 15.6 blocks from any column where water can sit (`islands` ≥ 0.3); steepest `islands` gradient 0.017 per block [measured]. Interpolation reaches at most 4 blocks, so rivers keep the D-314 guarantee [inferred].

## 2. Stepping stones (D-361)
- Placement options weighed: a noise field in the Commons (cannot be kept out of every home without a per-home mask anyway), slot middles (those are the homes), grid corners (181 blocks from the four slot middles around them). Corners won [inferred].
- Skyblock Builder slots: `islandDistance` 256, square spiral, island middle = slot centre + 6, home radius 128 (D-256). Ring-1 middles 250 to 371 from 0,0 (homes to 499), ring 2 506 to 733, ring-3 sides 774 to 931 (from `world-commons.md`).
- More Density Functions 2.3.0 types used, checked in the jar and its wiki: `moredfs:x`, `moredfs:z`, `moredfs:radius`, `moredfs:floor_mod` and `moredfs:div` (`numerator`, `denominator`), `moredfs:sqrt` (`argument`) [measured]. Vanilla `clamp` only takes an inline input (pitfalls.md), so every clamp of a reference is a `max(min)` pair.
- Model: `tools/world/model/stones.py`, the same formulas as the JSON, 1-block voxels after cell interpolation, 3 seeds. Results in [world-terrain.md](../../world-terrain.md#stepping-stones-d-361): 4 / 16 / 20 / 24 stones in the bands 480–640 / 640–800 / 800–1000 / 1000–1250, medians 15 / 22 / 36 / 45 blocks across, one body per corner, none under 10 blocks; clearances 152 (slot middle), 98 (axis), 525 (hub) [measured].
- A first version faded the radius by the distance of each column, which made the inner stones lopsided; the final one takes size and height from the corner's distance, so each stone is round [measured: per-band shapes].

## 3. Path and signpost mods for Forge 1.20.1
Read in the Modrinth API (`/v2/project/<slug>`, `/v2/project/<slug>/version?loaders=["forge"]&game_versions=["1.20.1"]`) on 2026-12-13.

| Mod (slug) | Forge 1.20.1 file | Side | License | What it does | Verdict |
|---|---|---|---|---|---|
| Moog's Paths (`mp-moogs-paths`) | 1.2.1 (2026-12-10) | server required, client unsupported | CC0-1.0 | Data-driven paths per biome or leading out of structures; lamps, posts, cairns, signs along them | **Chosen** |
| RoadWeaver (`roadweaver`) | 2.3.2 | both required | MIT | Roads between structures with signposts, bridges | Rejected: Fabric-first, builds bridges and long spans between structures, which over the void means spans into nothing |
| Road Architect (`roadarchitect`) | 1.6.6 | both | Apache-2.0 | Pathfound roads between villages, bridges | Rejected: same span risk, client required |
| Countered's Settlement Roads (`countereds-settlement-roads`) | 3.1.0-beta.1 | server | MIT | Roads between villages | Rejected: beta, joins villages across terrain (void here) |
| Signpost (Gollum) | 2.02.0 (2025) | not checked | GPL-3.0 | Player-placed teleporting signposts | Rejected: overlaps waystones (D-259), not world generation |
| Routes | no Forge 1.20.1 file | | | | Not available |
| Country Roads | slug not found on Modrinth | | | | Not checked further |

Dead ends: the GitHub branch `1.20.1` of MoogsPaths does not exist; `main` is a multi-version (Stonecutter) source for 1.2.1 and was read instead.

## 4. Moog's Paths internals (source `github.com/FinnSetchell/MoogsPaths`, main at 70b8614; jar 1.2.1 data files)
- Registries under `data/<ns>/moogs_paths/`: `path_type`, `path_network`, `structure_set`, `feature_decorator_set`, `bush_decorator_set` (`DATAPACK_GUIDE.md`) [measured].
- One Forge biome modifier adds the feature `moogs_paths:path_gen` to `#minecraft:is_overworld` at `top_layer_modification` [measured: jar].
- Region networks pick an origin per region (`region_size` chunks) whose biome passes the network and is not in `moogs_paths:has_no_paths` (`deep_dark` is in it by default, which is our Open Sky); the goal is a random point at the path's length [measured: `PathFinder.java`].
- A* runs on an 8-block grid of `getFirstFreeHeight(WORLD_SURFACE_WG)` from the noise generator, so it sees our terrain, not player builds. Steep steps are not walkable, and island tops lie 100+ blocks above the void floor, so a path never steps off an island; an unreachable goal ends the path at the closest cell it reached, the rim of its island [measured: `PathFinder.astarCells` comment "never null"].
- The rasteriser fills at most 8 blocks of air under a tile and skips a tile higher than that, so a path does not build out over the void; it clears only blocks that break when pushed (plants, snow, water) up to 2 blocks above [measured: `PathRasteriser`].
- Decorations (lamps, signs, cairns) need flat ground, are skipped over water, and use a thin fill pad without carving [measured: `StructurePlacer`].
- Paths are placed on the server tick, 4 per tick, and never in a chunk with more than 5 minutes of `InhabitedTime`, so player builds are safe [measured: `PlacementTickPump`]. Pathfinding runs on worker threads (a quarter of the cores, at least 2) [measured].
- Structure-anchored networks (`origin`): `structure_set` (one or a list), optional `structure` filter, `path_count` 1 to 8, optional `anchor` (piece glob, `local_pos`, `facing`). A set must use a random-spread placement [measured: `StructureOrigin.java`, `StructureAnchors.java`]. Our sets use `integrated_api:advanced_random_spread`; its class extends `RandomSpreadStructurePlacement` [measured: class file super class], so they qualify [inferred; `/paths debug structures` confirms in game].
- `config/moogs_paths.json` holds a 0 to 100 chance per network, written on first start; defaults are 100 [measured: `MoogsPathsConfig`].

## 5. Sources
- Moog's Paths: https://modrinth.com/mod/mp-moogs-paths, https://github.com/FinnSetchell/MoogsPaths (`README.md`, `DATAPACK_GUIDE.md`, `CHANGELOG.md`).
- RoadWeaver: https://modrinth.com/mod/roadweaver. Road Architect: https://modrinth.com/mod/roadarchitect. Countered's Settlement Roads: https://modrinth.com/mod/countereds-settlement-roads. Signpost: https://modrinth.com/mod/signpost.
- More Density Functions wiki: https://github.com/klinbee/More-Density-Functions/wiki.
- Vanilla noise and density functions: the decompiled 1.20.1 classes as described in the Minecraft Wiki "Density function" page, https://minecraft.wiki/w/Density_function.
