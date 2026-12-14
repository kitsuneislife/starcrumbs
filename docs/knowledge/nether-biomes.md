> **Summary.** Study of how to make the Act 4 Nether look better without heavy mods (lote Q2, 2026-12-14, D-460). Recommendation: turn on the five Nether biomes of Regions Unexplored, already in the pack and off since D-247; they add no mob, structure, ore or item that needs stripping, and the Act 4 ores and structures reach them. Taller terrain (Amplified Nether) and BetterNether are the next steps only if a client look finds this not enough. Raw notes and every source: [research/notes/2026-12-14-nether-biomes.md](research/notes/2026-12-14-nether-biomes.md).

# Nether biomes (Q2)

## The request
kitsuneislife, after a first look: the Nether is too basic, ugly and its terrain is poor. BetterNether is the best known fix but heavy to integrate; is there something with less friction, or can we keep only its biomes (and the blocks they use) without its mobs, structures, ores, tools and armor?

## Constraints from the pack
- The Nether is Skyblock Builder's "default" Nether (D-020): a vanilla noise generator with the vanilla biome parameter list, built in its world preset [measured in the jar]. A datapack override of the Nether's noise settings applies; an override of `dimension/the_nether.json`, which is how Incendium places its biomes, does not [inferred]. TerraBlender regions do apply.
- Portals map x/8 home and back (D-258); Act 4 needs cobalt and soulstone (biome modifiers on `#minecraft:is_nether`), quartz (each biome's features), YUNG fortresses (`#is_nether`), bastions and Iron's Citadel (`#has_structure/bastion_remnant`), Ignis's burning arena (nether wastes only) and the soul black smith (four vanilla biomes) ([act4-nether.md](act4-nether.md)).
- Lapis comes only from soul-stained amethyst (D-044), boss and mod gear recipes are trimmed (D-027, D-340), one biome mod (D-247), depth before breadth (vision pillar 6).

## Options compared
| Option (Forge 1.20.1) | Look | Terrain shape | Cost | Fits the Skyblock Nether | Strip work | Verdict |
|---|---|---|---|---|---|---|
| **Regions Unexplored Nether** (in the pack, 0.5.6, MIT) | 5 biomes: blackstone basin (obsidian spires, blue cobalt trees), glistering meadow, infernal holt (brim willows, magma logs), mycotoxic undergrowth (giant yellow bioshrooms), redstone abyss | vanilla shape, taller features (spires, trees) | 0 MB; decoration features only [measured, see Performance] | yes: TerraBlender region, like its overworld | none: vanilla mobs only, no structures, vanilla ore set [measured] | **taken (D-460)** |
| BetterNether: Before Dawn (unofficial port 20.0.16, 2026-12-12, MIT) + BCLib + WunderLib | about 20 biomes, the richest | vanilla shape plus BCLib's vertical biomes | 28 MB, 3 jars; open issue: its mobs pile up in loaded chunks | [unverified]: BCLib rebuilds the Nether biome source at load; past port bugs lost vanilla biomes, RU surface rules and Cataclysm's arena | config for mobs, structures, ore features and biomes; KubeJS and JEI for hundreds of items (BCLib does not support turning items off); Nether lapis and redstone ores | fallback |
| Amplified Nether 1.2.15 (Stardust Labs) | vanilla biomes | 256-high mountains, the real fix for "flat" | +1 noise column per chunk [inferred]; 106 KB | yes [inferred]: only noise settings, no dimension file | none | phase 2 candidate; breaks the act4 ore-count test and needs structure and portal checks |
| Incendium 5.3.5 (2024) | 8 biomes, 9 structures | custom, 192 high | 4.5 MB | no [inferred]: its biomes live in a dimension file the preset ignores | structures, custom loot weapons | left |
| Biomes O' Plenty 19.0.0.96 (ARR) | 5 Nether biomes | vanilla | about 70 overworld biomes and hundreds of items to hide | yes (TerraBlender) | overworld region off, items hidden | left (second biome mod) |
| Cinderscapes: Forged Dawn 4.0.13 | 4 biomes | its own features | 15 MB, bundles Biolith, 421 downloads | [unverified] | items | left (too new) |
| Nether Depths Upgrade, Gardens of the Dead, Luminous: Nether, Hearths, Nether 3.0 | lava fish; 2 biomes; 2 biomes + 16 mobs; decor + 2 towers; taller terrain (2023) | | | | | left (see notes) |

## Recommendation
1. **Now (spike done on `feat/q2-nether-biomes`):** Regions Unexplored's Nether region at the vanilla weight. It is a config change on a mod the pack already ships, so the cost is close to zero and the strip plan is empty:
   - Config: `config/regions_unexplored/ru-common.toml` toggles the five biomes on and sets `nether_region_weight = 10` (vanilla is 10 in `terrablender.toml`).
   - Datapack: `kubejs/data/cataclysm/tags/worldgen/biome/has_structure/` adds two RU biomes to the burning arena and three to the soul black smith (`replace: false`), so Ignis and the Monstrosity are not rarer where RU takes vanilla ground.
   - KubeJS: none needed. No item or recipe to remove: the RU Nether woods, nylium and plants were already registered (and in JEI) while the biomes were off.
   - Audit: `tools/audit/progression.d/q2-nether.jsonc` lists the new world blocks as Act 4 sources.
2. **If the client look still says "flat":** a second spike with Amplified Nether (terrain only, no content to strip). Before it can merge: rewrite the act4 ore counts (no empty space above a 256 roof), locate and inspect the fortress, bastion, Citadel and both Cataclysm structures on tall terrain, and time chunk generation.
3. **Only if kitsuneislife wants many more biomes:** BetterNether: Before Dawn, with the strip plan per rung: `config/betternether/mobs.json` (every mob false), `structures.json` (every structure false), `features.json` (cincinnasite, ruby, lapis and redstone ore features false), `biomes.json` (keep the biomes); KubeJS removes every BetterNether tool, armor, ore and furniture recipe and hides them in JEI; loot tables of its blocks stay (biomes use them). Measure BCLib with the Skyblock preset first.

## Performance
Measured on primarina with `/netherbiomes census 4096 64` and `/netherbiomes gen` (33 fresh Nether chunks per line, two lines, a fresh world each run, so seeds differ) [measured 2026-12-14]:

| | RU off (main) | RU on (weight 10) |
|---|---|---|
| RU share of the Nether (16900 samples) | 0.0% | 47.9% |
| gen line 1: total, mean, p50, p95 | 2731 ms, 83, 43, 81 ms | 3527 ms, 107, 49, 334 ms |
| gen line 2: total, mean, p50, p95 | 1932 ms, 59, 34, 267 ms | 2208 ms, 67, 44, 328 ms |

Mean chunk time rises about 15–30% and p50 about 10–30%, from the extra decoration features (spires, trees, bioshrooms); no new mobs or block entities tick, so the cost is at generation only [inferred]. Biome mix with RU on: nether wastes 18.3%, mycotoxic undergrowth 17.0%, crimson forest 14.1%, blackstone basin 10.2%, glistering meadow 8.8%, infernal holt 8.5%, basalt deltas 7.9%, soul sand valley 7.3%, warped forest 4.5%, redstone abyss 3.3%.

## What was checked
Full gate on the branch, 2026-12-14 [measured]: `pwsh tools/smoke-server.ps1 -Fresh -Dump -Tests`: 510 TEST PASS, 0 FAIL, 0 crashes, 0 ERROR lines; `pwsh tools/audit/audit.ps1`: 0 skips, 0 late or unreachable.
- `/netherbiomes selftest` (16 checks): all ten biomes hold 1% or more; vanilla keeps 40–80%; nether wastes keep 8% or more; `tconstruct:cobalt_ore_small`, `mysticalagriculture:soulstone` and `minecraft:ore_quartz_nether` are in every RU biome's feature list; both Cataclysm tags reach the RU biomes.
- `tools/tests/q2-nether.txt`: each RU biome and nether wastes found by `locate biome`.
- `tools/tests/act4.txt` unchanged and passing: fortress, bastion, burning arena and soul black smith located; cobalt, quartz and soulstone counted in generated chunks.
- Pitfall: `execute store result ... run locate` stores 0 when nothing is found, so a `matches 0..` check passes on failure; the Q2 tests use `store success`. The structure locates in `act4.txt` use `store result` with a -1 sentinel and may share the flaw [unverified].

## Needs a client [unverified in game]
- How the five biomes look from a portal and in Xaero's cave map; whether they read as "the Nether is beautiful now".
- Fog and particles of each biome (RU sets its own fog colours).
- Whether the RU "cobalt" wood (blue Nether wood) is confused with Tinkers cobalt in JEI search.
