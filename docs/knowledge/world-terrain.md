> **Summary.** How the overworld is generated since P13 L24: an empty sky disc of 1000 blocks around the hub (the Commons, where player islands sit, with a field of stepping-stone islets between the homes from r 525 outwards), then a sky archipelago of floating islands (the Wilds) with Regions Unexplored biomes, rivers of level pools, creek pools and ponds (no water can flow, so none reaches an island edge), and no ores or vanilla structures. It is built from a datapack noise router plus three small mods. This page covers how it works, how to tune it, how to check it, and what it costs. Decisions D-243 to D-252 and D-314; research in [research/notes/2026-12-13-p13-l24-terrain.md](research/notes/2026-12-13-p13-l24-terrain.md).

# World terrain (the Archipelago)

The world plan is [world-archipelago.md](world-archipelago.md). This page explains the generator that builds it.

## What a player sees
- **The Commons (r < 1000).** Open sky with no ground. The Skyblock Builder hub sits at 0,0 and player islands (L25) sit about 256 blocks apart around it. The sky biome is Open Sky: no mobs, no features, no structures.
- **The edge (1000 to 1250).** Land fades in over this ring, so the first islands are small and far apart.
- **The Wilds (r > 1250).** Floating islands from islets about 20 to 80 blocks across up to landmasses several hundred blocks wide. Their surface sits around y 110 to 157 (10th to 90th percentile; 49 to 232 overall) [measured: 15470 land samples]. Undersides hang 60 to 160 blocks lower, with tuff and calcite bands and rooted dirt with hanging roots underneath. Islets float in the gaps between islands, between y 40 and 230. Creek beds of mud with sand banks (gravel where it is cold) wind across island interiors with pools strung along them, and ponds sit in the grass. No water sits on an island rim or underside, so nothing pours into the void (D-314).
- **Biomes.** Vanilla surface biomes plus 60 Regions Unexplored land biomes: redwoods, maple and magnolia woods, flower and poppy fields, bayous, pine slopes and more. No caves, oceans or mushroom fields.

![The Commons and its edge](img/l24-commons.png)

*The Commons, 3200 x 3200 blocks centred on 0,0, one pixel per 20 blocks. Dark blue is void, the red circle is r = 1000, and colours are biome families shaded by height. Land starts outside the circle.* [measured: seed `archipelago`, `/worldmap noise commons -1600 -1600 3200 20`, 20% land]

![A Wilds region](img/l24-wilds.png)

*A Wilds region of 2000 x 2000 blocks from 1000,-1000, one pixel per 10 blocks. You can see islands of many sizes, rivers (blue lines), small floating rocks (dots), and biome patches such as snowy slopes (white), badlands (orange) and cherry or flower fields (pink).* [measured: seed `archipelago`, `/worldmap noise wilds 1000 -1000 2000 10`, 35% land]

![One island up close](img/l24-island.png)

*One island of the same region, 400 x 400 blocks from 1440,640, one pixel per 2 blocks, coloured by the real top block after generation: boreal and maple woods, a frozen river and its lakes, a snowy slope (white), gravel banks, and small rocks drifting off the rim.* [measured: `/worldmap blocks island 1440 640 400 2`, 65% land, 12 s]

The pictures use `level-seed=archipelago` in `run/server/server.properties`; any other seed gives a different map with the same shape rules. They predate D-314: they still show water rivers and the small rocks, now replaced by stepped river pools and islets. Redraw them on the next server run.

## How it works
Skyblock Builder still owns the hub, the teams and island placement. The terrain comes from the vanilla generator, fed with our own noise settings.

1. **Vanilla generator (D-243).** `config/skyblockbuilder/dimensions.json5` sets the overworld to `"Default": true`. Skyblock Builder then builds a plain `NoiseBasedChunkGenerator` from the registry's `minecraft:overworld` noise settings, which our datapack replaces. When every dimension is default, Skyblock Builder's `isSkyblock` check fails, so `permissions.json5` sets `forceSkyblockCheck: true`. That is a shared file owned by L25, and the change is marked with an L24 comment.
2. **Noise settings.** `kubejs/data/minecraft/worldgen/noise_settings/overworld.json` keeps the vanilla noise, surface rule and spawn targets. It turns off aquifers and ore veins, sets sea level to -64, and makes the default fluid air: there is no sea and no lava sea. Its router points at our density functions in `kubejs/data/starcrumbs/worldgen/density_function/archipelago/`:
   - `wilds`: 0 inside r 1000, rising to 1 at r 1250. It uses `moredfs:radius` from More Density Functions (D-244).
   - `island_mask`: the island noise (`noise/archipelago/islands`, first octave -8, so features are about 256 blocks across) minus 0.1, pushed far below zero inside the Commons. Land is where it is positive.
   - `top` and `bottom`: the surface is `altitude` (120 ± 45, a slow noise) plus up to 60 blocks of plateau and 10 of relief. The underside drops 160 blocks under full land and tapers to the rim, which gives the hanging, layered shape. A `carve` noise roughens both faces.
   - `rocks`: the islets, flattened blobs of a 3D noise (`noise/archipelago/rocks`, first octave -7, `y_scale` 2, threshold 0.73), kept between y 40 and 230, only in the Wilds, and only in the gaps where `island_mask` is negative (D-314, D-360).
   - `terrain`: the larger of islands and rocks, scaled and interpolated. `final_density` is `terrain` with the river stairs cut in (item 5).
   - `depth`: 0 on land, 10 in the void. Stepping stones count by footprint (`stone_cover`, D-414), since a 3D test at the biome cell corner can miss a stone rim. Depth 10 selects the deepest biome slot, `minecraft:deep_dark` (D-245).
   - `continents`: vanilla continents clamped to [-0.15, 0.6], so no ocean, deep ocean or mushroom field biome is chosen.
   - `initial_density_without_jaggedness`: positive only below y -40. Grass surface rules need the "above preliminary surface" condition, and with this every island block meets it.
3. **Open Sky (D-245).** `kubejs/data/minecraft/worldgen/biome/deep_dark.json` overrides the vanilla deep dark into an empty sky biome: pale sky and fog, no features, carvers or spawners. The tag `#starcrumbs:open_sky` lists it, and `tools/strings.d/l24.jsonc` renames it "Open Sky". The overworld has no caves below the islands, so the real deep dark is never needed. Ancient cities are off as well.
4. **Biomes (D-246, D-247).** Regions Unexplored adds its land biomes through TerraBlender. `config/regions_unexplored/ru-common.toml` turns off its cave biomes, its Nether biomes and the rocky reef. `#starcrumbs:wilds` lists every surface biome an island can have (vanilla plus Regions Unexplored, the modded ones `required: false`). Use it to place anything "in the Wilds". Biome size (D-413): `noise_settings/overworld.json` samples temperature, vegetation, erosion and ridges at `xz_scale` 0.33 (vanilla 0.25), and `config/terrablender.toml` sets `overworld_region_size = 2` (default 3), so biome patches are about 30% smaller in area [measured, seed 20261214, `/wildpaths biomes` on two 2048 squares, step 16: mean patch 4089 to 2924 m² and 3792 to 2634 m², patches of 4+ samples 8472 to 6152 m² and 7818 to 5444 m²]; continentalness, depth and the island noises are untouched, so the island grid (D-360) and the Wilds rim stay where they were (the same 7139 and 5659 land samples before and after).
5. **Water (D-249, D-314).** Every water block is placed with solid under it and solid or same-level water on all four sides. Water only flows sideways into air or down, so it stays still whatever ticks it: Serene Seasons freezing and thawing, a neighbour update, a chunk border.
   - **Ponds.** `starcrumbs:wilds/pond`, a vanilla `minecraft:lake`. The lake feature refuses to place when any block of its basin wall below the waterline is not solid, or when water touches it above its waterline, so a pond never opens onto a rim, an underside or a higher river pool.
   - **River pools.** Rivers are stairs of level pools joined by weirs. `final_density.json` sends river-band columns (`noise/archipelago/rivers` within ±0.03 on interiors (±0.022 before D-413), `islands` ≥ 0.28) to `river_channel`, which cuts each column flat at `river_level`:
     - `river_surface` is the island top minus 3, computed per block (no `flat_cache`, which would step every 4 blocks). With q = surface / 4, a column with the fraction of q in [0.25, 0.75) is a pool floor at 4 x floor(q); any other is a weir at 4 x round(q) + 1 (`river_weir`). Pool floors are multiples of 4, weirs never are, and a weir stands at least one block above the pools on both sides. Neighbouring columns differ by at most 0.254 in q on full land and 0.282 in the fade ring, about half of the 0.5 that two pools at different levels would need to touch [measured].
     - Under the cut, 18 blocks are forced solid. `river_banks` forces the wider band (±0.065, `column_mask` ≥ 0.14) solid from the surface line down 19 blocks, so the block beside a pool is solid at the pool's level even where the river runs along a slope.
     - The surface rule after the underside bands puts a water source on the top block only in the river core (±0.025, `islands` ≥ 0.3, 17 or more solid blocks below) and only at a y that is a multiple of 4 (one `y_above` pair per level, y 40 to 280). Elsewhere in the core the bed is mud; the top two blocks within ±0.04 become sand, or gravel where it is cold. A column the rule misses stays dry, never wet. Measured after D-413 (seed 20261214, 900 chunks at 1552 -240): surface water on 2.81% of land columns (1.31% before), width across mean 6.6, p50 6, p90 11, max 17 blocks (2.3, 2, 5, 8 before); 98 flowing blocks, all weir spills landing on stone, 0 into the void, 0 sources with an open face.
     - In the Commons fade ring (r 1000 to 1250) the land thins: river columns with `column_mask` 0.12 to 0.18 become weirs, and thinner ones (`river_weak`, `column_mask` 0 to 0.12) get an air layer every 16 blocks, so the 17-block test fails there and no water or sand is placed. Columns below 0 have no island land, so they keep plain terrain: stepping stones and islets are never slit (2026-12-14 QA review).
     - There are no waterfalls: a fall cannot be proved to land on solid ground.
   - **Creek pools.** `starcrumbs:wilds/creek_pool` places the same lake, three tries per chunk, where the surface block is mud (the dry weirs), so pools also string along the dry stretches.
   Both lakes are added with `forge:add_features` on `#starcrumbs:wilds`. `remove_fluid_springs.json` removes every feature in the `fluid_springs` step of every overworld biome (vanilla `spring_water` makes waterfalls out of island cliffs). There is no spring anywhere. The layered underside (tuff and calcite bands, rooted dirt with hanging roots) is also part of the surface-rule prepend, and it comes before every other rule, so a thin column is all tuff and rooted dirt, never sand, gravel or water.
   Evidence: a flow model of these exact functions with vanilla cell interpolation found 0 open faces on any water block over 5 seeds of 2048 x 2048 blocks and 5 squares of 2048 x 2048 in the fade ring; about half the river core is under water, in pools of median 25 to 34 blocks and up to about 900 [measured: scratchpad model]. Sloped surface-rule rivers, by contrast, sent 2781 to 4719 columns per 1024-block square to the void in every variant, interior-only and carved channels included [measured].
   Cost: `final_density` first checks the river and island noise per 4 x 4 quart (`flat_cache`, margins 0.14 and 0.12 cover a quart's spread), then a window from 40 below to 20 above `top`; only blocks inside run the per-block work. The gate check found every changed block at least 13 blocks inside the window and 0.05 inside the noise margins [measured, 3 seeds]. Outside the window only the fade ring (r < 1250) runs the weak-column test.
6. **Progression safety (D-248, D-250).**
   - `forge:remove_features` over the `underground_ores` and `underground_structures` steps of every overworld biome removes vanilla and modded ores: Create, Iron's Spells, Draconic and Mystical Agriculture.
   - Named removals take out amethyst geodes, lava lakes and springs, Tinkers' slime geodes, and the plants a later act hands out as quest seeds: mushrooms (with huge and giant ones), sugar cane and bamboo. The dark forest gets its trees back without the huge mushrooms (`starcrumbs:wilds/dark_forest_trees`). Slimes and strays are removed with `forge:remove_spawns`.
   - `kubejs/server_scripts/world_wilds.js` removes Create's diorite-to-quartz crushing, since island calcite plus flint would make diorite.
   - What the Wilds still give (woods, flowers, animals, pigs, bees, melons) is listed as act 1 sources in `tools/audit/progression.d/l24.jsonc`, and the progression audit shows no skip from them.
   - Vanilla structure tags (`has_structure/*`), Cataclysm's overworld arenas, Tinkers' slime islands and AE2 meteorites are emptied. Nether and End structures stay.

## Stepping stones (D-361)
A field of islets fills the empty sky between the player islands and the Wilds, so the horizon from the hub or a home shows land, and a player can hop or bridge out. One stone sits at each corner of the 256-block island grid (x and z = 134 + 256k), where it is farthest from the four island slots around it.

- **Where.** Only corners whose distance from 0,0 lies in 480 to 1300 hold a stone. The nearest corners are 543 blocks out, so the first stones begin at about r 525; ring-1 homes end at r 499. The field runs through rings 2 and 3, where homes and stones alternate, and ends inside the Wilds fade (1000 to 1250).
- **Keep-out.** Every stone block stays at least 144 blocks from every island slot middle (home radius 128 plus 16), at least 64 from both axes (the Wilds lighthouses), at least 300 from the hub, and only where `island_mask` is negative, like the islets [all as gates in `stone_gate.json`]. Measured: at least 152 from a slot middle, 98 from an axis, 525 from the hub [measured: `tools/world/model/stones.py`, 3 seeds].
- **Shape.** A dome over a cone, like a small island: radius 8 at the inner edge growing to 24 at r 1112 and beyond (`stone_t`, `stone_r`), the top at y 68 to 128 rising outwards plus ±10 from the slow altitude noise, a dome of 3 + 0.2 radius, a cone 1.3 radii deep. Its centre wanders up to 6 blocks off the corner and the outline is squashed up to 30% by the relief noise, so no two look alike.
- **Size by band** [measured: `stones.py`, three model seeds, 1-block voxels after cell interpolation; one body per corner, none under 10 blocks across]:

| Distance from 0,0 | Stones | Across (median, range) | Height (median) | Top y |
|---|---|---|---|---|
| under 480 | 0 | | | |
| 480 to 640 | 4 | 15 (12 to 17) | 16 | 71 to 79 |
| 640 to 800 | 16 | 22 (18 to 29) | 22 | 79 to 99 |
| 800 to 1000 | 20 | 36 (31 to 41) | 31 | 101 to 120 |
| 1000 to 1250 | 24 | 45 (31 to 49) | 39 | 120 to 130 |
| 1250 to 1300 corners | 3 to 4 | 44 (35 to 47) | 39 | 122 to 130 |

- **Look.** A stone counts as land in `depth` over its whole footprint plus about 6 blocks (`stone_cover.json`, a 2D flag; D-414), so every column of it, rim included, takes a Wilds biome from the same biome noise: grass, flowers and a tree or two from that biome's features, and the same underside bands as an island. Beyond 1000 blocks its chests and structures follow the Wilds rules; inside 1000 there are no structures (every wild structure set starts at 1200).
- **Rivers.** Stones never hold water: water needs `islands` 0.3 or more in its column, and a stone needs a negative mask (`islands` under 0.1, always true inside 1000), with the same 12-block gap as the islets (D-360).
- **Files.** `rocks.json` takes the larger of the islets and `stones.json`; `stones.json` is `min(stone_gate, top - y, y - bottom)`; every other `stone_*` file is a `flat_cache` 2D helper (twelve in all); `depth.json` reads `stone_cover` beside `island_mask` and `rocks`. `/worldmap selftest` checks that the hub, every home disk and the axes stay void, that every grid corner from 480 to 1000 holds a stone in a `#starcrumbs:wilds` biome, and that every land column of those stones (step 3, off the 4x4 biome cell corners) is wild.

## How to tune it
| To change | Edit | Notes |
|---|---|---|
| Commons radius | `density_function/archipelago/wilds.json`: `-4 + 0.004 x r` | 0 at 1000, 1 at 1250. For radius R and fade F, use `-R/F + r/F`. Keep the selftest ring in `world_map.js` in step. |
| How much land | `island_mask.json`: the `-0.1` offset | Lower means more land: -0.15 gave about 50% land in the Wilds, -0.1 gives 39% [measured]. |
| Island size | `noise/archipelago/islands.json`: `firstOctave` | -8 gives features about 256 blocks across, -9 gives landmasses about twice as wide. |
| Island height | `altitude.json` (120 ± 45), `top.json` (plateau 60, relief 10) | Keep tops under about 260, so there is room for trees under the build limit of 320. |
| Underside depth | `bottom.json`: `-160 x land` | Deeper looks grander but costs generation time. |
| Islets | `density_function/archipelago/rocks.json`: the `-0.73` offset (D-360; was -0.8), `y_scale` 2 and the y window 40 to 230; `noise/archipelago/rocks.json`: `firstOctave` -7 | Closer to zero means more islets. A higher first octave (-6, -5) makes them smaller and far more numerous: -5 with -0.86 gave about 390 rocks per km², three quarters under 10 x 10 blocks (D-314). Model: `tools/world/model/islets.py` (0.8: 14.5 bodies per km²; 0.73: 25.8; 0.70: 31.1, D-360). |
| Stepping stones | `stone_gate.json` (band 480 to 1300, keep-outs 144, 64 and 300), `stone_t.json` (growth from r 512 over 600 blocks), `stone_r.json` (radius 8 + 16t), `stone_base.json` (y 68 + 50t), `stone_top.json` and `stone_bottom.json` (dome and cone) | The keep-out of 144 must stay above the home radius 128 (D-256). Keep the selftest in `world_map.js` and `tools/world/model/stones.py` in step, and re-run the model after a change (D-361). |
| Rivers | `density_function/archipelago/final_density.json` (band ±0.03, `islands` ≥ 0.28), `river_banks.json` (±0.065), `river_surface.json` (the -3 margin), `river_level.json` (step 4, weir fraction 0.25); `noise_settings/overworld.json`: the river rule after the tuff band (±0.025 core, ±0.04 banks, the y list 40 to 280 step 4) | Keep the rule inside the density band (core ±0.025 within ±0.03, `islands` 0.3 above 0.28), the step in both files equal, and twice the weir fraction above the largest q jump (0.282). Re-run the flow model after any change; never let water follow the slope. |
| Ponds and creek pools | `placed_feature/wilds/pond.json` (rarity 6), `creek_pool.json` (count 3) | Both are enclosed lakes; creek pools sit on the mud weirs. |
| Biomes | `config/regions_unexplored/ru-common.toml` | Region weights and per-biome toggles. Keep `#starcrumbs:wilds` in step. Biome size: the climate `xz_scale` in `noise_settings/overworld.json` (0.33) and `overworld_region_size` in `config/terrablender.toml` (2). |

The noise settings file is long (it embeds the vanilla surface rule), so edit its router and the first prepended rules by hand. After any change:
1. Sample it with `/worldmap noise <name> <x0> <z0> <size> <step>` on the test server.
2. Draw it with `pwsh tools/world/render-map.ps1 -Name <name> -Out <png>`.
3. Run `/worldmap selftest`.

## How to check it
- `tools/tests/p13-l24.txt` runs in the smoke test. It checks the hub floor, then runs `/worldmap selftest` from `kubejs/server_scripts/world_map.js`, which does not depend on the seed:
  - the generator gives no land within 1000 blocks;
  - the Commons sky is `#starcrumbs:open_sky`;
  - more than 15% of samples beyond 1300 blocks are land;
  - every land sample is in `#starcrumbs:wilds`;
  - a generated island chunk holds no `#forge:ores` block.
- The map tool (D-251) has two modes:
  - `/worldmap noise` asks the generator for surface heights and biomes without making chunks. It is fast: 40000 samples in about 7 s [measured].
  - `/worldmap blocks` generates the chunks and reads the real top block, which shows water and trees. It is slower: 16384 to 40000 samples in 4 to 14 s [measured].
  - Both write `run/server/local/worldmap-<name>.json`, which `tools/world/render-map.ps1` draws as a PNG.

## Costs
- **Generation.** The density functions are cheap compared with vanilla: no 3D jaggedness, a few 2D noises cached per column, and one 3D noise each for carving and rocks. A fresh server prepares spawn in about 5 to 7 s, as before [measured: smoke log]. Generating new chunks costs, per chunk on one thread: Commons 24 ms mean (p95 59), Wilds 41 ms mean (p95 85, max 390) [measured, L29 `/archipelago gen`, 63 and 110 chunks]. With 110 Wilds chunks loaded at once the tick held 13.9 ms mean, 31 ms p95 [measured]. Structure searches run on the server thread and cost more than terrain: see [wilds-structures.md](wilds-structures.md) and D-295. No long-run memory profile yet [unverified].
- **Pregeneration.** Not shipped (D-302). The pack has no Chunky; an admin can add it on the server side only and pregenerate a ring, for example `chunky center 0 0`, `chunky radius 3000`, `chunky start`: about 141,000 chunks, most of them Open Sky void, at roughly 30 to 40 ms each on one thread [inferred from the per-chunk cost], so plan on an hour or more and several GB of region files.
- **Mods.** More Density Functions (server only), Regions Unexplored with TerraBlender (both sides, needed for the client's biome colours and blocks).
- **Lost options.** Dynamic Waters cannot run on this terrain (D-249). The vanilla deep dark biome is gone from the overworld, and with it ancient cities, which were off anyway.
- **Stepping stones and more islets (D-360, D-361).** Eleven `flat_cache` 2D helpers, evaluated once per quart column (25 per chunk), and two y gradients per cell corner; the 3D rocks noise was already sampled everywhere. Expected cost: about the same per chunk as before in both regions, plus surface rules and features on the new land [inferred, not measured: the smoke server was busy; re-run `/archipelago gen` on a new world].

## Open risks
- Stepping stones inside 1000 blocks carry Wilds biomes, so a wild waystone (one try per 25 chunks) can generate on one: about 3 to 5 per world inside the Commons [inferred: about 40 stones covering some 200 chunks, half of each chunk land]. Touching it gives no Wilds stage (`waystones.js` checks 1000 blocks), and it sits at least 24 blocks outside any home. This bends D-259 ("none spawn in the Commons"); accepted as a stepping-stone landmark, see D-361.
- The stones have not been seen in game: their silhouette from the hub and from a ring-2 home, trees on the small inner stones, and the rims for sand or gravel over air [unverified].
- Regions Unexplored surface rules are merged by TerraBlender. They have not been seen to override our prepended river and underside rules, but an RU update could change the order [inferred]. If an RU biome ever shows sand, gravel or river water on a rim, that is the cause: its own rules run before ours for its biomes [unverified].
- Structures still find few islands: about 20 starts in a 2000-block square of Wilds [measured]. Spacing was tightened in L29 (D-295); if the Wilds feel empty, tighten it again rather than lowering `min_y_allowed`. (Other mods' overworld structures are off since D-294.)
- `forceSkyblockCheck` is global. If Skyblock Builder ever adds a check that relies on a real skyblock generator, revisit D-243.
