> **Summary.** How the overworld is generated since P13 L24: an empty sky disc of 1000 blocks around the hub (the Commons, where player islands sit), then a sky archipelago of floating islands (the Wilds) with Regions Unexplored biomes, creek beds with pools and ponds (no water reaches an island edge), and no ores or vanilla structures. It is built from a datapack noise router plus three small mods. This page covers how it works, how to tune it, how to check it, and what it costs. Decisions D-243 to D-252 and D-309; research in [research/notes/2026-12-13-p13-l24-terrain.md](research/notes/2026-12-13-p13-l24-terrain.md).

# World terrain (the Archipelago)

The world plan is [world-archipelago.md](world-archipelago.md). This page explains the generator that builds it.

## What a player sees
- **The Commons (r < 1000).** Open sky with no ground. The Skyblock Builder hub sits at 0,0 and player islands (L25) sit about 256 blocks apart around it. The sky biome is Open Sky: no mobs, no features, no structures.
- **The edge (1000 to 1250).** Land fades in over this ring, so the first islands are small and far apart.
- **The Wilds (r > 1250).** Floating islands from islets about 20 to 80 blocks across up to landmasses several hundred blocks wide. Their surface sits around y 110 to 157 (10th to 90th percentile; 49 to 232 overall) [measured: 15470 land samples]. Undersides hang 60 to 160 blocks lower, with tuff and calcite bands and rooted dirt with hanging roots underneath. Islets float in the gaps between islands, between y 40 and 230. Creek beds of mud with sand banks (gravel where it is cold) wind across island interiors with pools strung along them, and ponds sit in the grass. No water sits on an island rim or underside, so nothing pours into the void (D-309).
- **Biomes.** Vanilla surface biomes plus 60 Regions Unexplored land biomes: redwoods, maple and magnolia woods, flower and poppy fields, bayous, pine slopes and more. No caves, oceans or mushroom fields.

![The Commons and its edge](img/l24-commons.png)

*The Commons, 3200 x 3200 blocks centred on 0,0, one pixel per 20 blocks. Dark blue is void, the red circle is r = 1000, and colours are biome families shaded by height. Land starts outside the circle.* [measured: seed `archipelago`, `/worldmap noise commons -1600 -1600 3200 20`, 20% land]

![A Wilds region](img/l24-wilds.png)

*A Wilds region of 2000 x 2000 blocks from 1000,-1000, one pixel per 10 blocks. You can see islands of many sizes, rivers (blue lines), small floating rocks (dots), and biome patches such as snowy slopes (white), badlands (orange) and cherry or flower fields (pink).* [measured: seed `archipelago`, `/worldmap noise wilds 1000 -1000 2000 10`, 35% land]

![One island up close](img/l24-island.png)

*One island of the same region, 400 x 400 blocks from 1440,640, one pixel per 2 blocks, coloured by the real top block after generation: boreal and maple woods, a frozen river and its lakes, a snowy slope (white), gravel banks, and small rocks drifting off the rim.* [measured: `/worldmap blocks island 1440 640 400 2`, 65% land, 12 s]

The pictures use `level-seed=archipelago` in `run/server/server.properties`; any other seed gives a different map with the same shape rules. They predate D-309: they still show water rivers and the small rocks, now replaced by creek beds and islets. Redraw them on the next server run.

## How it works
Skyblock Builder still owns the hub, the teams and island placement. The terrain comes from the vanilla generator, fed with our own noise settings.

1. **Vanilla generator (D-243).** `config/skyblockbuilder/dimensions.json5` sets the overworld to `"Default": true`. Skyblock Builder then builds a plain `NoiseBasedChunkGenerator` from the registry's `minecraft:overworld` noise settings, which our datapack replaces. When every dimension is default, Skyblock Builder's `isSkyblock` check fails, so `permissions.json5` sets `forceSkyblockCheck: true`. That is a shared file owned by L25, and the change is marked with an L24 comment.
2. **Noise settings.** `kubejs/data/minecraft/worldgen/noise_settings/overworld.json` keeps the vanilla noise, surface rule and spawn targets. It turns off aquifers and ore veins, sets sea level to -64, and makes the default fluid air: there is no sea and no lava sea. Its router points at our density functions in `kubejs/data/modpack/worldgen/density_function/archipelago/`:
   - `wilds`: 0 inside r 1000, rising to 1 at r 1250. It uses `moredfs:radius` from More Density Functions (D-244).
   - `island_mask`: the island noise (`noise/archipelago/islands`, first octave -8, so features are about 256 blocks across) minus 0.1, pushed far below zero inside the Commons. Land is where it is positive.
   - `top` and `bottom`: the surface is `altitude` (120 ± 45, a slow noise) plus up to 60 blocks of plateau and 10 of relief. The underside drops 160 blocks under full land and tapers to the rim, which gives the hanging, layered shape. A `carve` noise roughens both faces.
   - `rocks`: the islets, flattened blobs of a 3D noise (`noise/archipelago/rocks`, first octave -7, `y_scale` 2, threshold 0.8), kept between y 40 and 230, only in the Wilds, and only in the gaps where `island_mask` is negative (D-309).
   - `final_density`: the larger of islands and rocks, scaled and interpolated.
   - `depth`: 0 on land, 10 in the void. Depth 10 selects the deepest biome slot, `minecraft:deep_dark` (D-245).
   - `continents`: vanilla continents clamped to [-0.15, 0.6], so no ocean, deep ocean or mushroom field biome is chosen.
   - `initial_density_without_jaggedness`: positive only below y -40. Grass surface rules need the "above preliminary surface" condition, and with this every island block meets it.
3. **Open Sky (D-245).** `kubejs/data/minecraft/worldgen/biome/deep_dark.json` overrides the vanilla deep dark into an empty sky biome: pale sky and fog, no features, carvers or spawners. The tag `#modpack:open_sky` lists it, and `tools/strings.d/l24.jsonc` renames it "Open Sky". The overworld has no caves below the islands, so the real deep dark is never needed. Ancient cities are off as well.
4. **Biomes (D-246, D-247).** Regions Unexplored adds its land biomes through TerraBlender. `config/regions_unexplored/ru-common.toml` turns off its cave biomes, its Nether biomes and the rocky reef. `#modpack:wilds` lists every surface biome an island can have (vanilla plus Regions Unexplored, the modded ones `required: false`). Use it to place anything "in the Wilds".
5. **Water (D-249, D-309).** Only water that is enclosed when it is placed:
   - **Ponds.** `modpack:wilds/pond`, a vanilla `minecraft:lake`. The lake feature refuses to place when any block of its basin wall below the waterline is not solid, so a pond never opens onto a rim or an underside.
   - **Creeks.** A surface rule after the underside bands: in a thin band of `noise/archipelago/rivers` near zero the top block is mud (±0.018) with sand banks, gravel where it is cold (±0.03, top 2 blocks). It applies only on island interiors (`noise/archipelago/islands` ≥ 0.3, so `island_mask` ≥ 0.2) and only with at least 17 solid blocks below (`stone_depth` ceiling offset 16), so banks never sit over air and cannot fall.
   - **Creek pools.** `modpack:wilds/creek_pool` places the same lake, three tries per chunk, only where the surface block is mud, so pools string along the creeks.
   Both are added with `forge:add_features` on `#modpack:wilds`. `remove_fluid_springs.json` removes every feature in the `fluid_springs` step of every overworld biome (vanilla `spring_water` makes waterfalls out of island cliffs). There is no surface-rule water and no spring anywhere. The layered underside (tuff and calcite bands, rooted dirt with hanging roots) is also part of the surface-rule prepend, and it comes before every other rule, so a thin column is all tuff and rooted dirt, never sand or gravel.
   Why rivers lost their water: surface-rule water follows the terrain, and the islands are domed (the `60 x land` plateau), so any river source that gets a block update spills downhill to the rim. A flow model over a 1024-block square found void-bound columns in every variant tried, including interior-only rivers in a carved channel [measured: scratchpad model of the density functions with vanilla cell interpolation, 2781 to 4719 escaping columns per variant].
6. **Progression safety (D-248, D-250).**
   - `forge:remove_features` over the `underground_ores` and `underground_structures` steps of every overworld biome removes vanilla and modded ores: Create, Iron's Spells, Draconic and Mystical Agriculture.
   - Named removals take out amethyst geodes, lava lakes and springs, Tinkers' slime geodes, and the plants a later act hands out as quest seeds: mushrooms (with huge and giant ones), sugar cane and bamboo. The dark forest gets its trees back without the huge mushrooms (`modpack:wilds/dark_forest_trees`). Slimes and strays are removed with `forge:remove_spawns`.
   - `kubejs/server_scripts/world_wilds.js` removes Create's diorite-to-quartz crushing, since island calcite plus flint would make diorite.
   - What the Wilds still give (woods, flowers, animals, pigs, bees, melons) is listed as act 1 sources in `tools/audit/progression.d/l24.jsonc`, and the progression audit shows no skip from them.
   - Vanilla structure tags (`has_structure/*`), Cataclysm's overworld arenas, Tinkers' slime islands and AE2 meteorites are emptied. Nether and End structures stay.

## How to tune it
| To change | Edit | Notes |
|---|---|---|
| Commons radius | `density_function/archipelago/wilds.json`: `-4 + 0.004 x r` | 0 at 1000, 1 at 1250. For radius R and fade F, use `-R/F + r/F`. Keep the selftest ring in `world_map.js` in step. |
| How much land | `island_mask.json`: the `-0.1` offset | Lower means more land: -0.15 gave about 50% land in the Wilds, -0.1 gives 39% [measured]. |
| Island size | `noise/archipelago/islands.json`: `firstOctave` | -8 gives features about 256 blocks across, -9 gives landmasses about twice as wide. |
| Island height | `altitude.json` (120 ± 45), `top.json` (plateau 60, relief 10) | Keep tops under about 260, so there is room for trees under the build limit of 320. |
| Underside depth | `bottom.json`: `-160 x land` | Deeper looks grander but costs generation time. |
| Islets | `density_function/archipelago/rocks.json`: the `-0.8` offset, `y_scale` 2 and the y window 40 to 230; `noise/archipelago/rocks.json`: `firstOctave` -7 | Closer to zero means more islets. A higher first octave (-6, -5) makes them smaller and far more numerous: -5 with -0.86 gave about 390 rocks per km², three quarters under 10 x 10 blocks (D-309). |
| Creek width | `noise_settings/overworld.json`: the creek rule after the tuff band, ±0.018 for the mud bed and ±0.03 for banks | Keep the interior (`islands` ≥ 0.3) and depth (offset 16) conditions. Never put water back in a surface rule. |
| Ponds and creek pools | `placed_feature/wilds/pond.json` (rarity 6), `creek_pool.json` (count 3) | Both are enclosed lakes. |
| Biomes | `config/regions_unexplored/ru-common.toml` | Region weights and per-biome toggles. Keep `#modpack:wilds` in step. |

The noise settings file is long (it embeds the vanilla surface rule), so edit its router and the first prepended rules by hand. After any change:
1. Sample it with `/worldmap noise <name> <x0> <z0> <size> <step>` on the test server.
2. Draw it with `pwsh tools/world/render-map.ps1 -Name <name> -Out <png>`.
3. Run `/worldmap selftest`.

## How to check it
- `tools/tests/p13-l24.txt` runs in the smoke test. It checks the hub floor, then runs `/worldmap selftest` from `kubejs/server_scripts/world_map.js`, which does not depend on the seed:
  - the generator gives no land within 1000 blocks;
  - the Commons sky is `#modpack:open_sky`;
  - more than 15% of samples beyond 1300 blocks are land;
  - every land sample is in `#modpack:wilds`;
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

## Open risks
- Regions Unexplored surface rules are merged by TerraBlender. They have not been seen to override our prepended creek and underside rules, but an RU update could change the order [inferred]. If an RU biome ever shows sand or gravel falling off a rim, that is the cause: its own rules run before ours for its biomes [unverified].
- Structures still find few islands: about 20 starts in a 2000-block square of Wilds [measured]. Spacing was tightened in L29 (D-295); if the Wilds feel empty, tighten it again rather than lowering `min_y_allowed`. (Other mods' overworld structures are off since D-294.)
- `forceSkyblockCheck` is global. If Skyblock Builder ever adds a check that relies on a real skyblock generator, revisit D-243.
