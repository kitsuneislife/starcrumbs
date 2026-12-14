> **Summary.** How Starcrumbs stays smooth: the performance mods and why each is in, how they are configured, the server profile (JVM flags, server.properties, start scripts, Chunky pregeneration) and the client profile (Prism JVM flags, memory, defaults, low profile), what the headless bench measured before and after, what it showed about where the time goes, and a protocol for the client test no server can run. Decisions D-500 to D-507; raw research in [research/notes/2026-12-14-performance.md](research/notes/2026-12-14-performance.md).

# Performance (Q3, 2026-12-14)

## What changed

| Layer | Before Q3 | After Q3 |
|---|---|---|
| Client rendering | Embeddium, Entity Culling | + ImmediatelyFast (HUD, text, maps), Particle Core (particle culling), Embeddium Extra (per-feature toggles), Dynamic FPS (idle window) |
| Memory | FerriteCore, ModernFix | unchanged (their defaults are already the fast settings) |
| World generation | vanilla code paths | unchanged: Noisium and Structure Layout Optimizer were tried and dropped (no measured gain, D-502) |
| Server tick | ServerCore (all defaults), Clumps | ServerCore configured; Async Locator moves structure searches off the tick; Let Me Despawn |
| Tools | spark | + Chunky on the server only; the bench (`smoke-server.ps1 -Bench -Affinity`) |
| JVM | Prism and Forge defaults | G1 profiles for the client (Prism instance) and the server (`tools/server/`) |

Libraries that came with them: Fzzy Config (Particle Core), Almanac (Let Me Despawn). The pack goes from 136 to 145 entries in `mods/` (client-only from 26 to 30); the server syncs 115 jars instead of 110 [measured].

Nothing visual changed: every new mod runs on its defaults or a setting that changes no picture; the Starcrumbs screens, Better Clouds, Chunks Fade In and the ambience layer are untouched (D-500).

## The mods (D-501, D-503, D-505)

| Mod | Side | What it does here | Config |
|---|---|---|---|
| ImmediatelyFast 1.5.5 | client | Batches immediate-mode drawing: the KubeJS corner HUD, Xaero's minimap, Tooltip Overhaul frames, FancyMenu screens, signs, maps; resizes the glyph atlas for the 32x Smooth Font | defaults (its own compat code turns HUD batching off when a resource pack changes core shaders) |
| Particle Core 0.3.3 | client | Frustum culling and cheaper vertex and light work for particles (Particle Rain, Particular, Botania, Iron's Spells, Cataclysm) | defaults |
| Embeddium Extra 0.5.4.4 | client | Sodium Extra for Embeddium: toggles for animations, particles, fog, sky, weather, block entities, toasts; an FPS overlay | defaults (every feature on, so nothing looks different); its knobs are in the low profile below |
| Dynamic FPS 3.11.4 | client | Draws 15 FPS and halves the volume when the window is unfocused; stops drawing and mutes when minimized | `config/dynamic_fps.json`: unfocused 15 FPS (default 1, so a map or contraption on a second screen stays watchable) and half volume (default a quarter, so a jukebox song keeps playing softly); `download_natives` off (no download at launch) |
| Async Locator 1.3.0 | both | Explorer maps, chest maps, dolphins and eyes of ender search for structures off the server thread | `defaultconfigs/asynclocator-server.toml`: `/locate` stays synchronous so `execute store ... run locate` in the tests and quests answers in the same tick |
| Let Me Despawn 1.26.11.1 | both | A mob that picked up an item can still despawn (it drops the item first) | defaults |
| Chunky 1.3.146 | server | Pregeneration on the dedicated server | none; see the server profile |

Both-side mods are `both` so single player and LAN (the integrated server) get them too. Fzzy Config is `both` because it registers network channels [inferred].

### Already in, now configured (D-504)
**ServerCore** (`config/servercore/config.yml`), three changes from its defaults:
- Villagers in a 1x1 cell tick their brain once a second (`lobotomize-villagers`). Trading is unchanged.
- Breeding stops at 32 of one kind within 64 blocks.
- A player cannot move into an unloaded chunk, so flying faster than chunks load no longer stalls the server.

Kept off, with reasons:
- **Activation range.** It would slow Create contraptions, farms and modded mobs out of sight.
- **Dynamic settings.** In 1.5.2 the manager sets the view distance to its own max at start, which in single player overrides the player's render distance. Removing `VIEW_DISTANCE` from its list crashes the server at start [measured, crash report and bytecode]. A dedicated server with many players may turn it on in its own copy, keeping the `VIEW_DISTANCE` entry.
- **`disable-spawn-chunks`.** The hub is at chunk 0,0 and its scripts run while it is loaded.

**ModernFix** keeps its defaults. `deduplicate_location` and `deduplicate_climate_parameters` were tried and dropped: ModernFix keeps them off for their load-time cost, and the bench showed no difference worth it (D-504). `dynamic_resources` (client RAM) is a client-test candidate: it changes when models bake.

**FerriteCore, Clumps, Entity Culling and Embeddium** already default to their fast settings.

### Left out
Every candidate and the reason is in the [research notes](research/notes/2026-12-14-performance.md). The short list:
- **Tried and dropped:** Noisium and Structure Layout Optimizer. No measured gain (below), and the profile puts generation time in vanilla noise sampling, which neither touches.
- **Not worth the risk or overlap:**
  - Canary and Radium: stale Lithium ports with a wide mixin surface over the entities and block entities that Create, AE2 and Botania rely on.
  - AI Improvements: changes how mobs look at players.
  - Krypton: little gain for a group of friends.
  - FastSuite and FastWorkbench: Polymorph owns crafting results.
  - Starlight: not needed since 1.20.
  - Memory Leak Fix and its ports: ModernFix already carries the fixes.
  - LightSpeedRe: an undocumented loader cache.
  - C2ME: no Forge 1.20.1 build.
- **Need a client test first:** BadOptimizations (sky and lightmap caching, against our moon-calendar sky) and Cull Leaves (D-309).

## Server profile (D-505, D-506)

Files in `tools/server/`:
- **`user_jvm_args.txt`**: Aikar's G1 flags with `-Xms6G -Xmx6G`. Copy it over the one the Forge installer writes. Every flag starts on Java 17 and 21 [measured]. 6 GB suits up to about six friends; the heap in use after load is 1.0–1.7 GB with no player [measured], so 4 GB is the floor. Leave 1–1.5 GB of RAM to the system. The bench measured no tick or generation difference against plain `-Xmx4G` in a 5-minute run [measured]. The flags are for long sessions with a full heap, where short GC pauses matter [unverified for this pack].
- **`server.properties`**: the keys to merge before the first start.
  - `level-type=skyblockbuilder:skyblock`.
  - `view-distance=10` and `simulation-distance=8`.
  - `sync-chunk-writes=false`: saves go to the IO thread, but a power cut can lose the last seconds.
  - `allow-flight=true`: gliding and flight must not kick players.
  - `spawn-protection=0`: Skyblock Builder protects the hub.
- **`start.sh` and `start.ps1`**: sync the server side of the pack from `main` with packwiz-installer-bootstrap, then start Forge with the JVM file.

**Pregeneration with Chunky** (D-505, amends D-302). Generation is the heaviest thing the server does: 40–95 ms per chunk on the world-gen threads [measured, below]. A friend flying an elytra into new Wilds makes the server generate as fast as they fly. Before friends travel far, run these from the server console:

| Where | Commands | Chunks |
|---|---|---|
| Home grid and the Wilds ring | `chunky world minecraft:overworld`, `chunky radius 2000`, `chunky start` | about 62,500 |
| Nether | `chunky world minecraft:the_nether`, `chunky radius 1000`, `chunky start` | about 15,600 |
| End | `chunky world minecraft:the_end`, `chunky radius 1500`, `chunky start` | about 35,000 |

Use `chunky pause` while people play and `chunky continue` when they leave; a run picks up again after a restart. At 40–50 ms per chunk on one thread the overworld square is under an hour, and Chunky runs several chunks at once [inferred]. The world folder grows by 1–2 GB [unverified].

## Client profile (D-506, D-507)

- **Memory**: the Prism instance keeps 2 GB minimum and 6 GB maximum. On a PC with 8 GB of RAM, lower the max to 4 GB in Prism (Edit, Settings, Java).
- **JVM flags**: `tools/client-jvm-args.txt`, written into the instance's `JvmArgs` by `setup-prism-instance.ps1` and `build-prism-zip.ps1` (`OverrideJavaArgs=true`).
  - G1 with a 37 ms pause target (brucethemoose's client set), so garbage collection does not stutter frames [unverified for this pack].
  - It drops the two flags Java 21 removed.
  - It leaves out `AlwaysPreTouch`, so an 8 GB PC does not commit 6 GB at launch.
  - Prism picks Java 17.
- **Defaults** (`config/defaultoptions/options.txt`, applied on first launch only): render distance 12, simulation distance 8. Each player can raise them.
- **Existing players**: a player who imported v0.1.0 keeps the old instance settings. To get the flags, re-import `Starcrumbs.zip` from the next release, or paste the flag line from `tools/client-jvm-args.txt` into Prism (Edit, Settings, Java, JVM arguments).

### Low profile for a weak PC
In this order; the ambience steps are in [ambience.md](ambience.md#the-low-profile):
1. Render distance 8, simulation distance 6 (Video Settings).
2. Embeddium Extra (Video Settings, its extra pages): turn off the particle types you never notice (rain splash, ash, spores), lower Cloud Distance, and turn off animations of blocks you rarely look at. Page names come from its lang file; the client shows where each sits [unverified].
3. The ambience low profile (Wakes, Particle Rain, Particular, resource packs, AmbientSounds).
4. Better Clouds off in its config. Clouds are a large share of the frame on weak GPUs [unverified].

## Measurements (D-500)

**Method.** The headless bench runs on primarina (i5-13420H: 4 P-cores and 4 E-cores; 16 GB):

```
pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Bench -Seed 20261214 -Affinity 0xFF
```

The bench uses `-Xmx4G` unless stated. Chunk generation is a line of 33 fresh chunks per place, forced from the server thread; a warm-up line comes first and is not compared. The census counts structure starts in a 1 km Wilds square without terrain, which times jigsaw planning and checks parity.

**Pin the CPU.** Unpinned runs fell into two speed modes about 1.7x apart, whatever the flags [measured, 9 runs]. Windows likely moves a background server onto the E-cores [inferred]. Only pinned runs are compared.

Pinned runs, two of each, values listed run by run:

| Measure | Before (main) | After Q3, as first built | Q3 + tuned G1 (`-Xms4G`) |
|---|---|---|---|
| Startup to Done (s) | 36.1, 35.6 | 35.9, 36.2 | 35.8, 36.6 |
| Commons gen mean / p95 (ms per chunk) | 41 / 91, 40 / 91 | 41 / 91, 41 / 116 | 39 / 101, 40 / 92 |
| Wilds gen mean / p95 | 47 / 85, 46 / 87 | 46 / 82, 47 / 69 | 46 / 80, 46 / 68 |
| Nether gen mean / p95 | 73 / 81, 74 / 89 | 75 / 80, 74 / 128 | 73 / 96, 74 / 84 |
| End gen mean / p95 | 95 / 153, 85 / 119 | 87 / 152, 90 / 127 | 84 / 137, 95 / 151 |
| Census, 4225 chunks (ms) | 1844, 1654 | 1611, 1822 | 1497, 1558 |
| Structure starts in the census | 4, 4 | 4, 4 | 4, 4 |
| mspt under load, mean (ms) | 5.3, 5.2 | 5.9, 5.7 | 5.3, 5.0 |
| Heap in use after load (`spark health`) | 1.4, 1.1 GB | not printed, 1.4 GB | 1.4, 1.1 GB (no GC before it: `DisableExplicitGC`) |

"As first built" includes Noisium, Structure Layout Optimizer and the ModernFix deduplication, all dropped after this table. The final state runs main's world-generation code; its pinned run measured startup 35.8 s, Commons 39, Wilds 45, Nether 72 and End 85 ms per chunk, census 1596 ms with the same 4 starts, 4.8 ms mspt under load and 1.1 GB heap [measured]: the same as before, as expected.

**What it shows:**
- **World generation.** No measurable change from Noisium or Structure Layout Optimizer: every difference is inside the run-to-run spread. The census found the same structures, so neither changed the world.
- **JVM flags.** In a 5-minute bench the tuned G1 set and the default generate chunks and tick the same. Only the census, which allocates thousands of proto-chunks, ran about 10% faster (1497 and 1558 ms against 1611–1844) [measured, 2 runs, small sample].
- **Startup.** Unchanged at about 36 s to "Done" on the server.
- **Server tick.** It was already light: about 2–3 ms median with no player. In a fresh world about 5% of ticks sit near 50 ms, which is vanilla saving unloading chunks in spare tick time, not lag. After the 5-minute test run the idle p95 was 2.9 ms.
- **Where generation time goes**, from a JFR profile [measured]:
  - Vanilla noise sampling is about 45% of the world-gen threads.
  - ModernFix's own world-gen code is 8%, Integrated API's structure checks 4%, and Iron's Spellbooks' aquifer mixin 4%.
  - Moog's Paths runs three pathfinding threads that stay busy while new Wilds generate. They are off the tick, but on a 4-thread PC they compete with world generation and rendering [inferred]. There is no setting for them.

Details in the [notes](research/notes/2026-12-14-performance.md#what-the-runs-and-the-profile-showed).

**Can't be measured headless:** the client-side mods (frame rate, frame time, client memory) and the effect of Async Locator, Let Me Despawn and the ServerCore settings, which need villagers, mobs and players. They rest on what each mod does [inferred] and are listed for the client test.

### Client test protocol (needs a client)
On the PC that plays, with the same world and spot each time: the home island at noon in summer, render distance 12.
1. **Baseline.** With F3 open, note FPS standing still for 30 s, then while turning a full circle. F3+2 shows the frame-time graph.
2. **Rain.** Run `/weather rain` and repeat step 1.
3. **Profile.** Run `/sparkc profiler start --timeout 60` while flying into new Wilds, then open the link. Look for `ChunkBuilder`, `ParticleEngine`, `LevelRenderer` and any mod in the top frames.
4. **GC.** Run `/sparkc gcmonitor` for 5 minutes of play. G1 pauses over 50 ms, or more than one every few seconds, mean the heap is too small: raise the max memory.
5. **Integrated server.** Run `/sparkc tps`. Over 50 ms mspt in single player means the world is the limit, not rendering: pregenerate on a server or lower the simulation distance.
6. **Compare.** Repeat the steps on v0.1.0 if a copy is around. Record the numbers in a [tests/](../tests/) note as the baseline for later changes.
7. **Check by eye:**
   - ImmediatelyFast: the HUD corner, Xaero's minimap and tooltips draw correctly.
   - Particle Core: particles still show at the screen edges while turning.
   - Embeddium Extra: Better Clouds look the same (its cloud options are at defaults).
   - Dynamic FPS: the window drops to 15 FPS when alt-tabbed, and the jukebox gets quieter.

**Drop rule.** A client mod that shows no FPS or frame-time gain in steps 1–3, or any glitch in step 7, leaves the pack. The same rule removed Noisium and Structure Layout Optimizer.
