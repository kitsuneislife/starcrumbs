> **Summary.** Raw notes for the Q3 optimization lote (D-500 to D-507): what the pack already had, every Forge 1.20.1 performance mod checked on Modrinth on 2026-12-14 (version, date, side, license, what it does, what was taken or left and why), the JVM sources, the searches and the dead ends. The study, the profiles and the measurements are in [performance.md](../../performance.md).

# Q3 performance: research notes (2026-12-14)

Tags: [measured] = read from the Modrinth API, a jar or a smoke run on 2026-12-14; [inferred] = reasoned from measured facts; [unverified] = a page claim or memory not confirmed here.

## What the pack already had [measured, `mods/*.pw.toml`]
| Mod | Version | Side | Since |
|---|---|---|---|
| Embeddium | 0.3.31 | client | foundation (the Sodium port for Forge 1.20.1) |
| Entity Culling | 1.12.3 | client | foundation |
| FerriteCore | 6.0.1 | both | foundation |
| ModernFix | 5.28.9 | both | foundation |
| ServerCore | 1.5.2 | both | foundation, never configured (all defaults) |
| Clumps | 12.0.0.4 | both | foundation |
| spark | 1.10.53 | both | foundation |

Configs: none of these had a file in `config/`, so every one ran on its defaults. ModernFix 5.28.9 defaults [measured, generated `modernfix-mixins.properties`]: about 60 perf and bugfix mixins on; off are `dynamic_resources`, `dynamic_entity_renderers`, `faster_item_rendering`, `deduplicate_location`, `deduplicate_climate_parameters`, `clear_mixin_classinfo`, `remove_spawn_chunks`. ServerCore 1.5.2 defaults [measured, generated `config/servercore/config.yml`]: dynamic performance, activation range, breeding caps and villager lobotomy all off; `reduce-sync-loads` and `cache-ticking-chunks` on.

## Candidates checked (Modrinth API, Forge + 1.20.1 filter, 2026-12-14) [measured]
Columns: newest file for Forge 1.20.1, its date, the project's declared sides (c = client, s = server), license, verdict.

### Rendering and client
| Mod (slug) | Version, date | c / s | License | Verdict |
|---|---|---|---|---|
| ImmediatelyFast (`immediatelyfast`) | 1.5.5+1.20.4-forge, 2026-06-30 (game versions 1.20 to 1.20.4; mods.toml `[1.20,1.20.4]`) | req / unsup | LGPL-3.0 | **Taken** (D-501). Batches immediate-mode drawing: HUD, text, item icons, maps, signs. Our HUD is heavy on exactly this (KubeJS Painter corner HUD, Xaero's minimap, Tooltip Overhaul frames, FancyMenu screens). No known conflict found with FancyMenu, Xaero's or Embeddium (search below). packwiz first picked 1.2.7+1.20.2 by release date; pinned to 1.5.5 by version id `rvsLEEZU`. |
| Particle Core (`particle-core`) | 0.3.3+1.20.1+forge, 2026-02-05 | req / unsup | MIT | **Taken** (D-501). Frustum culling and faster vertex/light work for particles, per-type reduction; says it improves on Sodium. Needs Fzzy Config 0.7.5+ and Kotlin for Forge 4.11+ (both in range). 0.3.0 disables an optimization by itself when it meets instability; 0.3.3 fixed custom VertexConsumer crashes. Our particle load: Particle Rain, Particular, Botania, Iron's Spells, Cataclysm. |
| Fzzy Config (`fzzy-config`) | 0.7.7+1.20.1+forge, 2026-09-15 | req / req | TDL-M | Library of Particle Core. Set `both`: it registers network payloads, and a client-only library with channels risks a refused join on a server without it [inferred]. |
| Dynamic FPS (`dynamic-fps`) | 3.11.4, 2026-01-29 | req / unsup | MIT | **Taken** (D-501). Lowers the frame rate and volume when the window is unfocused or minimized. Pure saving with nothing lost in play. FPS Reducer (ARR, 2025-07) does the same; left. |
| Embeddium (Rubidium) Extra (`rubidium-extra`) | 0.5.4.4, 2025-01-19 | req / unsup | LGPL-3.0 | **Taken** (D-501). Sodium Extra port: per-feature toggles (particles, animations, fog, sky, weather, block entities), the low-profile knobs a weak PC needs, in the Embeddium video screen. Requires Embeddium (`*`). |
| Embeddium plus (`embeddium-plus`) | v1.0.2.2, 2024-12-19 | req / unsup | MIT | Left: overlaps Embeddium Extra, small project (25k downloads). |
| (Sodium) Chloride (`chloride`) | FORGE-mc1.20.1-v2.0.3, 2026-12-13 | req / unsup | Defensive Public Source Non-Commercial | Left: overlaps Embeddium Extra; non-commercial custom license. |
| TexTrue's Embeddium Options | 0.1.5, 2024-02-06 | req / unsup | MIT | Left: only reorganizes the options screen. |
| Sodium Options API | 2.0.0+1.20.1-forge, 2026-12-08 | req / unsup | LGPL-3.0 | Left: a library for other mods' option pages; nothing in the pack needs it. |
| More Culling, Enhanced Block Entities | none for Forge 1.20.1 | | | Dead end (Fabric only). |
| Cull Leaves (`cull-leaves`) | 4.1.1, 2025-12-12 | req / unsup | MIT | Left (D-309 stands): add only if a client measures a drop with Better Leaves. |
| Cull Less Leaves Reforged | 1.0.5, 2023-12-01 | req / unsup | LGPL-3.0 | Left: stale, same reason. |
| BadOptimizations (`badoptimizations`) | 3.0.1, 2026-11-28 | req / unsup | ISC | Left for a client test: caches the lightmap and sky colour; our sky is Botania's GoG sky with the moon calendar and Better Clouds, so a stale sky or light is the risk and no headless test can see it [inferred]. |
| Fast Paintings | 1.2.7, 2024-05-07 | req / req | ARR | Left: paintings are rare on islands. |
| Model Gap Fix, Sodium Dynamic Lights | | | | Left: visual, not performance (dynamic lights cost frames). |
| Fast IP Ping | 1.0.13, 2026-12-11 | req / unsup | LGPL-3.0 | Left: speeds only the server-list ping. |
| LightSpeedRe (`lightspeedre`) | 1.20.1-2.0.16, 2026-12-09 | req / unsup | LGPL-3.0 | Left: claims 48–71% faster pack loading; how it does it is not documented on the page, and a loader-level cache on a 148-mod pack is a crash risk with no measurement possible headless [unverified]. |

### Memory and loading
| Mod | Version, date | Verdict |
|---|---|---|
| FerriteCore 6.0.1 (2023-10-22) | already in | All mixins on by default; nothing to tune. |
| ModernFix 5.28.9 (2026-11-28) | already in | `deduplicate_location` and `deduplicate_climate_parameters` tried and dropped (D-504): ModernFix keeps them off by default (its option notes: location dedup saves RAM but makes every new ResourceLocation costlier; climate dedup saves about 2 MB and slows datapack reload), and the bench showed no memory difference above run-to-run noise. `dynamic_resources` (the large client RAM saving) left off until a client test: it changes when models bake, which mods reading baked models at load can trip over [inferred from the option's own note]. |
| Memory Leak Fix 1.1.5 (2024-01-06), its modern port 1.0.0 (2026-11-09), Put A Plug In It 1.3.0 (2026-10-07), Saturn 0.1.3 (2024-02-09) | Left: ModernFix 5.x already carries the leak fixes on 1.20.1 (`bugfix.world_leaks`, `buffer_builder_leak`, `ender_dragon_leak`, `packet_leak`) [measured, option list]; ImmediatelyFast declares old Memory Leak Fix versions incompatible [unverified, changelog]. |
| Redirected 2.0.1 (enum deduplication) | Left: first published 2026-12-14, the day of this study. |
| Smooth Boot (Reloaded) 0.0.4 (2024-01-08), Fastload 3.4.0 (2023-08-15) | Left: stale; ModernFix already sets thread priorities and speeds world join (`thread_priorities`, `suspend_integrated_server_during_load`). |
| Lazy DFU | none for Forge 1.20.1; ModernFix's `dynamic_dfu` does the same | Dead end. |

### Server tick, world generation, entities
| Mod | Version, date | c / s | License | Verdict |
|---|---|---|---|---|
| Noisium (`noisium`) | 2.3.0+mc1.20-1.20.1, 2024-08-21 | unsup / req | LGPL-3.0 | **Tried, dropped** (D-502): no measured gain in pinned bench runs; the profile puts world-gen time in vanilla `ImprovedNoise` sampling, not the paths Noisium rewrites. Faster noise sampling and chunk filling with 1:1 vanilla parity claimed. Issues: #42 (open) air in water with Performant, not in the pack; #25 Ad Astra crash, closed; nothing else for Forge 1.20.1 [measured, GitHub issues]. packwiz first picked the older 2.0.1 `merged` build; pinned 2.3.0 by id `gbYUKrDP`. Parity checked by the census commands on a fixed seed (performance.md). |
| Structure Layout Optimizer (`structure-layout-optimizer`) | 1.0.12, 2026-11-14 | unsup / req | MIT | **Tried, dropped** (D-502): census planning time and structure starts unchanged in pinned runs. Faster jigsaw placement (box octree for piece intersection, skipping blocked jigsaw blocks, earlier filtering for big NBT pieces). Our Wilds villages (Integrated Villages), IDAS buildings and Moog's structures are jigsaw. Its one layout-changing option `deduplicateShuffledTemplatePoolElementList` stays off. Needs Resourceful Config and Forge 47.3.12+. |
| Async Locator (`async-locator`) | 1.20-1.3.0, 2023-06-22 | unsup / req | MIT | **Taken** (D-503). Moves structure searches off the server thread for villager explorer maps, chest exploration maps, dolphins, eyes of ender and `/locate`. Fixes the open risk "a cartographer levelling in explored Wilds can pause the server". Server config (`asynclocator-server.toml`): `locateCommandEnabled` turned off so `execute store ... run locate` in the tests still answers in the same tick. Only known conflict: Structure Essentials (not in the pack). |
| Let Me Despawn (`lmd`) | 1.26.11.1, 2026-11-03 | opt / req | LGPL-3.0 | **Taken** (D-503). Mobs that pick up an item stay despawnable (they drop the item when they go), so Wilds zombies holding a stick no longer pile up forever. Needs Almanac (bundles DungeonConfig). |
| Chunky (`chunky`) | 1.3.146, 2024-05-06 | opt / opt | GPL-3.0 | **Taken, server only** (D-505), amends D-302: an admin pregenerates the Wilds ring, the Nether and the End before friends fly there. Not on clients. |
| Canary (`canary`) | mc1.20.1-0.3.3, 2024-02-08 | opt / opt | LGPL-3.0 | Left: Lithium port with a large mixin surface over entities, AI, block entities and hoppers; untouched for 22 months; our tick load is Create, AE2, Botania and modded mobs, which Canary's vanilla-focused mixins help least while carrying the most risk [inferred]. Crash logs in the wild list it in Forge 1.20.1 stack traces (no root cause found). |
| Radium (`radium`) | 0.12.4, 2024-09-09 | unsup / req | LGPL-3.0 | Left: the other Lithium port, same reasoning. |
| AI Improvements | 0.5.2, 2023-06-10 | unsup / req | ARR | Left: stale; its big savings come from removing "look at player" goals, a visible change to every mob. |
| Get It Together, Drops! | v1.3, 2023-06-10 | unsup / req | MIT | Left: Clumps and ServerCore's merge radii already cover drops and orbs. |
| Ksyxis 1.4.6 (2026-10-08), ServerCore `disable-spawn-chunks`, ModernFix `remove_spawn_chunks` | | | | Left: spawn chunks are the hub (chunk 0,0); `hub.js` and the hub protection run while it is loaded. Measured cost of an idle server is low (performance.md). |
| Starlight (Forge) 1.1.2+1.20 | 2023-07-08 | | LGPL-3.0 | Left: 1.20 rewrote the vanilla light engine; Starlight is not maintained past it [unverified]. |
| Alternate Current forge-mc1.20-1.7.0 | 2023-08-25 | unsup / req | MIT | Left: almost no redstone dust on islands. |
| FastSuite 5.1.2, FastWorkbench 8.0.4, FastFurnace 8.0.2 (2026-06-19) | | req / req | ARR | Left: Polymorph already owns crafting-table recipe choice; a second mod replacing the crafting result path is a conflict risk; Create and Tinkers cache their own recipe lookups [inferred]. |
| NoTick 1.1.30, Despawn Tweaks 2.0.0 | 2026 | unsup / req | LGPL-3.0 | Left: NoTick stops far entities (would freeze Create contraptions and farms); Despawn Tweaks overlaps Let Me Despawn. |
| Krypton Reno 26.1.1-1.20.1 (2026-06-07) | | opt / opt | LGPL-3.0 | Left: network stack rewrite; pays off with many players, a group of friends gains little, and it replaces Netty handlers that Forge's own login uses [inferred]. |
| Connectivity, Fast Async World Save, Smooth Chunk Save | none on Modrinth for Forge 1.20.1 | | | Dead end (CurseForge-only or Fabric only; D-003 keeps the pack on Modrinth). |
| C2ME | no Forge 1.20.1 build | | | Dead end. |
| Thunderbolt Core / AE2 Lightning Tech | 2.0.5 | | LGPL-3.0 | Left: a content addon (overloaded channels), not a pure optimization. |

## Searches
- "ImmediatelyFast Forge 1.20.1 incompatible FancyMenu OR Xaero OR Embeddium": no documented conflict; a FancyMenu crash log lists IF mixins in the stack, which shows only that both touch the same screen code [measured, search 2026-12-14]. Links: <https://modrinth.com/mod/immediatelyfast/version/txcO4lNF>, <https://forums.minecraftforge.net/topic/155133-1201-forge-error-exit-code-1>.
- "Particle Core Forge 1.20.1 Particle Rain Particular": no conflict report; AsyncParticles lists Particle Rain, Particular and Particle Core as compatible (<https://modrinth.com/mod/particle-core/version/0.3.0+1.20.1+forge>, <https://modrinth.com/mod/particle-rain/version/v4-beta.8+1.20.1-forge>).
- "Canary Forge 1.20.1 Create crash": no direct report; Canary appears in unrelated Forge 1.20.1 crash logs (<https://forums.minecraftforge.net/topic/160651-world-crashing-when-i-go-to-the-end/>).
- Noisium issues: <https://github.com/Steveplays28/noisium/issues?q=is%3Aissue+forge>.
- Structure Layout Optimizer page: <https://modrinth.com/mod/structure-layout-optimizer>.
- Async Locator page: <https://modrinth.com/mod/async-locator>; config keys read from `AsyncLocatorConfigForge.class` (SERVER config).
- Particle Core page: <https://modrinth.com/mod/particle-core>.

## JVM
- Aikar's flags, PaperMC docs: <https://docs.papermc.io/paper/aikars-flags> (read 2026-12-14). G1, Xms = Xmx, 6–10 GB, leave 1–1.5 GB to the OS. The page now also lists `-XX:+UseCompactObjectHeaders`, which only exists from Java 24 and stops Java 17 from starting; left out.
- brucethemoose, Minecraft Performance Flags Benchmarks: <https://github.com/brucethemoose/Minecraft-Performance-Flags-Benchmarks> (read 2026-12-14). Java 17 for 1.16.5+; client G1 with `MaxGCPauseMillis=37` and a short-pause tune; server G1 "very close to the aikar defaults"; ZGC needs more RAM and threads; large pages on Windows need admin (left out). Its `G1ConcRSHotCardLimit` and `G1ConcRefinementServiceIntervalMillis` were removed from the JVM after Java 17 (Temurin 21.0.13 prints "Ignoring option G1ConcRSHotCardLimit; support was removed in 21.0" [measured]), so they are left out to keep one flag set that starts on Java 17 and 21. Both shipped sets were started with `-version` on Temurin 17.0.21 and 21.0.13 with no warning [measured].
- Java version: Forge 47 (1.20.1) targets Java 17; the pack's tools pin Temurin 17. Java 21 with generational ZGC is not adopted: no measurement here on a modded 1.20.1 pack, and the gain is pause length, which G1 at 6 GB already keeps short [inferred].
- Measured on primarina: default `-Xmx4G` against the server flag set at the same heap (performance.md).

## What the runs and the profile showed
- **Two speed modes on primarina.** Unpinned bench runs fell into a fast mode (startup about 36 s, Commons gen about 40 ms per chunk) or a slow one (about 53 s, about 70 ms), whatever the flags: a default `-Xmx4G` run with JFR attached was as fast as the tuned G1 runs, and `-Xms4G` alone was slow [measured, 9 unpinned runs]. The i5-13420H has 4 P-cores (logical 0–7) and 4 E-cores; Windows likely moves a background console process onto the E-cores [inferred]. `smoke-server.ps1 -Affinity 0xFF` pins the server, and only pinned runs are compared in performance.md. The first "G1 is 40% faster" reading was this noise and was dropped.
- **ServerCore 1.5.2 dynamic settings.** Removing `VIEW_DISTANCE` from the list crashes the server at start (`IllegalStateException: VIEW_DISTANCE has not been initialized yet!` in `DynamicManager.<init>`) [measured]. The constructor calls `modifyViewDistance(VIEW_DISTANCE.getMax())` and the class references the client `Options`, so on an integrated server it most likely overwrites the player's render distance [inferred from bytecode strings]. Dynamic stays off.
- **JFR profile of a bench** (`-XX:StartFlightRecording`, `jfr print`, last 95 s; 7855 samples) [measured]:
  - World generation workers: noise sampling (ImprovedNoise, SimplexNoise, PerlinNoise, density functions, the climate R-tree) is about 45% of their samples; ModernFix's own world-gen code (aquifer prefetching, density memoizing) 8%; Integrated API's structure checks 4%; Iron's Spellbooks' aquifer mixin 4%.
  - Three `moogs_paths-pathfind` threads were busy the whole window, about as many samples as all world-gen workers together. They are off the tick, sized from `availableProcessors` (3 on 12 logical CPUs) and have no config [measured, `PathfindWorker.class`]. On a 4-thread PC they compete with world generation and rendering [inferred]; cost of D-410's networks, noted, not changed.
  - Idle server thread: mostly serializing chunks for saving (`PalettedContainer` encode in `ChunkSerializer`). Vanilla saves unloading chunks while the tick has time left, so in a fresh world about 5% of ticks sit at 45–50 ms with a 2–3 ms median: spare time used, not lag [inferred from the profile and vanilla's `haveTime` loop]. After the 5-minute test run the idle p95 was 2.9 ms [measured].
  - KubeJS scripts are about 1 ms per idle tick [inferred from samples].

## Dead ends
- More Culling, Enhanced Block Entities, C2ME, Lazy DFU, Fast Async World Save, Connectivity: no Forge 1.20.1 file on Modrinth.
- packwiz picks the newest *release date*, not the newest version: for ImmediatelyFast and Noisium it chose older builds (1.2.7+1.20.2, 2.0.1 merged). Pin by version URL (`packwiz modrinth add https://modrinth.com/mod/<slug>/version/<id>`).
