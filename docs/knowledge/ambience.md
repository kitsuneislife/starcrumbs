> **Summary.** The ambience layer of P13 L28 "Enchanting without shaders": small client mods, two resource packs and a flower mod (D-305) that make the islands look and sound alive (flowers and bushes, wakes, falling leaves, fireflies, birds, particle rain, footprints, footsteps, animated mobs and blocks, forest and wind sound) with no shader loader. Lists each pick with what it adds, its cost and the two systems it ties to, the configs shipped, the performance budget with a "low" profile, the compatibility checks and a screenshot checklist for kitsuneislife. Decisions D-283 to D-292 and D-305; research in [the L28 notes](research/notes/2026-12-13-p13-l28-ambience.md).

# Ambience: enchanting without shaders

kitsuneislife asked for the look of the Khaojee Enchanted Visuals pack without shaders. That pack runs Fabric mods through Sinytra Connector and ships Oculus (D-283); this layer takes the same roles from native Forge 1.20.1 projects, keeps every P12 sky and HUD piece as it is, and spends its frame budget where the islands are seen most: grass, trees, water edges and the night sky.

## The set

Side: client unless noted. Sizes are the Forge 1.20.1 files [measured]. "Ties" names the two existing systems each pick works with (vision pillar 6).

| Pick | Version | License | Size | Adds | Ties |
|---|---|---|---|---|---|
| Serene Shrubbery (D-305) | 2.4.0 | ARR (Modrinth) | 863 KB | **side both.** 28 wild flowers and flowering bushes in vanilla plains, forest, meadow, taiga, savanna and badlands; two or three flowers placed together cross-pollinate into 17 hybrid colours; bloom baskets. Its own placement is 1 patch in 50 chunks and vanilla biomes only, so D-310 adds four groups (meadow, woodland, dry, wet; `kubejs/data/starcrumbs/.../wilds/shrubbery_*`, tags `#starcrumbs:shrubbery/*`) at 1 patch in 3 to 4 chunks in matching vanilla and Regions Unexplored biomes | Commons plains and Wilds forests (worldgen); Littlestar album (`cross_pollinated` sticker); `#minecraft:flowers` (dyes, bees) |
| Quark Fallen Logs and Fairy Rings (D-305) | (in pack) | CC-BY-NC-SA 3.0 | 0 | fallen logs in forests, mushroom rings in forests and plains; ring ores set to stone, hollow logs off | Wilds forests and Commons plains (worldgen); mushroom stew and Farmer's Delight cooking |
| Wakes Reforged (D-305) | 1.4.1 | GPL-3.0 | 223 KB | **side both.** wakes behind boats, swimmers and mobs in water | Aquaculture fishing by boat; Wilds ponds and river pools |
| Simple Grass Flowers (rp) | 2.0.0 | CC-BY-NC-ND 4.0, linked not rehosted | 203 KB | clovers, small flowers and pebbles on grass, podzol, mycelium and nylium | Wilds biomes (podzol and mushroom islands); seasons (its colormap is the base Serene Seasons tints) [inferred] |
| Particular Reforged | 1.6.2 | LGPL-3.0 | 564 KB | **side both.** Fireflies on summer-warm nights, falling leaves with ripples, waterfall cascades and mist, cold breath, footstep dust, pollen, spores, embers, chest and barrel bubbles, rain ripples, tumbleweeds | moon/sky calendar (fireflies only at night, never in rain); Wilds (forest islands drop leaves; no waterfalls off island edges since D-314); seasons (cold breath in cold biomes) |
| Cosy Critters | 0.3.3 | MIT | 716 KB | flocks of tiny birds that land on leaves in forest, taiga, jungle and plains (D-300); moths at lamps open to the sky; little spiders from cobwebs | Wilds biomes (birds only in forest-type islands); lighting on own islands (moths at lanterns) |
| Particle Rain | 4.0.4 | MIT | 1.2 MB | rain and snow as particles that blow in the wind, mist and fog in wet and spooky biomes, wind sound | seasons (Serene Seasons decides rain or snow through the same biome call) [inferred]; summer storms that make gold (D-009) |
| Soft Imprints | 2.8.0 | MIT | 592 KB | footprints in snow, snow layers, sand and red sand | seasons (winter snow on islands); Wilds desert islands |
| AmbientSounds | 6.3.12 | LGPL-3.0 | 52 MB (sound files) | forest birds by day, crickets at night, wind high above ground, water near water, caves | seasons (its temperature conditions read Serene Seasons, [measured] `SereneSeasonsCompat`); the void sky (wind on island edges) |
| CreativeCore | 2.12.42 | LGPL-3.0 | 1.1 MB | **side both.** AmbientSounds' library | (library) |
| Presence Footsteps | 1.0.0 (Forge port) | MIT | 5.4 MB | footstep sounds by material for players and mobs | Bestiary creatures (mobs step by weight); Create (metal floors ring) [inferred] |
| EMF + ETF | 3.3.16 + 7.2.9 | LGPL-3.0 | 1.8 MB | engine for the animated models and random or emissive textures | Bestiary (every vanilla mob page now animates); Painter HUD untouched |
| Fresh Animations (rp) | 1.11.2 | custom: modpacks may link it | 725 KB | blinking, breathing, swaying vanilla mobs | Bestiary vanilla mobs; King Slime (a named vanilla slime, D-130) wobbles too |
| FA: Extensions (rp, D-309) | 1.10.2 | ARR, modpacks may link it | 552 KB | Details, Objects, Emissive, Quivers, Creeper and Spider edits in one pack: mob texture variants, animated chests, boats and minecarts, glowing eyes | Bestiary vanilla mobs; Aquaculture fishing by boat |
| FA: Player Extension (rp, D-309) | 1.1.0 | ARR, modpacks may link it | 110 KB | the player idles, walks, sprints, swims, climbs, crawls, jumps and sleeps in Fresh Animations style, first-person hands too | every player in co-op; EMF resets the player model each frame (`resetPlayerModelEachRender`, its default), which should leave Iron's Spells casting poses (playerAnimator) intact [inferred; a client confirms] |
| Motschen's Better Leaves (rp, D-309) | 9.6 | MIT | 1.9 MB | bushy 3D leaves with random rotations for vanilla, Quark and 32 Regions Unexplored leaves | Wilds forests; seasons (its leaf model keeps `tintindex`, so Serene Seasons still tints it) [measured, zip]; Particular falling leaves |
| FWA | 1.3.10 | MIT | 405 KB | doors, trapdoors, gates, chests, levers, lecterns and bells move smoothly; lanterns and chains swing with weather | own islands (every door and chest); Lootr chests in Wilds structures |

Total download about 66 MB, 52 MB of it AmbientSounds' sounds; the server gains two jars (1.7 MB) [measured].

### Rejected (D-291)
Subtle Effects (overlaps Particular, extra library; tried again and dropped in D-305), Grassier Grass (removed in D-305 for Serene Shrubbery), Lushier Forests (D-305: built for newer versions), Polytone with Rainbow Foliage (would override the Serene Seasons leaf tint), Better Biome Reblend (Embeddium already caches biome colours), Continuity and Connected Paths (need Sinytra Connector), FA Player Extension (taken in D-309 at kitsuneislife's request), Cull Leaves (D-309: would win back Better Leaves' GPU cost but needs MidnightLib; add only if a client measures a drop), Xali's Bushy Leaves (D-309: last updated 2023 and needs a second pack for Regions Unexplored), 3D Decorations (alpha), Sound Physics (CPU per sound, little to echo on open sky), Wild Vanilla (no 1.20.1 build). Details in the research note.

## Configs shipped

All in `config/`, synced by packwiz to every client (Forge fills any key we leave out with its default).

| File | What we set | Why |
|---|---|---|
| `particular-common.toml` | `rainbows = false`, `screenShake = false`, `updateNotice = false`; falling leaves `spawnChance` 30 (default 60) and `pollenFrequency` 0.12 (default 0.05) (D-311); the rest default | Botania's GoG sky already draws a daily rainbow (P12); camera shake fights boss mods and comfort; no update chat; drifting leaves and pollen are the motion 3D grass gave before D-305 |
| `quark-common.toml` (D-305) | `world = true` with only `Fallen Logs` and `Fairy Rings` on; `Ores = ["minecraft:stone"]`; `"Hollow Chance" = 0.0` | the rest of Quark stays a block library (D-266); fairy rings would bury emeralds and diamonds
| `fwa-blacklist.json` | mods `create`, `create_connected`, `createaddition`, `create_dragons_plus`, `create_enchantment_industry`, `create_wizardry` | Create's sliding and train doors extend the vanilla door; Create animates them itself |
| `defaultoptions-common.toml` | `defaultResourcePacks`, bottom to top: Simple Grass Flowers, Better Leaves, Fresh Animations, FA Extensions, FA Player (D-309) | turns the packs on at the first launch of an instance, once. Default Options records one `resource-packs` entry in `defaultoptions.journal.json`, so an instance that already ran keeps its old list: enable new packs there by hand (Options, Resource Packs) or delete that entry [measured, jar strings and the dev instance] |
| `cosycritters.json` (P13-L29, D-300) | `configVersion` 1 (the mod's own); `bird.biomeList` = the six default forest, taiga and jungle tags plus `minecraft:plains`, `minecraft:sunflower_plains`, `minecraft:meadow` | every Commons island is plains (D-255), where the defaults spawn no bird at all; birds still need leaves to land on |
| `kubejs/client_scripts/fireflies_season.js` (P13-L29, D-299) | turns Particular's `fireflies` off from mid autumn to mid spring, on in the overworld from late spring to early autumn | Particular reads the base biome temperature, which Serene Seasons does not change, so fireflies would glow over winter snow |

Particle Rain keeps its own JSON defaults (D-287). Cosy Critters overwrites its file only when the file's `configVersion` is older than the mod's (1 in 0.3.3, read from the bytecode), so the shipped file survives; an update that raises the version resets it, and the list must then be shipped again (D-300).

## Performance budget (D-289)

Target: a fresh install keeps the frame rate of the pack before L28 within roughly 15% on the same machine at 12 chunks, with Embeddium [inferred; needs a client measurement]. Where the frames go, from most to least [inferred from what each mod does]:

1. **Particle Rain and Particular** (CPU, particles). The heaviest moment is rain; Grassier Grass, the old GPU cost, left in D-305.
2. **EMF/ETF** (CPU per visible mob). Entity Culling, already in the pack, skips hidden mobs.
3. **Wakes, Cosy Critters, FWA, Soft Imprints, Presence Footsteps, AmbientSounds** (small CPU; Wakes draws only near water). AmbientSounds adds RAM for its sound engine; its 52 MB is mostly on disk.

### The low profile
For a weak PC, in this order, each step in game and saved per instance (render distance and the Embeddium Extra toggles come first, see [performance.md](performance.md#low-profile-for-a-weak-pc)):
1. Wakes: its config screen (Catalogue), turn wakes off or lower their resolution.
2. Particle Rain: `/particlerain` screen (Mod Menu or Catalogue config), lower particle amount and distance.
3. Particular: in `config/particular-common.toml` set `fallingLeaves`, `cascadeMist` and `pollen` to false (fireflies are cheap and worth keeping).
4. Resource packs (Options, Resource Packs): disable Better Leaves first (bushy canopies are the main GPU cost now), then the FA extensions and Fresh Animations.
5. AmbientSounds: `/cmdclientconfig` to lower its volume or turn it off.

## Compatibility checks (no client) (D-290)

| Check | Result |
|---|---|
| Mixins vs Embeddium and Better Clouds | None of the new mixins targets sky, cloud or chunk-mesh classes Better Clouds uses; Particle Rain targets `LevelRenderer` weather and chunk cache methods, Particular and FWA chest renderers [measured, mixin json]. |
| EMF vs the KubeJS Painter HUD | EMF mixins touch entity models and renderers only; the HUD is a GUI layer [measured]. |
| Polytone vs Serene Seasons | Polytone not taken (D-291), so no colormap fights the seasonal tint. Simple Grass Flowers ships near-vanilla colormaps [inferred]. |
| Resource packs vs the GoG sky | Fresh Animations and Simple Grass Flowers carry no sky, sun, moon, planet or environment texture [measured file lists], so `kubejs/assets` moon calendar and Botania planets stay ours. |
| Server boot | The smoke server boots with Particular and CreativeCore; see the gate in the L28 report and `run/server/logs` [measured]. |

## Screenshot checklist for kitsuneislife

Creative, op, on an island with grass and a few trees; Wilds checks on a forest island once L24 lands. Serene Seasons sub-season names tab-complete after `/season set` [unverified syntax].

1. **First launch.** Fresh instance: Options, Resource Packs shows, top to bottom: FA Player, FA Extensions, Fresh Animations, Better Leaves, Simple Grass Flowers, above vanilla. Trees look bushy; F5 shows the player's own idle and walk motion; cast an Iron's Spells spell and check the cast pose. The HUD corner icon, coin and moon look as in P12.
2. **Summer noon, clear.** `/season set mid_summer`, `/time set 6000`, `/weather clear`: Serene Shrubbery flowers and bushes, a fallen log or fairy ring in a forest, flowers and clovers on grass, birds landing on leaves (forest biome), AmbientSounds birds.
3. **Summer night, fireflies.** `/time set 14000`: fireflies over flowers and grass, crickets; Botania planets and the moon calendar texture in the sky.
4. **Rain.** `/weather rain`: particle rain slanting with wind, ripples on water, lanterns swinging (FWA), no rainbow from Particular after it ends (only Botania's).
5. **Storm.** `/weather thunder`: heavier rain; the sky HUD shows the storm icon.
6. **Autumn.** `/season set mid_autumn`, `/time set 1000`: leaves falling and lying flat, orange tints from Serene Seasons on leaves and grass.
7. **Winter.** `/season set mid_winter`, `/weather rain`: snow particles, snow layers, footprints in snow, cold breath.
8. **Island edge.** Stand at the edge of the island at dusk (`/time set 12500`): wind sound from the void; no water falls off the edge (D-314).
9. **Mobs.** `/summon minecraft:zombie`, `cow`, `sheep`, `slime`: Fresh Animations movements; open the Bestiary quest page, the HUD stays clean.
10. **Blocks.** Open a chest, a door, a trapdoor, a lectern; a Create sliding door still uses Create's animation. FA Objects and FWA both animate chests (D-309): if a lid jitters, add the chest to `fwa-blacklist.json`.
12. **Wilds flowers (D-310).** On a fresh world fly into a Regions Unexplored meadow, forest, savanna and bayou: Serene Shrubbery lupines, pansies, foxgloves, liverworts, blanketflowers or hydrangeas every few chunks.
11. **Performance.** F3 at noon on the home island in summer, then in rain: note FPS before and after the low profile.

## Ideas left for later
See [ideas.md](ideas.md#p13-l28).
