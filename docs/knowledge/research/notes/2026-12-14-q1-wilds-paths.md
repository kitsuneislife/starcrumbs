> **Summary.** Raw research (2026-12-14) behind lote Q1 (D-410 to D-413): why Moog's Paths laid so few paths in the Wilds, how its region origins, network pick and decorations work, how to make biomes smaller without moving the islands, and the measurement method. Builds on [2026-12-13-wilds-islets-paths.md](2026-12-13-wilds-islets-paths.md).

# Q1: paths, biome size, rivers, structure density (2026-12-14)

Tags: [measured] = read in the Moog's Paths 1.2.1 jar (decompiled classes and data files) or the TerraBlender jar, or counted on a smoke world (seed `20261214`, `max-tick-time -1`, Forge 47.4.29). [inferred] = my reasoning. [unverified] = needs a client.

## 1. Moog's Paths 1.2.1: where paths come from [measured]

- **Region networks.** `PathRegionSelector.originChunk(seed, rx, rz, regionSize)` gives one origin chunk per region and region size. `PathChunkFeature.evaluateOrigin` reads the origin biome at y 64; a `moogs_paths:has_no_paths` biome ends it. Then one network is picked by weight among the networks of that region size whose `biomes` hold the origin biome, and only then is the config chance rolled. A network at chance 0 still takes its share of the picks of its own group.
- **Built-in sizes**: 12, 20, 24, 28, 30, 32, 36, 48, 56 chunks. Ours: 16 (family trails) and 22 (the road), so no built-in network competes for our origins.
- **Routing.** A* over cells, gated by the network's `biomes`; `#minecraft:is_river` is always crossable, at most 8 water cells (`MAX_WATER_CROSSING`); `water_settings` replaces water surface cells with blocks (our spruce plank crossings).
- **Decorations.** Structure sets place a template at `(waypoint, surfaceY - 1)`, so template layer 0 is the ground; `MIN_STRUCTURE_SPACING_SQ` 25 keeps 5 blocks between decorations; `endpoint` placement puts one template at each path end. Feature and bush decorator sets scatter vegetation along the edges.
- **Signs.** Moog's own `oak_sign` template stores `front_text{color, has_glowing_text, messages[4 JSON strings]}` and `is_waxed`; our writer copies that shape. Supplementaries' way sign (`supplementaries:sign_post`) keeps its text in a `TextHolder` whose NBT we could not pin down from the jar, so its templates were left out (dead end); the Supplementaries way signs keep generating on their own and now anchor the fork network.
- **API used by `/wildpaths`**: `MoogsPathsDatapackRegistries` (networksByRegionSize, anchoredNetworks, networksById, networkId, getStructureSet), `StructureAnchors.candidatesInRange` / `pathsAt`, `MoogsPathsLocator.locate`, `MoogsPathsConfig.chance`.
- **Config.** `config/moogs_paths.json` holds `{"_info", "path_chance": {id: 0..100}}`; the mod rewrites its `_info` line on load and keeps our values [measured: selftest chances after several starts].

## 2. Why paths were rare: baseline [measured, HEAD 2a8663e, seed 20261214]

| Square (2048 blocks) | Region origins | In open sky | Without a path | Region paths | Structures with paths | Paths per km² | Path blocks per km² |
|---|---|---|---|---|---|---|---|
| 1300 -1024 | 264 | 159 (60%) | 95 | 10 | 5 of 225 candidates | 3.6 | 715 |
| -3348 -1024 | 262 | 162 (62%) | 88 | 12 | 11 of 232 | 5.5 | 1094 |

- 36% of origins land on an island but find no network: most built-in networks list vanilla tags only, so Regions Unexplored biomes get nothing.
- In game, 900 chunks around 1552 -240 after 2400 ticks: 0 signs, 0 way signs, 1 lantern, 0 barrels, 11 dirt path blocks.

## 3. Biome size [measured]

- TerraBlender `config/terrablender.toml`: `overworld_region_size` (default 3, range 2 to 6) scales TerraBlender's region noise; 2 is its smallest value.
- Vanilla climate noises are sampled at `xz_scale` 0.25. The archipelago overrides `noise_settings/overworld.json`, so temperature and vegetation take 0.33 there. Erosion and ridges were references to `minecraft:overworld/erosion` and `/ridges`; they are now inlined `flat_cache(shifted_noise)` with the same noise and 0.33. Continentalness, depth and the archipelago's own island noises are untouched, so islands stay where they were [measured: the biome grid saw the same 7139 and 5659 land samples before and after].
- Method: `/wildpaths biomes x0 z0 size 16` floods 4-connected land patches of one biome on a 16-block grid.

## 4. Rivers [measured]

- D-314 layers: density band in `river_near` / `river_far`, solid banks in `river_banks`, water core and sand banks in the surface rule. Rule: core inside band inside banks; the flat_cache gate (0.14) still covers a quart's spread.
- Raised: band 0.022 to 0.03, banks 0.05 to 0.065, core 0.018 to 0.025, sand 0.03 to 0.04.
- Baseline water, 900 chunks at 1552 -240: 1017 sources, 38 flowing (all landing on stone a few blocks lower, a weir spill, 0 over air), 0 open faces; width across mean 2.3, p50 2, p90 5, max 8.

## 5. Structure density [measured]

- `archipelago census` counts structure starts per square; IDAS and Integrated Villages spacing lowered by about a quarter (section in [wilds-structures.md](../../wilds-structures.md)).

## 6. Rejected or not possible

- Routing over islets or stepping stones: they are Open Sky at y 64 and stand 12 or more blocks apart, and Moog's A* refuses Open Sky. A bridge feature of our own could not be proved to land on every seed (D-412).
- Slab or stair steps on slopes: Moog's lays one block per column; would need our own feature.
- Turning the built-in networks back on at a low chance: they still take origins of their own groups and stay vanilla-only in biome lists.
- Sugar cane and bamboo on desert paths (kitsuneislife's reference): kept out by D-250.

## 7. Sources

- Moog's Paths 1.2.1 jar (`mods/mp-moogs-paths.pw.toml`), classes `PathRegionSelector`, `PathChunkFeature`, `StructureAnchors`, `MoogsPathsLocator`, `MoogsPathsConfig`; data `data/moogs_paths/`. Source: https://github.com/FinnSetchell/MoogsPaths
- TerraBlender 3.0.1.x config spec (generated `config/terrablender.toml`). Source: https://github.com/Glitchfiend/TerraBlender
- Supplementaries way signs: `data/supplementaries/worldgen/structure_set/way_signs.json`.
- Vanilla `noise_settings/overworld.json` and `density_function/overworld/*` (1.20.1).

## 8. After

The before and after tables, the laid-decoration counts and the tick times are in [wilds-paths.md](../../wilds-paths.md#measured-seed-20261214-before--2a8663e-after--lote-q1); biome and river numbers in [world-terrain.md](../../world-terrain.md).
