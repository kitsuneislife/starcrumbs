> **Summary.** Creature audit (2026-12-13): every living entity the pack's mods register, read from the jars and the pack's configs, with its state in this pack, the file and decision that set it, and the proposal: re-enable, keep off with a reason, or give a boss a home. Seven bosses had no home; this note plans gateway trials, a summoned test and quest pages for them, and Wilds spawns for the wildlife. Decisions from D-340 in [decisions.md](../../decisions.md); design in [hub-bestiary.md](../../hub-bestiary.md).

# Creature audit (2026-12-13)

## Sources
- Entity lists: every `entity.<mod>.<name>` key in each server jar's `en_us.json` (`run/server/mods`, synced from main on 2026-12-13) [measured]. Cosy Critters is client-side only (`mods/cosy-critters.pw.toml`, `side = "client"`): ambient particles, no server entities.
- Drops: every `data/*/loot_tables/entities/*.json` in the jars [measured]; the pack's overrides in `kubejs/data/*/loot_tables/entities/`.
- Spawns: `config/*.toml|json`, the generated defaults in `run/server/config` and `run/server/world/serverconfig`, the jars' `forge/biome_modifier`, `worldgen/structure`, `worldgen/structure_set` and `tags/worldgen/biome/has_structure` files, and the pack's overrides in `kubejs/data/*/tags/worldgen` and `kubejs/data/modpack/forge/biome_modifier` [measured].
- Recipes that use boss drops: the main dump `run/server/kubejs/probe/recipes.json` [measured].
- Wake-up keys: the string tables of Mowzie's `EntityUmvuthi`, `EntitySculptor`, `EntityWroughtnaut`, `EntityFrostmaw` classes (`active`, `alwaysActive`, the Sculptor's `testing`, `pillar`, `customer`) [measured]. The 2026-12-13 smoke run showed the saved NBT: Scylla saves `Sleep` (capital S) but a summon with `Sleep:0b` still saves 1, so it is not read back; Umvuthi and the Remnant save no wake key at all [measured]. The gates pass no wake keys.
- Decisions read: D-027, D-038, D-065 to D-072, D-078, D-091, D-100, D-103, D-204, D-214, D-217, D-227, D-230, D-257, D-267, D-272, D-294; docs: hub-bestiary, hub-dungeons, hub-endgame, act4 to act6, world-terrain, wilds-structures, integration-review, ideas.

## Findings that were not in any doc
1. **Iron's Spells' Citadel (boss Tyros, `irons_spellbooks:fire_boss`) and Ancient Battleground generate in the Nether.** Both use `#minecraft:has_structure/bastion_remnant`; D-294 turned off only the overworld Iron's structures. Tyros drops a melee scythe (`decrepit_scythe`) that D-138 removes from crafting but not from loot.
2. **Koboletons spawn in the Wilds deserts.** Cataclysm's `koboleton_spawns.json` (dry, hot, sandy, not badlands) matches the Wilds desert; the island guard's comment "Cataclysm mobs never spawn naturally in the overworld" is out of date since P13. Harmless: the guard only empties explosions, and its bones and ancient metal open nothing before Act IV (pharaoh mage armor needs magic cloth and a nature rune).
3. **Witherite and void core gear still craft in Act VI.** D-027 removed the Nether bosses' gear; the Harbinger's witherite still makes the laser gatling, meat shredder and wither assault shoulder weapon, and void cores the void forge and void assault shoulder weapon. Same rule, never applied.
4. **The iceologer tag also covers snowy biomes.** The pack adds plains to `friendsandfoes:has_iceologer` with `replace: false`, so Friends & Foes' own `collections/snowy` stays: iceologers also visit Wilds snow in winter. Fits D-069.
5. **Illusioners are placed by IDAS templates** (4 in `apothecary_abode`), so the Friends & Foes illusioner meets players in the Wilds although its natural spawn is off.

## Inventory
Legend: **on** spawns or is reachable now; **gate** only from a Gateways trial; **struct** only in a structure that generates; **off** never meets a player; **built** players make it. Projectiles, effects, vehicles, displays and spell summons are listed by class at the end.

### Mowzie's Mobs 1.8.2
| Entity | Kind | State now | Set by | Proposal |
|---|---|---|---|---|
| lantern | passive | on, plains at night | `mowziesmobs-common.toml` (D-065) | keep |
| grottol | passive | on, Nether stone | same (D-065) | keep |
| ferrous_wroughtnaut | boss | gate, Act III | `gateways/wrought_chamber.json` (D-067) | keep; tag for party scaling (D-346) |
| frostmaw | boss | gate, Act III | `gateways/frozen_throne.json` (D-067) | keep; tag for party scaling |
| umvuthi | boss | off (grove structure off) | `has_mowzie_structure.json` empty (D-067, D-294) | **gate, Act II: The Sun Grove** (D-341) |
| umvuthana, _raptor, _crane | hostile | off (empty biome list) | `mowziesmobs-common.toml` | **Sun Grove waves**; raptors and their band also in Wilds savannas (D-349) |
| umvuthana_follower_*, crane_player | pet | off | Sol Visage summons | follows the visage; trophy kept |
| sculptor | boss (climb test) | off (monastery off) | `has_mowzie_structure.json` | **summoned test, Act III: the Sculptor's Call** (D-342) |
| bluff | hostile | off (monastery only, needs no sky) | config | **appears with the Sculptor** (spawned beside him) |
| naga | hostile | off | config, empty biome list | **Wilds beaches and stony shores** (D-349) |
| foliaath, baby_foliaath | hostile / pet | off | config | **Wilds jungles**; baby from its seed (D-349) |
| elokosa_howler, follower | hostile | off | config | **Wilds forests at night** (D-349) |
| boulder | effect | — | Sculptor attack | — |

### Friends & Foes 5.0.7
| Entity | Kind | State now | Set by | Proposal |
|---|---|---|---|---|
| copper_golem | built | built (Act II) | D-065 | keep |
| tuff_golem | built | built, undocumented | `enableTuffGolem` true | keep; bestiary page (tuff from Wilds undersides) |
| iceologer | hostile | on in winter, plains + snowy | `has_iceologer.json`, `creatures_spawns.js` (D-069) | keep |
| wildfire | boss-lite | on, Nether citadel | F&F default (D-065) | keep |
| illusioner | hostile | struct (IDAS apothecary) | spawn off, raids off (D-257) | keep as is |
| crab | passive | off | `enableCrabSpawn` false (D-065) | **on: Wilds beaches and mangroves** (D-348) |
| penguin | passive | off | `enablePenguinSpawn` false | **on: Wilds snowy beaches and stony shores** |
| moobloom | passive | off | `enableMoobloomSpawn` false | **on: Wilds flower forests, spring and summer** |
| mauler | neutral | off | `enableMaulerSpawn` false | **on: Wilds deserts, badlands, savannas, low weight** |
| glare | passive | off | `enableGlareSpawn` false | **on: Wilds dark forests** (lush caves do not exist) |
| rascal | passive | off | mineshafts only | **keep off**: no mineshafts in a sky world, and its prize is a bundle of vanilla loot |
| barnacle | hostile | off | oceans only | **keep off**: no oceans (sea level -64, D-245) |
| player_illusion, ice_chunk | effect | — | — | — |

### Mutant Monsters 8.0.8
| Entity | Kind | State now | Set by | Proposal |
|---|---|---|---|---|
| mutant_skeleton, mutant_enderman | mini-boss | on in the Nether; Chemical X | `creatures_spawns.js` (D-068) | keep |
| mutant_zombie, mutant_creeper, mutant_snow_golem, spider_pig | mini-boss | Chemical X only | same | keep |
| mutant_zombie_villager | mini-boss | Chemical X on a zombie villager | same | keep; melts like the mutant zombie |
| creeper_minion | hostile | from the mutant creeper | — | keep |

### L_Ender's Cataclysm 3.16
| Entity | Kind | State now | Set by | Proposal |
|---|---|---|---|---|
| ignis, netherite_monstrosity | boss | struct, Nether; gates | D-091, D-099, D-230 | keep |
| ignited_revenant, ignited_berserker | hostile | struct, Burning Arena | default | keep |
| ender_guardian, ender_golem, endermaptera | boss / hostile | struct, End (Ruined Citadel) | D-043 | keep |
| the_harbinger | boss | gate, finale and Ascension | D-038, D-214 | keep |
| the_prowler, the_watcher | hostile | off (Ancient Factory off) | `ancient_factory_biomes.json` empty | **Ascension waves** (D-352) |
| ancient_remnant | boss | off (Cursed Pyramid off) | `cursed_pyramid_biomes.json` empty | **gate, Act V: The Cursed Sands** (D-344) |
| koboleton | hostile | **on in Wilds deserts** | `koboleton_spawns.json` default | keep; melts; page |
| kobolediator, wadjet | mini-boss | off | pyramid | **Cursed Sands waves** |
| modern_remnant | pet | off | hatched from the remnant skull | follows the Remnant drop |
| ancient_ancient_remnant, old_netherite_monstrosity | legacy | off | kept for old worlds | **keep off**: duplicates of current bosses |
| scylla | boss | off (Acropolis off) | `acropolis_biomes.json` empty | **gate, Act V: The Storm Spire** (D-344) |
| clawdian, hippocamtus, cindaria, urchinkin | hostile | off | Acropolis | **Storm Spire waves** |
| maledictus | boss | off (Frosted Prison off) | `frosted_prison_biomes.json` empty | **gate, Act VI: The Frosted Prison** (D-345) |
| draugr, elite_draugr, royal_draugr, aptrgangr | hostile / mini-boss | off | Frosted Prison | **Frosted Prison waves** |
| the_leviathan, the_leviathan_immune | boss | off (Sunken City off) | `sunken_city_biomes.json` empty | **gate, Act VI: The Abyssal Rift** (D-345) |
| deepling, _angler, _brute, _priest, _warlock, coral_golem, coralssus, lionfish, symbiocto, drowned_host | hostile | off (deep ocean only) | spawn jsons match no biome | **Abyssal Rift waves** |
| the_baby_leviathan | pet | off | abyssal egg | follows the Leviathan drop |
| netherite_ministrosity | pet | reachable (netherite effigy) | — | keep |
| amethyst_crab | hostile | off (lush caves only) | spawn json | **keep off**: no lush caves, and its shell opens bloom stone mage gear with no act |

### Iron's Spells 'n Spellbooks 3.16.4
| Entity | Kind | State now | Set by | Proposal |
|---|---|---|---|---|
| fire_boss (Tyros), citadel_keeper | boss / hostile | **struct, Nether Citadel** (finding 1) | jar default | **keep; Act IV quest and page; no scythe drop** (D-347) |
| dead_king | boss | off (Catacombs off) | `catacombs.json` empty (D-294) | **gate, Act IV: The Bone Court** (D-343) |
| catacombs_zombie, necromancer, cultist, apothecarist | hostile | off (necromancer spawn removed) | `remove_irons_necromancer.json` | **Bone Court waves** |
| archevoker, cryomancer, pyromancer, magehunter_vindicator | hostile | off (structures off) | D-294 | **Bone Court waves** (the mage court) |
| ice_spider | hostile | off (den off) | D-294 | **Frosted Prison waves** (icy fang feeds ice venom) |
| priest | villager | struct, becomes a cleric | `wilds_structures.js` | keep |
| frozen_humanoid, spectral_steed, summoned_* | spell | — | — | — |

### Quark (Zeta) 4.0-462
The whole `mobs` category is off (`config/quark-common.toml`, D-266).
| Entity | Kind | Proposal |
|---|---|---|
| foxhound | hostile, Nether | **on: Nether wastes, basalt deltas, soul sand valley** (D-354) |
| wraith | hostile, Nether | **on: soul sand valley** (D-354) |
| shiba | passive | **on: Wilds mountains** (D-354) |
| crab | passive | **keep off**: Friends & Foes already gives the beaches a crab |
| stoneling, toretoise, forgotten | various | **keep off**: they spawn only below y 0, where the sky has nothing; stonelings carry diamonds and golden apples and toretoises drop ores, both outside any act |

### Others
| Mod | Entity | Kind | State | Proposal |
|---|---|---|---|---|
| Tinkers' Construct | earth/sky/ender slime | hostile | Act III events, gates; ender slime islands in the End | keep |
| Tinkers' Construct | terracube | hostile | off (clay islands off) | **keep off**: its home is the slime island structure; clay already comes from Wilds swamps |
| Botania | doppleganger (Gaia Guardian) | boss | ritual, Act V, no quest | **Act V quest and page** (D-347) |
| Botania | pixie | summon | elementium armor | keep |
| Draconic Evolution | draconic_guardian, guardian_wither | boss | Act VI chaos islands | keep |
| Artifacts | mimic | hostile | Dungeons only (D-075) | keep |
| Aquaculture | 30 fish, 3 turtles, 2 shroomas, jellyfish | passive | fished; their water spawns need depth below sea level -64, so none spawn | keep: fish come by rod (seasons kitchen) |
| Supplementaries | red_merchant | trader | off (D-272) | keep off |
| Corail Tombstone | grave_guardian, spectral_wolf | summon | off (D-331) | keep off |
| Gateways, Create, AE2, Amendments, Apotheosis, Farmer's Delight, Lootr, Regions Unexplored, Supplementaries (rest), Tinkers (rest), Botania (rest), Cataclysm Spellbooks | projectiles, contraptions, boats, frames | — | — | not creatures |
| Dimensional Dungeons, Create Dragons Plus, Integrated Villages, IDAS, Moog's End Structures, YUNG's | none | — | — | register no living entity [measured] |

## Bosses: homes, loot, griefing, scaling
Rule for every new boss (D-340): a home reachable on sky islands, loot that feeds a system of its act, no block damage on islands, health scaled to the party.

| Boss | Act | Home | Pearl or call (act items) | Gate pays | Boss drop (after trim) |
|---|---|---|---|---|---|
| Umvuthi | II | The Sun Grove: 2 waves of Umvuthana, then Umvuthi | gold blocks, rose gold, sunflowers | 8 emeralds (Market) | Sol Visage (trophy helm, breakable), feathers |
| Sculptor | III | The Sculptor's Call: a crafted call summons him on the island; pass his climbing test or beat him | brass, andesite alloy, calcite, earth slime crystal | test: 8 zinc, 4 pig iron, 2 manasteel | kill: a geomancer piece or the staff (ability gear, like the Sol Visage); the earthrend gauntlet leaves the test reward |
| Dead King | IV | The Bone Court: catacombs zombies and a necromancer, cultists and an apothecarist, the mage court, then the Dead King | wither skeleton skull, bone blocks, soul sand, arcane essence | 6 cobalt | Necronomicon, blood staff, runes, ink, essence (spell gear stays, D-078) |
| Tyros | IV | the Nether Citadel (it generates) | — | — | no Decrepit Scythe; signet, divine soulshard (Construct's Casting swiftcasting), cinder essence |
| Ancient Remnant | V | The Cursed Sands: koboletons, kobolediators and a wadjet, then the Remnant | chiseled sandstone, gold blocks, hepatizon, a mana diamond | 2 ancient debris | remnant skull, ancient metal block, sandstorm bottle, disc |
| Scylla | V | The Storm Spire: clawdians and urchinkins, hippocamtus and cindaria, then Scylla | lightning rods, manyullyn, a draconium ingot | 4 draconium ingots | essence of the storm, lacrima, disc; no storm weapons |
| Gaia Guardian | V | Botania's ritual (beacon, pylons, terrasteel) | — | — | Botania's own drops |
| Maledictus | VI | The Frosted Prison: draugr, ice spiders, the royal guard and an aptrgangr, then Maledictus | blue ice, shulker shells, ender slime crystals, dragon's breath | 1 void core (D-217 keys) | cursium (mage armor and codex stay), disc; no cursium armor or weapons |
| Leviathan | VI | The Abyssal Rift: deeplings, coral golems and a coralssus, then the Leviathan | ender slime crystals, shulker shells, eyes of ender, a water bucket | 1 void core, 4 ender slime crystals | abyssal egg (pet), disc; no tidal claws |

- **Griefing.** Every gate mob carries `gateways.owner`, so the island guard (`act6_island_guard.js`) denies its mob griefing and empties its explosions in the overworld; Cataclysm mobs are covered by id. Four more Cataclysm bosses ignore the griefing check by default (`ignore_mobgriefing = true`: Leviathan, Ancient Remnant, Maledictus, Scylla); the pack sets them to false like D-103. The Sculptor is not a gate mob: the call tags him, and the guard reads that tag too.
- **Scaling.** D-100's party scaling reads a tag; every new gate boss carries `modpack_gate_boss`, and so do the Wroughtnaut and the Frostmaw (D-346).
- **Gear.** D-027 extended (D-340): the new bosses' weapons and non-mage armor lose their recipes (cursium armor, soul render, annihilator, cursed bow, black steel tools, ancient spear, bone reptile armor, gauntlet of maelstrom, wrath of the desert, astrape, ceraunus, azure sea shield, the berserker) and three drops leave the loot (tidal claws, decrepit scythe, the earthrend gauntlet of the Sculptor's test). Finding 3 closes the same way. Mage armor, spell books and staffs stay (D-078).
- **Party size and arena.** Gates use `spawn_range` 6 to 8 and `leash_range` 32; the Leviathan swims, so its gate text asks for a pool and its waves are amphibious deeplings [unverified in game: the Leviathan's behaviour on land].

## Wildlife: spawn rules and performance
Natural spawns only happen in the Wilds: the Commons sky biome has no spawners and home islands keep their plains list. Mob caps are per player and per category (vanilla: 70 monsters, 10 creatures per player), so new entries change the mix, not the count [inferred from vanilla `NaturalSpawner`]. Weights are kept low beside vanilla (zombie 95, sheep 12) so a Wilds biome stays mostly vanilla.

| Creature | Biomes | Weight, group | Extra rule |
|---|---|---|---|
| F&F crab | beach, mangrove swamp | 4, 1–3 | — |
| F&F penguin | snowy beach, stony shore | 3, 2–4 | — |
| F&F moobloom | flower forest | 4, 1–2 | spring and summer only (KubeJS, like D-069) |
| F&F mauler | desert, badlands, savanna | 2 / 3 / 4, 1 | — |
| F&F glare | dark forest | 3, 1 | tag override (no lush caves) |
| Mowzie's naga | beach, stony shore (`#minecraft:is_beach`) | rate 10 | at night |
| Mowzie's foliaath | jungles (`#minecraft:is_jungle`) | rate 20 | in shade |
| Mowzie's umvuthana | savannas (`#minecraft:is_savanna`) | rate 3 | band of raptor and followers |
| Mowzie's elokosa | forests (`#minecraft:is_forest`) | rate 3 | — |
| Quark foxhound, wraith | Nether biomes (Quark default) | Quark default | Act IV only by dimension |
| Quark shiba | `#minecraft:is_mountain` | 10, 1–2 | — |

- **AI cost.** The heavy movers are flying or group mobs (naga, umvuthana bands); both get the lowest rates and need darkness or a band check. Mowzie's entities animate with GeckoLib on the client only. A server tick budget cannot be measured headless (no player loads chunks); `/archipelago census` counts entities per chunk on the next playtest, and spark profiles a real session [unverified].
- **Every new monster melts** (D-066): koboleton into molten gold, naga into venom, foliaath into earth slime, umvuthana into molten gold, elokosa into liquid soul, foxhound into molten quartz, wraith into liquid soul. Passive animals join `tconstruct:meltable/farm_animals` like the moobloom. Gate-only creatures do not melt: their gate pays (D-066 extended).

## Plan (task ids)
Phase A, research: **M1** this note. Gate: every entity has a proposal.
Phase B, bosses: **M2** griefing config, gear trims and loot overrides; **M3** gateways, pearls, the Sculptor's call and party scaling; **M4** a Bestiary row of boss pages (the trials, Tyros, Gaia) in en and pt_br, album sticker; the act chapters stay as they are, since each page opens with the act quest that brings its materials; **M5** selftest and console tests. Gate: smoke `-Dump -Tests`, audit 0 skips.
Phase C, wildlife: **M6** Friends & Foes spawns and the moobloom season; **M7** Mowzie's wild spawns; **M8** Quark Nether mobs and the shiba; **M9** melting and bestiary pages; **M10** tests. Gate: smoke and audit.
Phase D, docs: **M11** decisions, hub-bestiary, act docs, CHANGELOG, status.

## Dead ends
- **Cataclysm and Mowzie's structures in the Wilds.** Their arenas are ocean, desert-pyramid or cave builds; on floating islands they would hang off rims or fail their terrain checks, and their chests hold Act IV to VI gear (D-267, D-294). Gateways give the same fights with a boss bar, waves and a payout we control.
- **A gateway for the Sculptor.** He fights only as a test you take by talking to him (`customer`, `testing`, `pillar` in `EntitySculptor`); a gate wave needs a kill, so a wave could hang until it times out.
- **Dimensional Dungeons boss rooms.** Its rooms are fixed templates; adding a boss means new structure NBT for little gain over a gate.
- **Natural boss spawns.** None of these bosses has a spawn rule outside its structure, and a wild Maledictus near an island would break D-257's neighbour promise.
