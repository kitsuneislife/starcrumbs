> **Summary.** Raw research notes (2026-12-12) on customizing a pack (configs → datapacks → KubeJS → own mod), experience and performance mods, and mod-dev toolchains. Versions are latest NeoForge builds on Modrinth that day [measured] unless tagged. Synthesis lives in [../../customization.md](../../customization.md).

# Customization and modding (2026-12-12)

## Coverage split [measured]
- On both 1.21.1 and 26.1.2: KubeJS, Sodium, Lithium, ModernFix, FerriteCore, ImmediatelyFast, Entity Culling, Iris, Spark, Distant Horizons, JEI, REI, FancyMenu, Drippy, Default Options, GuideME, Patchouli, Modonomicon.
- 1.21.1 only: EMI (last 1.1.24, 2026-05-13), ProbeJS, CraftTweaker, AlmostUnified, Odyssey Quests.
- Stop at 26.1.2: KubeJS, ModernFix, Patchouli. 26.4: NeoForge beta, no KubeJS.

## Customization ladder
1. **Configs** (NeoForge): `config/` holds STARTUP/CLIENT/COMMON/SERVER; SERVER syncs to clients and can be overridden per world in `serverconfig/`; STARTUP toggles can desync. `defaultconfigs/` (copied when a world has none) is Forge-lineage, not verified on NeoForge 26.x [unverified]. https://docs.neoforged.net/docs/misc/config/
2. **Datapacks**: recipes, loot, tags, worldgen JSON.
3. **Resource packs**: textures, models, lang, sounds.
4. **KubeJS**: `startup_scripts` (register items/blocks/fluids), `server_scripts` (recipes, tags, loot, events), `client_scripts` (tooltips, client events). 1.21.1: 2101.7.2-build.381 stable (2026-11-01). 26.1.2: 8.0.9 beta, NeoForge only. ProbeJS (`/probejs dump`, VS Code typings) 8.0.3 for 1.21.1 only.
5. **CraftTweaker** 21.0.38, 1.21.1 only; prefer KubeJS.
6. **Own mod** for new mechanics, rendering, GUIs, performance-critical or server logic scripts can't do well.

## Experience mods
- Quests: FTB Quests (1.21.1 2101.1.33; 26.1.2.x), mainly on CurseForge. Odyssey Quests 2.0.3 beta for 1.21.1; 26.x only via unofficial fork Theseus.
- Recipe viewer: JEI (1.21.1 → 26.4); EMI 1.21.1 only (unofficial SEMI for 26.1, same mod id); REI beta on 26.1.2.
- Guidebooks: Patchouli, Modonomicon (current on both), GuideME.
- Defaults: Default Options. Branding: FancyMenu 3.11.2, Drippy 3.2.1. Crash: Crash Assistant 1.11.12, Not Enough Crashes 4.4.9.
- Gating: GameStages for NeoForge, Stagelock, AStages, ProgressiveStages (team stages); KubeJS APIs [unverified]; FTB Quests locks.

## Performance baseline
| Mod | 1.21.1 | 26.1.2 |
|---|---|---|
| Sodium (official NeoForge) | 0.8.15 | 0.9.4 |
| Lithium | 0.15.4 | 0.24.7 |
| ModernFix | 5.28.0 | 5.27.27 |
| FerriteCore | 7.0.3 | 9.0.0 |
| ImmediatelyFast | 1.6.15 | 1.15.3 |
| Entity Culling | 1.12.3 | 1.12.3 |
| Iris | 1.8.14-beta.1 | 1.11.4 |
| Spark | 1.10.124 | 1.10.199 |
| Distant Horizons | 3.4.1 | 3.4.1 |
| C2ME | alpha | alpha (risky) |

Embeddium: unsupported fork, last 1.21.1 build 2025-01; never with Sodium. Don't pair Iris with Oculus. RAM: 4–6 GB light, 8–12 GB heavy; ZGC around 12 GB+; benchmark (vendor guides).

## Own mod toolchain
- NeoForge 26.1+: JDK 25, Gradle ≥ 9.1, ModDevGradle 2.0.141, Mojang names (no Parchment needed); start from https://neoforged.net/mod-generator. 1.21.1: JDK 21, Mojang + optional Parchment [unverified].
- Fabric 26.4: Loom 1.19, Gradle 9.8; Yarn retired.
- Multiloader: jaredlll08/MultiLoader-Template (CC0), Architectury API 20.0.12 for 26.1.2.
- Datagen (GatherDataEvent) for recipes/tags/loot; GameTest via `gradlew runGameTestServer` (exit code = failed required tests).
- Core-mod advice [inferred]: NeoForge only, pack-specific content and events only, datagen + one GameTest smoke test; tweaks stay in KubeJS.

## Pack-dev pitfalls
- AlmostUnified (1.21.1 only, `config/almostunified/unify.json`) for ore/material unification; watch Create crushing strata.
- Tags with `"replace": true` silently drop other mods' entries; Tag Fixes mod helps.
- One big terrain mod; multiple overlap [inferred]. Pin versions; update deliberately.

## Gaps
`defaultconfigs/` on NeoForge 26.x, 1.21.1 JDK docs page, official Heracles 26.x, DH+Iris conflicts: unverified.

## Sources
https://neoforged.net/news/26.1release/ · https://docs.neoforged.net/docs/gettingstarted/ · https://docs.neoforged.net/docs/misc/gametest/ · https://fabricmc.net/2026/03/14/261.html · https://fabricmc.net/2026/12/08/264.html · https://docs.fabricmc.net/develop/porting/mappings/ · https://github.com/KubeJS-Mods/KubeJS · https://kubejs.com/wiki · https://kubejs.com/wiki/addons/probejs · https://www.curseforge.com/minecraft/mc-mods/sodium · https://curseforge.com/minecraft/mc-mods/embeddium · https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge/files/all · https://www.curseforge.com/minecraft/mc-mods/semi-seasonal-emi · https://modrinth.com/mod/theseus-quests · https://www.curseforge.com/minecraft/mc-mods/stagelock · https://github.com/jaredlll08/MultiLoader-Template · https://modrinth.com/mod/almostunified · https://github.com/AlmostReliable/almostunified/wiki/Unification-Config · https://modrinth.com/mod/tag-fixes · https://gdlauncher.com/docs/java-memory-and-gc
