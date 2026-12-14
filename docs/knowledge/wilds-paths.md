> **Summary.** The paths of the Wilds (lote Q1, D-410 to D-412): a dirt road that crosses every biome of an island, seven biome-family trails, paths out of every village, IDAS building and Supplementaries way sign, all with our own roadside decorations (lantern posts, signposts at path ends, barrels, benches, pebbles, grass, flowers and bushes). Built on Moog's Paths with datapack files and one PowerShell template writer. Numbers [measured] on a fixed-seed smoke world; the look is [unverified in game].

# Paths of the Wilds

Context: [wilds-structures.md](wilds-structures.md) (what the paths lead to), [world-terrain.md](world-terrain.md) (the islands they run on). Research: [notes/2026-12-14-q1-wilds-paths.md](research/notes/2026-12-14-q1-wilds-paths.md).

## Why paths were rare (before Q1)

kitsuneislife explored for a long time and found one short brick path with a signpost. The cause [measured on the source of Moog's Paths 1.2.1 and on a seed `20261214` world, see the table below]:

- **One region origin per network group and region.** The built-in networks use regions of 24 to 56 chunks (384 to 896 blocks), so a 2048-block square holds only a few origins per network.
- **Most origins fall in the void.** The origin's biome is read at y 64. Void columns are Open Sky, in `moogs_paths:has_no_paths`, so 60 to 62% of origins never start a path [measured, section Measured].
- **Vanilla-only biome lists.** Most built-in networks list vanilla tags (`#minecraft:is_forest`, `is_taiga`...), so Regions Unexplored biomes get no path, and the route search stops at the first biome outside the list. Only `brick_road`, `overworld_trail` and `wildlands_trail` took every overworld biome: kitsuneislife's one path was a `brick_road`.
- **Anchored paths depend on structures**: one path per IDAS building and three per village, about 5 structures per km² of Wilds.

## What Q1 ships

| Network | Origin | Path | Roadside |
|---|---|---|---|
| `wilds_road` | one per 22-chunk region, any `#starcrumbs:wilds` biome | coarse dirt, dirt path, rooted dirt, packed mud; 2 to 3 wide; 320 to 720 blocks; spruce plank crossings over water | oak lantern posts every 22 to 36 blocks, barrels, crates, oak benches; a signpost at each end |
| `trail_meadow` | 16-chunk regions, `#starcrumbs:paths/meadow` | dirt path, coarse and rooted dirt | oak lanterns, barrels, crates, benches, oak signposts; grass tufts, leaf bushes |
| `trail_woodland` | `paths/woodland` | coarse dirt, podzol, moss, mossy cobble edges | spruce and dark oak lanterns, spruce benches, pebbles; ferns and flowers, moss and azalea bushes |
| `trail_stone` | `paths/stone` | cobble, gravel, mossy cobble, andesite | mossy stone lantern posts, pebbles; meadow flowers and ferns |
| `trail_dry` | `paths/dry` | sandstone, smooth and cut sandstone | sandstone lanterns, smooth sandstone slabs and dead bushes |
| `trail_snowy` | `paths/snowy` | coarse dirt, gravel, packed mud, snow | spruce lanterns, crates, pebbles; spruce bushes |
| `trail_wet` | `paths/wet` | packed mud, mud bricks, moss | mangrove lanterns, barrels, birch signposts; grass, mangrove bushes |
| `trail_blossom` | `paths/blossom` | dirt path, rooted dirt, moss edges | cherry lanterns every 16 to 24 blocks, benches, cherry signposts; pink petals, cherry bushes |
| `wilds_village_roads` | every `regular_villages` village, 4 paths | the road | as the road |
| `wilds_structure_trails` | every IDAS building, 2 paths | the meadow trail | meadow roadside, oak signposts, pebbles |
| `wilds_way_sign_forks` | every Supplementaries way sign, 3 paths | the meadow trail | meadow roadside, pebbles: the way sign stands at a fork |

- **Files.** `kubejs/data/starcrumbs/moogs_paths/{path_network,path_type,structure_set,feature_decorator_set,bush_decorator_set}/`, the family tags `kubejs/data/starcrumbs/tags/worldgen/biome/paths/*.json`, the templates `kubejs/data/starcrumbs/structures/paths/*.nbt`.
- **Templates.** `tools/wilds/path-decor.jsonc` is the one source: `pwsh tools/wilds/build-path-decor.ps1` writes the `.nbt` files, then `packwiz refresh`. Layer y 0 is the ground; Moog's places a template one block into the surface. Signposts carry waxed hanging signs with arrows only (← →), so they read the same in English and Portuguese and do not open an editor on click.
- **Families.** Each family tag lists its biomes explicitly (vanilla plus Regions Unexplored, `required: false`); together they cover every `#starcrumbs:wilds` biome except the rivers, which every path may cross (`#minecraft:is_river`). Sugar cane and bamboo are not used (D-250).
- **Built-ins off.** `config/moogs_paths.json` sets every `moogs_paths:*` network to 0 and ours to 100. Their region sizes (12 to 56, plus 20 and 30) differ from ours (16, 22): a network at 0 still takes the origins of its own group (the chance is rolled after the pick), so sharing a size would cost us origins. The mod rewrites the `_info` line on load and keeps the values.

## Limits

- **No path over the void.** Every route cell must be a `#starcrumbs:wilds` biome at y 64; void is Open Sky. A path whose goal lies past the rim ends at the rim, with its end signpost there: that marks an island entry. Islets and stepping stones are Open Sky at y 64 and stand apart by 12 or more blocks of air, so no path reaches them; islands connect by path only where their land touches. kitsuneislife's "route over the islets" is not possible in Moog's Paths without a bridge builder of our own, and a bridge over the void cannot be proved to land (D-412).
- **No slab or stair steps.** Moog's lays one block per column at a smoothed height and fills at most 8 blocks under it; steps on slopes would need our own feature.
- **Family trails stay in their family.** The route search refuses biomes outside the network's list, so a woodland trail ends where the meadow begins; the road crosses every biome.
- **Edge decorations need flat ground** (flatness tolerance 3) and skip water and other paths' decorations within 5 blocks.

## How to check

- `/wildpaths census <x0> <z0> <size>` (`kubejs/server_scripts/wilds_paths.js`): region origins in a square, how many fell in the void or found no network, and the paths each network plans there, with length and decoration slots. Needs a numeric seed under 2^53.
- `/wildpaths decor <x0> <z0> <size>`: what was really laid in loaded chunks (signs, lanterns, barrels, dirt path).
- `/wildpaths water <x0> <z0> <size>`: generates the chunks and checks the top blocks of every column: flowing water and whether it falls into the void, sources with air beside or under them, and river width across (same-level sources, shortest run along x or z).
- `/wildpaths biomes <x0> <z0> <size> <step>`: land biome patches on a noise grid, for biome size.
- `/wildpaths selftest` (run by `tools/tests/q1-worldgen.txt`): our 11 networks and 18 templates load, the chances, a road near 1800 1800 in the Wilds, and river water with nothing falling into the void or touching air in the first of four 192-block squares that holds water.
- In game: `/paths locate starcrumbs:wilds_road`, `/paths debug networks`.

## Measured (seed 20261214, before = 2a8663e, after = lote Q1)

All [measured] with `/wildpaths` and `/archipelago` on a fresh smoke world, `max-tick-time -1`. Squares of 2048 blocks at A = (1300, -1024) and B = (-3348, -1024). "Planned" counts come from the mod's own planner (`census`); "laid" counts are blocks found in generated chunks (`decor`).

| Paths (planned) | A before | A after | B before | B after |
|---|---|---|---|---|
| Region origins (in open sky) | 264 (159) | 361 (210) | 262 (162) | 361 (236) |
| Origins on land with no path | 95 | 113 | 88 | 95 |
| Structures with paths | 5 | 18 | 11 | 17 |
| Paths per km² | 3.6 | 17.6 | 5.5 | 15.3 |
| Path blocks per km² | 715 | 3444 | 1094 | 2584 |
| Decoration slots per km² | 59 | 298 | 104 | 256 |

- Biggest shares after: structure trails (36 and 34 paths per square), the road (12 and 8, 4500 and 1979 blocks), woodland and snowy trails. A path averages 170 to 200 blocks.
- Laid, after, in 2304 chunks around (1536, -384) +768 (0.59 km²): 24 signs (our signposts carry two each, so about 12 [inferred]), 13 lanterns, 10 barrels, 172 dirt path blocks; the planner gave 93 decoration slots there, so about half the slots are dropped by the flatness and water checks [inferred]. Two located paths checked by hand: a structure trail at (2052, 23) had 2 signposts, 7 lanterns, 3 barrels and 78 dirt path blocks in 144 chunks; the road at (1480, 520) had 6 lanterns and 25 dirt path blocks.
- Before, the 900 chunks around (1552, -240) held 0 signs, 1 lantern, 0 barrels and 11 dirt path blocks. After, the same square held none: 17 of its 22 origins are open sky and its 2 paths are short dry trails of sandstone [measured], so the square is a gap between islands, not a regression.
- Structure starts (`archipelago census`): A 5 to 18, B 11 to 17, 0 below y 40 both times. Tick time with 2304 chunks forceloaded: mean 7.6 ms, p95 9.4, max 10.3 (1024 chunks before: mean 6.2, p95 42.1, max 52.5).
