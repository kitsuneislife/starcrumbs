> **Summary.** Raw research map for lote Q2: why the Wilds still feel empty (measured with `/worldmap structures`), the experiments run on seed 20261214, and the flight and rocket options checked before choosing the Act 3 slimelytra and the Market rockets. Decisions: D-480 to D-482.

# Q2 research notes: Wilds density, earlier flight, rockets

## Density: method

- `/worldmap structures <name> <x0> <z0> <size> <step>` (kubejs/server_scripts/world_map.js) asks each structure set's placement for its one potential chunk per spacing cell, keeps those `isStructureChunk` accepts, loads only those chunks to `STRUCTURE_STARTS` and reads their starts. A candidate with no start is classed by its chunk corner: `void` (no ground), `biome` (no structure of the set takes that biome) or `terrain` (the biome fits, the structure's own checks refused it). The corner is a proxy: Integrated API checks the start column and a square of chunks around it, so a few `terrain` misses are biome misses one chunk over [inferred].
- Seed 20261214 (the Q1 seed), fresh world per run, 2000 x 2000 from 1200, -1000 and 4000 x 4000 from 1100, -2000. Main-thread cost: 4.2 to 5.7 s for the 2k square (250 candidate chunks) and 10.8 to 14.6 s for the 4k square (1002), on top of the biome sample; an operator command, never run in play.
- Dead end: Rhino cannot call methods on JDK immutable lists (`IllegalAccessException` on `ImmutableCollections$ListN`); copying into `java.util.ArrayList` first works.

## Density: experiments (4k square, 16 km2)

| Run | Change | Starts | Villages | Distinct | Nearest mean |
|---|---|---|---|---|---|
| before | D-413 as shipped | 70 | 1 | 25 | 279 |
| A | check radius capped at 1, IDAS height range 10 to 16 | 90 | 5 | 29 | 219 |
| B | A plus village height range 32 | 90 | 5 | 29 | 219 (no effect: the village limit is the 3x3 land square, not slope) |
| after | A plus villages 14 / 7 and IDAS rare 28 / 14 | 96 | 8 + 1 airship | 31 | 211 |

Candidate breakdown before (4k): of 1002 candidate chunks, 536 sat over void, 401 were land refused (IDAS common 34 biome and 66 terrain of 263; villages 0 biome and 67 terrain of 157). `idas_ocean`, `idas_underground` and `idas_underground_rare` never start on floating islands (0 of 171) and way signs started nowhere (0 of 107; they look for a nearby village [unverified]).

## Flight: options checked

- Tinkers 3.12.1 jar: `tools/armor/slimelytra.json` (basin tool casting, cast `minecraft:elytra` consumed, item cost 8), `tools/modifiers/ability/wings.json` (elytra on a chestplate, 2 ability slots), the slime_wings tool stats (222 durability, 0 armor, 4 upgrade and 1 ability slot, `tconstruct:wings` trait). Taken: reuse the slimelytra with a crafted cast.
- Botania flight tiara: needs gaia spirits, endgame. Left.
- Mystical Agriculture flight augment: Act 5+. Left.
- A new KubeJS glider item: would need code for physics; Tinkers already ships glide. Left.
- Gating rockets with the wings to Act 4: left open for kitsuneislife.

## Rockets: sources checked

- Audit acts [measured, `audit.ps1 -ListAct`]: gunpowder, paper and firework rockets are Act 1 nodes (creepers, village barter); Botania `mana_infusion/flint_to_gunpowder` needs the alchemy catalyst, Act 4; Create `filling/gunpowder` is Act 4.
- Quests already paying rockets: Summer Rush (8), "Past the Horizon" (8), End city (16), the elytra quest (32).
- Taken: a repeatable Market offer (quest rung, no recipe change). Left: a cheaper rocket recipe (touches every firework user) and a reusable booster (new item and code).
