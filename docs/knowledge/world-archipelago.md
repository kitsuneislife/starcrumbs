> **Summary.** Design (2026-12-13, approved as D-242, built in P13: [expansion-p13.md](expansion-p13.md)): turn the void overworld into "the Archipelago", a calm ring of player islands close to the hub (the Commons) surrounded by wild floating islands with Integrated structures (the Wilds). Wild loot pays "sideways, never ahead", so exploring helps without skipping an act. Evidence and sources in [research/notes/2026-12-13-world-archipelago.md](research/notes/2026-12-13-world-archipelago.md).

# The Archipelago (proposal)

## 1. The picture
- **The Commons.** The hub sits at the centre. Every team gets its own island in a ring around it, about 256 blocks apart (today: 8192), so neighbours see each other's lights at night and can bridge, ship or ride a Create train across. The ring is pure void: no wild terrain, no wild mobs, island guard as today.
- **The Wilds.** Past about 1000 blocks the sky fills with floating islands of every land biome: Integrated Villages with their Create windmills and Farmer's Delight kitchens, IDAS towers, mines and ruins, later Dungeons Arise. Nothing out there is needed to finish the pack; all of it is worth a trip.
- **Why it fits the vision.** Community (pillar: co-op) becomes physical, exploration becomes a hub like Seasons or the Bestiary, and the Integrated mods already integrate Create, Farmer's Delight and Supplementaries, which matches "depth before breadth" better than a random structure pack.

## 2. How the world is built (verified where tagged)
1. **Terrain.** Skyblock Builder with `Overworld.Default: true` builds the overworld from the registry's `minecraft:overworld` noise settings [measured: `SkyblockPreset.configuredOverworldChunkGenerator`, 1.20.x source]. A datapack override of that file gives our own terrain. The vanilla density function `minecraft:end_islands` already draws "a central island, an empty ring to about 1000 blocks, then scattered islands"; mixed with overworld surface noise it is the Commons and the Wilds in one function [inferred, needs a prototype].
2. **Open Sky biome.** Our noise router feeds the island mask into the biome parameters, so empty sky is a custom `starcrumbs:open_sky` biome (no spawns, no structures, our sky colours) and only solid ground gets land biomes. Structures check the biome at their start, so none start over void [inferred]; `No Void Structures` (Lithostitched, MIT) and `Integrated Patches` (fixes pieces generating in the air) cover what is left [measured: pages].
3. **Home islands.** `world.json5` `islandDistance: 256` (range 64 and up) [measured: generated config]. With `Default: true` the `centeredBiomes` plains ring no longer applies, so island creation runs vanilla `/fillbiome` to plains in a 96-block square around each home (D-007 stays true).
4. **Own island on first join.** A KubeJS login hook runs `/skyblock create` for a player with no team, so everyone wakes on their own island next to friends; joining a friend's island still works through invite and accept.
5. **No ores anywhere.** A Forge `remove_features` biome modifier strips every ore, geode and monster room from overworld biomes; the noise settings turn off ore veins and aquifers. The spine stays sieve-free: metal still comes from mob melting.

## 3. Keeping the progression honest
- **Structure allow list.** Vanilla structures off by biome tags, because their loot or mobs skip acts: strongholds (End portal frames vs the crafted portal), mansions and outposts (totems, raids), ruined portals (obsidian, gold), temples (diamonds), ancient cities. Raids off by game rule. Cataclysm overworld arenas stay off at first: their bosses drop Act 4–6 materials.
- **Loot "sideways, never ahead".** Every Wilds chest is pointed at a `starcrumbs:wilds/<tier>` table when first opened, the way `act5_dungeon_loot.js` already swaps Dimensional Dungeons chests (Lootr keeps it per player). A table pays:
  - more of what the opener's act already has (never the next act's items);
  - wild-only goods: other biomes' seeds and saplings, Supplementaries and Amendments decor, rare foods, music discs, maps to other structures;
  - Littlestar stickers and lore pages for first finds (album rule);
  - **relics**, which the Market buys for emeralds under a cooldown, like Island Contracts (D-087), so explorers earn without flooding the economy.
- **Villages.** Trades are rewritten (VillagersTradingPlus datapack, or MoreJS): food, seeds, saplings, decor and maps; no metal, gear, enchanted books or emerald-for-crops trades. Iron golems drop poppies, not iron. Villagers become a cozy place to visit, not an iron farm.
- **Mob spawns.** Swamp slimes come out (slime is the Act 3 gate); witches, animals, bamboo, kelp and clay stay, since they only shorten Act 1–2 chores sideways. The audit decides the rest.
- **Gate.** `smoke-server.ps1 -Dump` then `audit.ps1` with 0 skips, plus a `/act wilds selftest` that rolls each wild table for every act and fails on any next-act item.

## 4. What the change touches
| Rule today | After |
|---|---|
| D-178 Iron Tide within 512 of home, D-187 kings within 1024 | radius = half the island distance (128) |
| D-126 trains through the Nether, D-055 waystones because islands are 8192 apart | overworld bridges and trains between neighbours become the co-op project; waystones stay for the Wilds, still no wild waystones |
| Nether link | 256 overworld = 32 Nether blocks apart; return portals search 128 blocks, so links stay right [inferred], to test with two portals |
| Hub template | may sit on the natural centre island; the current "hub is not placed" bug must be solved first either way |
| Seasons | plains at home; wild biomes follow their own climate, which makes seed trips seasonal |

## 5. Mods (Forge 1.20.1, checked on Modrinth 2026-12-13)
| Mod | Needs | Phase |
|---|---|---|
| Integrated API, Integrated Villages, Integrated Patches | Create (have), Supplementaries + Moonlight | A |
| Lithostitched + No Void Structures | none | A |
| VillagersTradingPlus (or MoreJS) | none | A |
| IDAS | Quark + Zeta (modules mostly off) | B |
| Integrated Dungeons Arise (replaces WDA, do not ship both), Amendments | Farmer's Delight (have) | C |
| Integrated Catalcysm | Cataclysm (have); restyles its Nether arenas | C, optional |
| Integrated Stronghold | skipped: strongholds stay off | none |

All Integrated mods are All Rights Reserved; packwiz links them, it never ships jars, so private play is fine and a public release (D-003) must list them on a platform that allows them.

## 6. Plan in phases
| Phase | Work | Gate |
|---|---|---|
| W0 | Fix the hub placement; prototype the noise (Commons ring, Wilds, Open Sky) in a test world, screenshots | kitsuneislife likes the look |
| W1 | Island distance, first-join island, plains `fillbiome`, radius rules, ore removal | smoke + audit 0 skips, two-player portal test |
| W2 (A) | Integrated Villages, trades, golem drops, wild loot tables, relics in the Market, "The Wilds" hub chapter, stickers | audit + wilds selftest |
| W3 (B) | IDAS with Quark trimmed; their tables into the wilds tiers | same, plus spark profile of a flight through the Wilds |
| W4 (C) | Dungeons Arise and optional Integrated Catalcysm | same |

## 7. Open risks
- The noise is the hard part: island size must fit large structures, or they overhang [unverified until W0].
- Worldgen cost: Integrated structures are big; pregenerate the Wilds ring on the server (Chunky) and profile with spark.
- Quark is large; leaving its modules on would add content outside the vision, so its config is part of W3.
- With `Default: true` Skyblock Builder's biome filter and `generationStructures` list stop applying; everything is datapack-controlled instead.
