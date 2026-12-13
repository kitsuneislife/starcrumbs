> **Summary.** Raw research map for P10 lote L16 (Act 6 Draconic: awakened and chaotic tiers, the draconic reactor, AE2 feeding fusion). Draconic Evolution's jar data and Java source were read directly; this note records what each feature does today, what L16 changed, the sources, and the dead ends. Versions as of 2026-12-12. Results: [act6-end.md](../../act6-end.md#expansion-p10-l16).

# P10 L16 research: Act 6 Draconic

Pack baseline [measured]: Forge 1.20.1 / 47.4.29, Draconic Evolution 3.1.2.621 with Brandon's Core 3.2.1.302 and CodeChicken Lib 4.4.0.528 (all `side = "both"`, added for testing in commit `7a3df49`; L15 owns the mod), Tinkers' Construct 3.12.1.231, KubeJS 2001.6.5-build.26, Create Crafts & Additions (`fe_at_max_rpm = 480`, `generator_efficiency = 0.75`). Baseline smoke with Draconic present: 0 crashes, 0 ERROR/FATAL; audit 0 skips, 0 late, one unmapped type (`draconicevolution:fusion_crafting`, 39 recipes) [measured].

## Depth audit

| Feature | Used before L16? | What P10 L16 does |
|---|---|---|
| Awakened draconium (fusion, default: 4 draconium blocks + 6 draconium cores + dragon heart, 50M FE) | No (mod new) | Replaced by `modpack:draconic/awakened_draconium_block`: dragon heart, 2 shulker shells, 2 ender slime crystals, 2 draconium cores around 4 draconium blocks, wyvern tier, 24M FE, gives 4 blocks |
| Dragon heart (floats at the portal on every dragon kill) | No | Gate item of the awakening and the chaotic injector; Act 6 audit source |
| Draconium dust from the dragon (`dragonDustLootModifier`, ~64 per kill) | No | Kept as the Act 6 draconium source in the audit; L15 adds the Act 5 one |
| Wyvern core (default: nether star) | No | Shulker shell instead: the pack has no wither source in the audit, and shells are the Act 6 farm |
| Awakened ("draconic") core (default: nether star catalyst) | No | End crystal catalyst, same 4 wyvern cores + 4 awakened ingots |
| Chaotic injector (default: dragon egg) | No | Dragon heart instead: the egg is one per world and YUNG's Better End Island may not respawn it |
| Chaos Guardian and chaos islands (every 10,000 blocks in the End, y 80, 5 shards once per island) | No | Kept with defaults; quest, kill task, chronicle line, stage, server broadcast; smoke test checks the crystal at 10000 80 0 in the shared End |
| Chaos shards and fragments | No | Chaotic core, chaotic injector, reactor, Chaotic modifier; also Long Burn rewards and Ascension wave 10/20/... rewards |
| Chaotic core (default fusion, no change) | No | Kept; needed by every stabilizer and the Chaotic modifier |
| Draconic reactor (core, 4 stabilizers, injector) | No | The co-op event (Long Burn) and the meltdown containment |
| Reactor explosion (ProcessExplosion, radius 50-350 blocks, ≥60 s after it is calculated) | No | Contained by the island guard at 30 s: core removed, island kept |
| Fusion crafting (core + injectors, redstone start, item handlers on core and injectors) | No | Mapped in the audit; the Workshop "Fusion Line" feeds it from AE2 with a Create mechanical arm |
| Tinkers material from Draconic | No | `modpack:awakened_draconium` (tier 4) with fluid `modpack:molten_awakened_draconium` (melts at 1,500 °C: blazing blood) |
| Tinkers modifier from Draconic | No | `modpack:chaotic` (ability slot, +25 % attack damage and mining speed) |
| AE2 automating Draconic | No | Fusion Line quest (16 draconic cores) and the Reactor Grid (100M FE task); no bridge mod needed |
| Last Gate key | Two void cores | One void core and one awakened draconium block (harder, not easier) |
| Ascension | Shells and tiers | Chaos fragments every 10th wave; "Heart of the Island" 1B FE megaproject |

## Draconic Evolution: what the source says

Read from the jar (`data/draconicevolution/recipes/**`, `data/forge/tags/items/**`, `data/draconicevolution/forge/biome_modifier/**`) and from GitHub branch `1.20` of https://github.com/Draconic-Inc/Draconic-Evolution (branches `1.20.1` and `main` return 404 on raw.githubusercontent):

- `blocks/reactor/tileentity/TileReactorCore.java`: public managed fields `reactorState` (INVALID, COLD, WARMING_UP, RUNNING, STOPPING, COOLING, BEYOND_HOPE), `temperature`, `shieldCharge`, `maxShieldCharge`, `saturation`, `reactableFuel`, `convertedFuel`, `explosionCountdown`, `failSafeMode`. BEYOND_HOPE starts when the shield is at or below 0 above 2,000 °C, or when a component breaks above 2,000 °C. Entering it fires `level.explode(null, ..., 4, true, BLOCK)` at each component. `updateCriticalState`: with `disableLargeReactorBoom` it counts 1,200 + rand(2,400) ticks and then `minimalBoom()` (remove core, explosion power 8, 25-50 falling lava blocks); otherwise it starts a `ProcessExplosion` (radius map(fuel, 144..10368 → 50..350) × `reactorExplosionScale`), waits for the calculation, then 60 s + the delay before `detonate()` and removing the core. A stabilizer broken between 350 and 2,000 °C calls `minimalBoom()` at once.
- `blocks/reactor/ProcessExplosion.java`: with `minimumDelay == -1` the process dies after its calculation; only the core's own tick calls `detonate()`. So removing the core before that tick cancels the blast [inferred from source; the smoke test checks the core is gone and the neighbour block stays].
- `world/ChaosIslandFeature.java`: the crystal sits at the nearest multiple of `chaosIslandSeparation` (10,000) at `chaosIslandYPosition` (80); the origin cell (0, 0) is skipped; terrain is carved through the End density function, so it works in the vanilla End noise that the shared End uses (D-028).
- `handlers/LootEventHandler.java`: the dragon and the guardian drop draconium dust (`dragonDustLootModifier`); the dragon heart spawns above the portal on each dragon kill.
- `blocks/tileentity/TileFusionCraftingCore.java` and `TileCraftingInjector.java`: the core has a two-slot item handler (insert catalyst, extract result) and starts on a redstone signal; each injector has its own item handler and energy capability. This is what lets an AE2 pattern provider plus a mechanical arm run fusion without a bridge mod.
- Config (`config/brandon3055/DraconicEvolution.cfg`, L15's file): `reactorExplosionScale`, `disableLargeReactorBoom`, `reactorOutputMultiplier`, `reactorFuelUsageMultiplier`, `chaosIsland.enableGeneration`, `chaosIslandVoidMode`, `chaosIslandYPosition`, `chaosIslandSeparation`, `chaosIslandSize`, `guardianHealth`, `guardianShield`, `chaosDropCount`, `dragonDustLootModifier`, `dragonEggSpawnOverride`, fusion timing keys.

## Tinkers data formats

Read from the Tinkers jar: material `definition`/`stats`/`traits` under `data/<ns>/tinkering/materials/`, render info under `assets/<ns>/tinkering/materials/` (generator palette, `fallbacks: ["metal"]`), recipe types `tconstruct:melting`, `casting_table`, `casting_basin`, `material`, `material_fluid`, `material_melting`, `modifier`, `modifier_salvage`; data-defined modifiers with `tconstruct:rarity` and `tconstruct:stat_boost` (`multiply_base`). Traits picked from those used by stock materials: `momentum`, `enderference` (tools), `enderdodging` (armor); `dragonborn` avoided because the Act 6 legend check reads it.

## Power numbers

Crafts & Additions gives about 360 FE/t per alternator at 256 RPM [inferred from config: 480 × 0.75]. The default awakening (50M FE) would take 23 minutes on ten alternators; 24M takes about 11. The reactor's output dwarfs that, so the 100M and 1B FE tasks are reactor goals.

## Dead ends

- Applied Flux (AE2 energy bridge): not needed; AE2 moves items, and power reaches injectors through Create cables or Draconic's own energy core. Zero new mods in L16.
- A recipe-tier audit for fusion: the audit maps one station per recipe type, so the wyvern/draconic/chaotic tiers are not modelled; `expect` entries at act 6 guard the outputs instead.
- Weak NBT quest tasks for a Tinkers tool with a material or modifier: unreliable for lists; the script sets stages (`draconic_tool`, `draconic_chaotic`) instead.
- Nether stars as a cost: no wither source exists in the progression map, so every nether star recipe would be unreachable.
