# Changelog

All notable changes to the pack. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow semver.

## [Unreleased]

## [0.3.0] - 2026-12-14
Every tool is Tinkers now, saplings grow when you crouch, and lava drips are faster to multiply. Existing worlds keep working.
### Added
- Squat Grow: sneak repeatedly next to a sapling to grow it faster. Only saplings, so crops still follow the seasons (D-526).
- Two stone and two clay make a dripstone block, and the stonecutter splits one into four pointed dripstones, so you can run several lava drips at once (D-528).
- Crouching repeatedly near a hanging pointed dripstone speeds up its drips: lava into a cauldron and mud into clay (D-529).

### Changed
- Vanilla pickaxes, axes, shovels, hoes and swords can no longer be crafted or upgraded to netherite: every tool is made with Tinkers' Construct (D-525). Vanilla tools found as loot still work.

## [0.2.5] - 2026-12-14
### Changed
- Replaced e4mc with e4all 2.6.0 for hosting co-op worlds through Open to LAN.

## [0.2.4] - 2026-12-14
### Changed
- New instances default to 8 chunks of render distance, 5 chunks of simulation distance and Decreased particles. Embeddium Extra shows the FPS counter with extended statistics off.

## [0.2.3] - 2026-12-14
### Changed
- Clients now download Starcrumbs Music.zip from Catbox through packwiz. Existing players can enable it in Options > Resource Packs.

## [0.2.2] - 2026-12-14
### Changed
- The Starcrumbs Music resource pack is on by default in new instances when its zip or folder is in `resourcepacks/`. The songs are still not part of the pack (D-474); an existing instance enables it once in Options > Resource Packs.

## [0.2.1] - 2026-12-14
The pack's own items now show the mod name Starcrumbs. Worlds from 0.2.0 or older lose those items and quest progress: start a new world.

### Changed
- The pack's namespace is `starcrumbs` instead of `modpack` for every item, block, tag, loot table, gateway and quest (D-524).

## [0.2.0] - 2026-12-14
Smoother and ready for friends: optimization pass, Luxium lighting, Skyblock as the default world type, internet LAN with e4mc, and the Prism instance named with its version and the star icon. Existing 0.1.0 worlds keep working; re-import the zip to get the new name, icon and Java flags.

### Added
- Play with friends over the internet: Open to LAN gives an address anyone can join (e4mc, client only).
- Luxium (pre-alpha lighting mod, client only) is on by default with sky shadows; its alpha notice is pre-acknowledged (D-522).

- Smoother play with nothing changed on screen: ImmediatelyFast draws the HUD, minimap, tooltips and menus in fewer calls; Particle Core skips particles you cannot see; Dynamic FPS drops to 15 FPS and half volume when the window is in the background and stops drawing when it is minimized; Embeddium Extra adds per-feature toggles (particles, animations, fog, sky) to the video settings for slower PCs.
- A lighter server tick: Async Locator finds structures for explorer maps, treasure maps, dolphins and eyes of ender without pausing the server; Let Me Despawn lets mobs that picked something up despawn again.
- Server owners: Chunky for pregenerating the Wilds, the Nether and the End, plus JVM flags, server.properties keys and start scripts in `tools/server/` (see `docs/knowledge/performance.md`).

### Removed
- Chunks Fade In: it breaks Luxium's chunk shader on world load (D-522).

### Changed
- The Prism instance starts Java with tuned G1 garbage collector flags. Players who imported v0.1.0 get them by importing the new `Starcrumbs.zip` or by pasting `tools/client-jvm-args.txt` into the instance's JVM arguments.
- New installs start at render distance 12 and simulation distance 8.
- In every world: villagers in a one-block cell think once a second, breeding stops at 32 animals of a kind nearby, and players can no longer fly into unloaded chunks.

## [0.1.0] - 2026-12-14
First public version: six acts, the Archipelago, Littlestar and her album, Wish Night and the Magic Jukebox, Regions Unexplored Nether biomes and Nullscape End. Needs a new world.

### Added
- New worlds start on the Skyblock type in the Create World screen (Default World Type, client only; D-520).
- The Prism instance is named "Starcrumbs <version>" and uses the star icon, for imports and the local instances (D-521).
- Wish Night: on the thin moon before the new moon (night 7 of a new world, then every 8 nights), toss a fallen star into water to make a wish; Littlestar carries it up and at dawn the sky sends back a seasonal treat and a Starlit Record. The first wish of an island brings the Magic Jukebox.
- The Magic Jukebox and nine Starlit Records (Caramelldansen, Let the Light In, Bershy, Oddloop, Otsukare Summer, Wuthering Heights, Mood Ring, Nonsense and Space Song): use a record on it to play, again to take it out. The song name and, when your game has them, the synced lyrics float above it while Littlestar dances round it. Records also come from each season's festival and the Market's curio dealer; vanilla discs play too. A new album page, "Songs & Wishes", with five stickers. The pack ships no song audio or lyrics: kitsuneislife adds them from his own copies with `tools/jukebox/music.ps1`, which builds a local resource pack.
- A new End: Nullscape reshapes the outer End into tall floating mountains with three new biomes (ash-grey shadowlands with bone trees, void barrens, amethyst crystal peaks) and glowstone trees in the highlands, all vanilla blocks. End cities, the Ruined Citadel, ender slime islands and Draconic chaos islands still generate there and are as easy to find as before. Start a new world: the End cannot switch over in an old one.
- A richer Nether with no new mod: Regions Unexplored's five Nether biomes are on (blackstone basins with obsidian spires and blue cobalt trees, glistering meadows, infernal holts of brim willows, mycotoxic undergrowth of giant bioshrooms, and the redstone abyss), with vanilla mobs and ores. Cobalt, soulstone and quartz generate in all of them, and Ignis's burning arena and the soul black smith can now appear there too.
- Slime wings in Act 3: craft a wing frame from feathers, leather and a brass sheet and pour liquid slime over it in a casting basin to get Tinkers' slimelytra, a glider for the Wilds with no armor that wears down. The End elytra stays the armored, legendary way to fly. New quest "Slime Wings" pays 16 rockets, and the Market then sells 16 flight rockets for 4 emeralds.
- More to find in the Wilds: buildings no longer need a wide flat patch of island to appear, and villages and rare buildings sit closer together (about 6 places per square kilometre instead of 4.4, and 8 villages where there was 1). `/worldmap structures` draws every structure on a map with a legend and counts.
- Every boss in Littlestar's album: three new boss pages with one sticker per boss (Umvuthi to the Harbinger, the Ender Dragon, Wither, Gaia and the Chaos Guardian included), each with her own reaction to your first win. New Bestiary pages for Ignis's Ignited Revenants and the Ascension's factory machines, and a "Boss Hunter" capstone that fills as the stickers do (emeralds, an advanced dungeon key, levels). Boss pages that paid only XP now add emeralds.
- Tooltip frames for almost every item that matters (from about one in five to over four in five): one family per mod, trinkets, music discs, gate pearls by boss, Draconic modules by tier, guides, tools, gifts and brews; basic items and decorative blocks keep the plain tooltip. Chunks now fade in faster (half a second) with the normal fog.
- Paths across the Wilds: a dirt road that crosses every biome of an island and seven biome trails (meadow, woodland, stone, dry, snowy, wet, cherry blossom), plus paths out of every village, IDAS building and way sign. Lantern posts, signposts with arrows at path ends, barrels, crates, benches, pebbles, grass, flowers, petals and leaf bushes line them. Smaller biomes, wider rivers that still never spill, and a few more villages and wild buildings. `/wildpaths` measures it all.
- Starcrumbs look in every screen: Smooth Font 32x for all text, and our own soft lilac buttons and sliders (amber on hover).
- Starcrumbs title screen, loading screen and window: the day sky with our logo and splash lines, a night-sky loading screen with a star-gold bar (FancyMenu, Drippy Loading Screen), the night sky behind world loading, Littlestar napping in the pause menu, and the window title and icon "Starcrumbs"; the Prism instance takes the star icon.
- Xaero's Minimap and World Map: a small round map in the top-right corner, north up, with the coin and star counters under it; no coordinates, no mob radar, cave maps only in the Nether; discovered waystones and teammates show on the map; the world map opens with M. Its B, Z and Y keys are unbound so backpacks, Quark's hotbar changer and Cataclysm armor keep theirs.
- Wilds lighthouses: four lighthouse islets just past the ring of home islands (north, east, south, west), whose lamps light at dusk and sweep the sky. From Act II (quest "The Lighthouse Keeper"), a lighthouse waystone carries you to safe ground at the edge of the Wilds in its direction; any waystone brings you home. Stars fall where you land on Star Shower nights, the curio dealer buys wild saplings, and there are two new quests and two album stickers.
- Boss trials (P14): six new gateways give every homeless boss a fight with a boss bar and a payout: the Sun Grove (Umvuthi, act 2), the Bone Court (Iron's Dead King, act 4), the Cursed Sands (Ancient Remnant) and the Storm Spire (Scylla, act 5), the Frosted Prison (Maledictus) and the Abyssal Rift (the Leviathan, act 6). The Sculptor comes by a crafted Sculptor's Call (act 3). Gate bosses scale with the party and may enter islands; their weapons stay trophies with no recipe, and Maledictus, the Leviathan, the Remnant and Scylla no longer break blocks. A Bestiary row of nine boss pages and a Littlestar sticker, "Uninvited Guests".
- Wilds wildlife (P14): Friends & Foes crabs, penguins, maulers, glares and spring mooblooms; Mowzie's nagas, foliaaths, umvuthana and Elokosa howlers; Quark foxhounds, wraiths and shibas. All at low weights, each with a melting recipe where it is a monster. The Ascension now brings the Ancient Factory's watcher and prowler as extras.
- Tooltips speak the pack's language (Tooltip Overhaul): every one of its 30 frames now belongs to a family of items (king trophies, Cataclysm gear, the arsenal, frost, Nether and soul fire, waystones, Draconic reactor and energy, AE2 storage, Create, Botania flowers, kitchen feasts, mob drops, early flint tools and more), each with its own gentle effect behind the text, a soft vignette and an animated icon; Littlestar's gold star frame is the richest, each act frame carries its planet and motif, the mod's own diamond, silver and amber frames are back, and uncommon, rare and epic items are framed by rarity. Common items stay plain and no 3D preview shows.
- Client polish: distant chunks fade in and rise from below (Chunks Fade In), a sliding hotbar selector and livelier slots (Immersive UI), and a pickup list in the bottom-right corner that skips cobblestone-generator blocks (Loot Journal, optional on the server for exact counts and backpack pickups).
- Falling into the void no longer kills: Forgiving Void drops you back from the sky over the last ground you stood on (overworld and End), for 2 hearts of damage; Littlestar gives her edge tip after the first such fall.
- Corail Tombstone replaces Corpse: a death leaves a grave on the nearest solid ground that only its owner can open, with every item and all XP; its enchantments, potions, magic items, merchant and abandoned-grave structure are off.
- The Archipelago (P13): an empty sky disc around the hub where every player gets an own island 256 blocks from the next, and beyond 1000 blocks the Wilds, floating islands of 60+ biomes (Regions Unexplored) with rivers and waterfalls into the void.
- Wild structures: ten Integrated Villages, a curated set of 54 IDAS buildings, cozy villager trades that never pay emeralds, and Act 1 spawners only.
- Wild loot that pays sideways, never ahead: tables keyed to the opener's act, five relics the Market buys, guides that lead to wild structures, an optional Wilds chapter and a Littlestar album page.
- Neighbour care: Withers keep off a neighbour's island, Nether portals always lead home, waystones in the Wilds and villages.
- Ambience without shaders: moving grass, falling leaves and fireflies, birds and bugs, rain particles, snow imprints, ambient sound and footsteps, Fresh Animations.
- Littlestar (Estrelinha), base: her typed speech bubble with a synthesized chime voice, and a 36-sticker island album chapter of the pack's events and cozy deeds, with its count on the HUD. One source in `tools/album/album.jsonc`.
- Littlestar as a companion: a first-day tour, lines at every act and hub milestone, "ask her" with a fallen star or `/littlestar ask`, gentle hints after a stall, comfort on the first deaths, a goodbye in the credits; album rewards (HUD pennant star, star lamp block, gold booster-pack cover, constellation of initials, sleepy face).
- Littlestar speaks less: her bubble and voice only at key moments, one short line each (50 characters or fewer); every other line is a quiet chat line. The tour is two tips, the act beats are one line, and side chapters no longer speak.
- Fix: the client no longer crashes on start; L_Ender's Cataclysm is pinned at 3.16, the last version Cataclysm: Spellbooks works with.
- Littlestar hardening:
  - She keeps to one unprompted line per two quiet minutes, and no moment gets two lines of hers.
  - Her chat record shows her face.
  - Sneak skips one line per press, and her lines wait while a screen is open.
  - A long queue drains faster.
  - `/littlestar reset` also clears feasts and pantry.
- Pack base: Minecraft 1.20.1, Forge 47.4.29, managed with packwiz.
- Performance: Embeddium, Entity Culling (client), FerriteCore, ModernFix, ServerCore, spark.
- Core: Tinkers' Construct 3.12.1.231 (+ Mantle), Skyblock Builder (+ LibX), Serene Seasons (+ GlitchCore), JEI (+ MezzConfig), Jade.
- Dev tools: Prism instance setup script and headless server smoke test.
- QoL: Mouse Tweaks, AppleSkin, Controlling, Clumps, Polymorph, TrashSlot, Corpse, Crash Assistant, Default Options, Configured, Catalogue.
- Quests and scripting: FTB Quests (+ FTB Teams, FTB Library, FTB XMod Compat), KubeJS (+ Rhino, Architectury).
- Seasons HUD: Stardew HUD (time, day, weather, season).
- Island teams: islands are mirrored into FTB Teams parties, so island-mates share quest progress.
- Spawn hub and the "Spark" start island with a new starter kit, replacing the vanilla skyblock chest.
- Act 1 resource loop without sieves: flint stonecutter (cobblestone to gravel to sand), clay from mud, smooth stone cauldron.
- Quests: Welcome and Act I "Spark" chapters (29 quests, English and Portuguese), generated from `tools/quests` by `tools/build-quests.ps1`; FTB Filter System for tag tasks.
- Vanilla tutorial toasts and onboarding screens are skipped on first launch.
- Progression audit (`tools/audit`): checks every live recipe against the act map; Act 1 has no skips.
- Fixed: a smooth stone cauldron or a flint stonecutter could be melted into iron in Act 1.
- Every island and the spawn hub are in plains (no more mushroom-field or snowy islands).
- Create 6.0.8: andesite machines, water wheels, press, mixer, fan, millstone and pump in Act 2.
- Act 2 "metal from monsters": drowned melt into copper, lightning turns pigs into gold-giving zombified piglins, witches give emeralds. Summer is now the storm season.
- Andesite from cobblestone and gravel, belts from leather, mud, clay and grout through fan washing and the mixer.
- Create gravel washing gives flint only, and its dough-to-slime recipe is removed (no early iron or slime).
- The Nether stays sealed until Act III: portals do not light without the Act III stage.
- Quests: Act II "Smeltery" and the Bestiary chapter (59 quests in total, English and Portuguese).
- Smoke test `-Tests` runs console regression checks (`tools/tests`).
- Mods for Acts 3-6 (D-011): Botania, Lootr, Dimensional Dungeons, Gateways to Eternity, Iron's Spells 'n Spellbooks with Construct's Casting, Apotheosis with Tinkers' Integrations and Tinkers With Enchants, Mystical Agriculture, L_Ender's Cataclysm and Applied Energistics 2, each entering only at its act (`kubejs/server_scripts/mod_entry_gates.js`, contract in `docs/knowledge/mods-acts3-6.md`).
- Off for balance: Apotheosis random affixes, mob gem drops and Village module; necromancer spawns; inferium drops; Iron's wandering trader trades; Cataclysm overworld spawns.
- Progression audit maps the recipe types of the new mods.
- Fixed: the smoke test now counts Forge `[thread/ERROR]` lines and KubeJS errors; it had missed every Forge error. The two errors it then found are fixed: a Cucumber tag file race and a broken Tinkers' Integrations fluid effect.- Act III "Slime & Brass": slime from seeded slimy grass, zinc from strays frozen in a Freezing Pit, slime flux, Botania mana bridges, a tamed basic dungeon tier, and the Nether Sigil that opens the Nether for the whole island.
- Act IV "Nether": a real Nether, cobalt and the gem cast, the living geode (amethyst), lapis from soul-stained amethyst, deepslate from heat and pressure, blazes melting into cinder essence, Iron's Spells, Apotheosis, eight Mystical Agriculture crops that feed the smeltery, and the Wakening Ember ritual on a blaze spawner.
- Act V "Blaze": the blazing blood loop (Blood Calls Blood), Tier 4 alloys, the Magma Tide and Ancient Forge gateways, Botania Terra, a crafted End portal behind the End seal, and the Market hub.
- Act VI "End" and finale: crowning a Legend, the Fellowship rule, the AE2 "Island Runs Itself" line, the Last Gate trial ending with the Harbinger, the island guard, and credits written from the team's own history.
- Quests: Acts III–VI, the finale and the Market (223 quests in total, English and Portuguese); the Bestiary gains act 3 and act 4 rows.
- Progression audit covers all six acts: 0 skips, nothing late or unreachable.
- Smoke test: console tests wait on game ticks (stable under lag), runs share one server at a time, and `-Fresh` keeps the packwiz jars.
- P9 tooling: quest, string and audit fragments per lote (`extends`, `tools/strings.d`, `tools/audit/progression.d`); the builders fail on duplicate keys and overlapping quest nodes.
- Seasons & Kitchen hub (P9 L5): Farmer's Delight, Slice & Dice, Aquaculture 2 and Spice of Life: Carrot Edition; the Island Almanac announces seasons and opens one festival per season; the Tinkers dagger is the kitchen knife; fishing boxes and grass give seeds, never metal.
- Act 2 island life (P9 L6): Waystones (island-to-island travel, no dimensional warp), Sophisticated Backpacks, Tinkers' Levelling Addon, Create Connected, Jade Addons; Summer Rush, Before the Frost and Winter Freezes the Pit; the Bestiary trophy wall; the Co-op hub; spring carrots and potatoes in the starter kit.
- Act 3 creatures (P9 L7): Friends & Foes, Mowzie's Mobs and Mutant Monsters placed by act for a void world; every new monster melts; winter iceologers; the Wrought Chamber and Frozen Throne boss gates; Create package-logistics quests; Bestiary kill tiers (50/250) and creature pages.
- Act 4 dungeons and magic (P9 L8): YUNG's Better Nether Fortresses (blaze spawner kept), Artifacts as dungeon-only curios, Cataclysm: Spellbooks (Ignis fragments into spell gear; blades and elytra removed), Create: Wizardry; advanced dungeons hold act 4 loot only; the Dungeons hub with delves and boss rematches.
- Act 5 power and Market (P9 L9): Create Crafts & Additions (manyullyn-gated alternator, motor, tesla coil; blazing-blood straw burner), Create: Enchantment Industry capped at vanilla levels, the Ancient Forge Debris Board, twelve repeatable Island Contracts, act 5 loot in burning dungeons, a leather spout, the Forge Party co-op quest.
- Act 6 endgame (P9 L10): ExtendedAE, MEGA Cells and AE2WTLib; YUNG's Better End Island and Moog's End Structures; a victory monument; the Ascension, an endless gate with Ignis, the Netherite Monstrosity and the Harbinger, team tiers and a board (`/act6 ascensions`); `/act6 chronicle`; gate bosses scale to party size; Ignis and the Monstrosity respect mob griefing on islands.
- Act 1 purpose (P10 L11): FD straw, canvas and rope build Create sails and pulleys (the hose pulley is now reachable); the Starfall night event; fishing junk cleanup; purpose tooltips and JEI pages; the Workshop's Brickworks Order.
- Act 2 automation (P10 L12): Tinkers reinforcements are poured by a Create spout, the Magnetic modifier takes a C&A copper spool and iron rod, and the Create drill and saw take cast Tinkers parts; the Iron Tide on the third-quarter moon; the new Workshop hub chapter with its Act II row.
- Act 3 logistics (P10 L13): Create track takes a Botania livingrock slab and a pig iron nugget, the precision mechanism a manasteel nugget, and the runic altar an electron tube; a rails quest row with the Nether Line; the Slime Moon King Slime on the full moon; the Workshop's Track Factory.
- Act 4 magic tech (P10 L14): mana powder → liquid mana → molten mithril for orbs, rings and a mithril Tinkers material; salvaged affix materials make imperium and supremium essence; Mystical Agriculture gear and Iron's melee weapons removed; the Arcane Convergence on the new moon; Iron's loot in YUNG fortresses.
- Act 5 Draconic (P10 L15): Draconic Evolution 3.1.2 with Brandon's Core and CodeChicken Lib, without its armor and tools; draconium as a Tinkers material that melts only in blazing blood; C&A-powered fusion crafting gates the End portal frames and the energy core; the Draconic Comets event; Market and Workshop power contracts.
- Act 6 Draconic end (P10 L16): awakened draconium from a dragon heart, a Tinkers material and the Chaotic modifier; the Draconic reactor with the co-op Long Burn and contained meltdowns; the Last Gate key takes awakened draconium; the Workshop's Fusion Line.
- Every P10 purpose tooltip follows one pattern (gold unlock, dark aqua use, gray mechanic); Portuguese quests say Fim, Ender and draconium consistently.
- Vision pillar 6 "depth before breadth" and the cross-mod chain map (`docs/knowledge/progression-chains.md`).
- Act 1 review (P11 L17): the smeltery quest needs a formed smeltery; beetroot cuts into sugar and fishing boxes give apples, so the Harvest Supper is reachable; fish bones feed Tinkers bone parts; the kama gathers straw; the Star Shower on moon phase 1.
- Act 2 review (P11 L18): the Iron Tide rises only on the player's own island; the press ram is a cast iron hammer head; pressed rotten flesh makes leather; backpack magnets take a copper spool instead of lapis; optional bronze, Channeling, goggles and schematic quests; Workshop rows in act order.
- Act 3 review (P11 L19): the Nether Sigil is assembled on a Create line with slimesteel and molten brass; Create brass needs liquid slime; the sigil gate is console-tested; quest rewards pay into the next step; the Slime Moon king rises only on the own island.
- Act 4 review (P11 L20): the Arcane Convergence essence drop works; netherite wizard armor no longer skips the smithing template; livingrock, cobalt and mana diamond feed the MA pedestal, the reforging table and the arcane anvil; spell writing and arcane anvil quests; the audit reads each step of a sequenced assembly.
- Act 5 review (P11 L21): Botania terrasteel and elementium gear removed in favour of Tinkers modifiers; failed gateways no longer burn islands; comet children are plain magma cubes; Comet Night on moon phase 7; Market precision and experience contracts.
- Act 6 review (P11 L22): the Last Gate has a wave per act (7, with the Forgemaster for Act V); dragon's breath infuses with Botania mana, so End shelves are reachable; the island guard covers every gateway mob; Ascension refunds void cores; AE2 controller and assembler take earlier-act parts.
- Vertical integration review (P11 L23): blazewood is craftable (ichor turns earth slime saplings into bloodshroom); the Wither is the Act 4 nether star source; Botania Act 3 gear removed; the salvaging table takes Tinkers heads; every `/act<N>` sub-command checks operator rights; one tooltip key shape and one set of Portuguese terms across acts.
- Sky and HUD polish (P12): Botania's Garden of Glass sky in every overworld with the six acts as planets and a new aurora; a moon per phase that shows its night event (slime moon, star shower, iron tide, convergence ring, comet); a pixel sun; Better Clouds (client); a wooden moon plaque under the Stardew HUD with tonight's moon, its event or "???" and the 8-night calendar; pixel-exact season icons.
- Amendments (decor only): wall lanterns, skull piles and candles, carpeted stairs, hanging flower pots, items on signs and tool hooks; its lectern screen and fire tweaks are off (D-304).
- Bushier flora (D-305): Serene Shrubbery flowers and bushes with cross-pollination into new colours, Quark fallen logs and mushroom fairy rings, and boat and swimming wakes (Wakes Reforged). A new album sticker, "A New Colour", for the first hybrid flower.
- Livelier flora and mobs (D-309 to D-311): Fresh Animations: Extensions (mob details, animated chests and boats, glowing eyes), the Fresh Animations Player Extension (your own walk, swim, climb and sleep animations) and Better Leaves (bushy trees, Regions Unexplored included), all on by default on a fresh install with the extensions above Fresh Animations; Serene Shrubbery flowers now grow every few chunks in the Wilds' Regions Unexplored meadows, forests, savannas and bayous; twice the falling leaves and more pollen.

### Removed
- Grassier Grass: the flowers, bushes and logs above give the floor its life at a fraction of the GPU cost (D-305).

### Fixed
- Stepping stones no longer have patches of Open Sky at their edges: every block of a stone now takes the Wilds biome around it (D-414).
- Gate failures no longer break blocks or set fire: Emerald Grove and Hellish Fortress now match every other gate (D-434).
- The game no longer crashes when a Cataclysm item, block or boss is drawn (hovering a Cataclysm item in JEI, a boss in the world): Lionfish API is back on 2.8, the version L_Ender's Cataclysm 3.16 was built for (D-450).
- The Sculptor's Call no longer summons the Sculptor over the void or into a wall: it needs firm ground and three free blocks where you look (D-342).
- Stepping stones and islets no longer get a thin horizontal slit every 16 blocks where a river line crosses them. Needs a new world.
- A lighthouse waystone trip no longer fails after it is granted: the trip and the lamp beams used a constant KubeJS does not have, so the teleport got no facing (D-390).
- New players were whisked to their island 15 seconds after joining, before they could see the hub or its waystone. Now Littlestar points at the waystone, touching it takes them home (or she does after 2 minutes), and the hub waystone is always remembered so they can come back (D-322).
- The Ancient Forge ranking no longer floats in the sky near spawn: it hangs on a plaque at the hub, seen only up close (D-323).
- The Wilds sky was full of 1 to 5 block specks: the floating rocks are now islets of about 20 to 80 blocks, a few per square kilometre, only in the gaps between islands; big islands are unchanged (D-314). Needs a new world.
- Water no longer pours off islands into the void: springs are gone, and rivers are now stairs of level pools joined by low weirs, cut into island interiors so every water block has solid under it and on every open side; it stays still when it freezes, thaws or gets a block update, and nothing falls off a rim. Pools and ponds from the lake feature are enclosed when placed. Sand and gravel banks never sit over air, so they no longer fall off rims (D-314). Needs a new world.
- Creating a singleplayer world crashed: More Density Functions was server-only, so the client lacked `moredfs:radius` that the Archipelago terrain uses. It now installs on both sides.
- Quest titles and chapters with "&" (Slime & Brass, Seasons & Kitchen) showed "Invalid formatting": the generator escapes "& " for the quest book.
- Littlestar never greeted a new player: the onboarding, the stall guide, her bubble and her chat lines failed on Java calls that only run with a player online; the Commons island check failed the same way. All five calls fixed.
- A new world no longer opens on a Slime Moon: its calendar starts on a quiet crescent, and the sky, the HUD and the events agree (D-307). Nights: quiet, quiet, Comet, Slime Moon, Star Shower.
- The album chapter comes right after Welcome in the quest book, and an earned sticker now hides its empty slot (D-308).
- The moon no longer passes over a planet every night: the planets on its track were redrawn off it, all six acts still in the sky (D-307).
- The fallen star has its own solid gold texture (it showed holes and a purple glint), and asking Littlestar with it takes sneak + use, once per 30 s (D-308).
- The HUD no longer logs "Unknown Painter type" at login.
- The fallen star sprite had a missing row under its top point; the point now joins the arms. The "A Wish Caught" and "Her Name" stickers show a bottle o' enchanting and a name tag instead of a fallen star, so no sticker is a star inside the gold star (D-312).
- The Wilds no longer sits at the bottom of the quest book: hubs follow the acts in the order they open (Wilds, Seasons & Kitchen, Bestiary, Market, Workshop, Co-op, Dungeons), and the locked Finale and Ascension move to the end (D-313).

### Changed
- Gates give more time (Q3): every wave clock is longer, normal waves by three quarters and boss waves twice over (the Harbinger and the Act V and VI bosses now have 10 minutes), with longer pauses between waves, on our gates and on the Gateways ones the pack keeps. A failed gate gives its pearl back once as a second-chance pearl (the same pearl if no wave was cleared), Littlestar says so, and a gate that closes or is removed takes its stray wave mobs and boss bars along.
- A new player finds a quest book in the first hotbar slot on reaching their island (once, also when joining a friend's island), and Littlestar tells them to open it. Tinkers' and Apotheosis' guide books no longer come in the starting inventory: the quests that introduce those mods give them, and they stay craftable (D-350, D-351).
- The hub is a small, cozy sky island: the waystone "The Commons" at the centre of a stone plaza, a spruce gate with the welcome sign, paper lanterns, flowers, a flowering azalea tree with benches, and the Forge ranking plaque. Still fully protected; stray fire is put out (D-320, D-321). New worlds only.
- Polish (P12): a title card and chime when an event night falls, a countdown to the next event on quiet nights, festival pennant next to the date while the season festival is open, and an island birthday each season with fireworks and a cake.
- HUD (P12): a small HUD of our own replaces Stardew HUD: top left a round sky window tinted by the time of day with the sun, the weather or tonight's moon in it, season and day, weekday and time, and a coloured line on event nights; top right a gold coin with the emeralds carried ("Something stirs tonight..." until the act unlocks it).
- The Wilds gaps hold more islets, a little larger: about 26 per square kilometre instead of 15, most 20 to 80 blocks across, still no specks (D-360). Needs a new world.
- Stepping stones: one islet at each corner of the island grid from about 525 blocks out, small near the homes and growing towards the Wilds, so the horizon shows land to hop or bridge to; never inside a home or on the axes (D-361). Needs a new world.
- Moog's Paths: lantern-lit roads lead out of every wild village and footpaths with cairns out of every wild ruin or camp, plus biome trails on the islands; a path ends at an island rim and never crosses the void (D-362). Needs a new world.
