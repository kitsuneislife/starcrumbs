> **Summary.** Raw research map for P9 lote L9 (2026-12-12): Act V power, liquid experience, the Debris Board and the Market's Island Contracts. Every source read, what was taken or left, and the dead ends. [measured] = checked in a jar, the recipe dump, source code or an API answer. Synthesis: [act5-blaze.md](../../act5-blaze.md#expansion-p9-l9), [hub-market.md](../../hub-market.md), decisions D-085 to D-092.

# P9 L9: Act V power and the Market (2026-12-12)

## Power: which Create add-on
| Source | Found | Taken / left |
|---|---|---|
| [Modrinth: Create Crafts & Additions](https://modrinth.com/mod/createaddition), [versions API](https://api.modrinth.com/v2/project/createaddition/version) | 1.3.3 for Forge 1.20.1, changelog "Updated to Create 6.0.8", MIT, about 11.8 M downloads [measured] | Taken (D-085) |
| [CC&A source, branch 1.20.1](https://github.com/mrh0/createaddition/tree/1.20.1) and the jar | Alternator (SU to FE), electric motor, rolling mill, tesla coil, accumulator, connectors; `liquid_burning` recipes (`fluidTag`, `amount`, `burnTime`, `superheated`); stock superheated fuels come from absent mods (biodiesel, diesel, gasoline); lava heats 20000 ticks [measured] | Format reused for blazing blood (D-090) |
| CC&A jar, `compat/tconstruct/*` | Create mixing recipes for every Tinkers alloy, manyullyn with one superheat and no blood; blazing blood as a heated fuel (6400 ticks) [measured] | Removed (D-086, D-090) |
| CC&A jar, `crushing/ochrum`, `crushing/tuff` | Adds electrum nuggets to Create's outputs [measured] | Left: tuff and ochrum have no source in the pack, the audit confirms nothing new is reachable |
| CC&A config defaults | Alternator 5000 FE buffer, accumulator 2 M, tesla hurts mobs for 3, 480 FE/t at max RPM [measured from the generated toml] | Used for the power contract size |
| [Modrinth: Create: New Age](https://modrinth.com/mod/create-new-age), [versions API](https://api.modrinth.com/v2/project/create-new-age/version) | Latest 1.2.0; changelogs do not state Create 6.0.8; thorium ore worldgen, reactors and radiation [measured] | Left: no ore in a void world, risky on 6.0.8 |

## Liquid experience
| Source | Found | Taken / left |
|---|---|---|
| [Modrinth: Create: Enchantment Industry](https://modrinth.com/mod/create-enchantment-industry), [versions API](https://api.modrinth.com/v2/project/create-enchantment-industry/version) | 2.5.4b (2026-10-09), Create 6.0.x line, LGPL-3.0; needs Create: Dragons Plus [measured] | Taken |
| [CEI source](https://github.com/DragonsPlusMinecraft/CreateEnchantmentIndustry) and the jar | Mechanical grindstone, experience hatch and lantern, Blaze Enchanter and Forger (smithing a blaze burner with the blaze upgrade template), printer, super enchanting template, Apotheosis integration (gem cutter, infuser, affix augmentor, blaze composer) [measured] | Super template removed, printer gated, Apotheosis machines left as they are (they need Apotheosis materials) (D-088) |
| CEI server config (generated `create_enchantment_industry-server.toml`) | `ignoreEnchantmentCompatibility = true`, both max-level extensions 1, printing cost multiplier 1.0 by default [measured] | Shipped in `defaultconfigs/` as false, 0, 0 and 1.5 |
| [Create: Dragons Plus `CDPLoots`](https://github.com/DragonsPlusMinecraft/CreateDragonsPlus/blob/1.20.1/6.0.0-dev/src/main/java/plus/dragons/createdragonsplus/common/registry/CDPLoots.java) | The blaze upgrade template is injected only into bastion chests; its crafting recipe only copies it [measured] | First template as an Act V quest reward |
| [CurseForge: CEI](https://www.curseforge.com/minecraft/mc-mods/create-enchantment-industry) | The 1.4.x line targets Create 0.5.1 | Dead end; an unofficial 1.20.1 backport was also rejected (unofficial, unmaintained) |

## Contracts: FTB Quests mechanics
| Source | Found | Taken / left |
|---|---|---|
| [FTB Quests source, branch 1.20.1/main](https://github.com/FTBTeam/FTB-Quests/tree/1.20.1/main): `TaskScreenBlockEntity`, `ForgeTaskScreenBlockEntity`, `ItemTask`, `FluidTask`, `ForgeEnergyTask`, `TeamData` | The Forge task screen exposes item, fluid and energy capabilities; `ItemTask.insert` needs a consuming, incomplete task; `canStartTasks` requires dependencies and `getMilliSecondsUntilRepeatable == 0`; fluid task keys `fluid`, `amount` (long); energy task `value`, `max_input` [measured] | Contracts fed by automation; build-quests gained `fluid` and `forge_energy` |
| [FTB Quests files and changelogs (CurseForge)](https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge/files) | 2001.4.18 added the repeat cooldown (`repeat_cooldown`, seconds) [measured from the changelog] | `cooldown` key in build-quests |
| [FTB-Mods-Issues #946](https://github.com/FTBTeam/FTB-Mods-Issues/issues/946) | The request that led to the cooldown; it starts at the team's claim | Recorded in hub-market.md |
| FTB Quests jar `data/ftbquests/recipes` | `screen_1` = eight stone around a book; larger screens and the configurator from it [measured] | Kept stock: cheap on purpose |

Precedents read through search results (pages not opened, so only the idea was taken): Create: Missions (weekly missions paying currency), Voyager's Odyssey "Nexus" (repeatable item and fluid turn-ins for coins), Happy Pineapple Pack 2 and Done Farm Create (Create delivery quests), Realm RPG Quests and Daily Deliveries (delivery boards). Taken: bulk orders with a limit per period. Left: coin mods and daily resets (a coin item is a second economy; daily resets push grinding).

## Debris Board
| Source | Found | Taken / left |
|---|---|---|
| [Gateways to Eternity, branch 1.20](https://github.com/Shadows-of-Fire/GatewaysToEternity/tree/1.20): `Reward.java`, `GatewayEntity` | `gateways:command` rewards replace `<summoner>` and run from the gateway entity at permission level 2 [measured] | `/act5 forge_win <summoner>` with `requires(permission 2)`, like the Last Gate's `/act6 victory` |
| Skyblock Builder API as used in `act5_blaze.js` | `SkyblockSavedData.get(level).getTeamFromPlayer(uuid)`, `isSpawn()`, `getId()` | Wins keyed by island id |
| Vanilla 1.20.1 `text_display` | Billboard, line width, background, JSON text | The board above the hub, no new mod |

## Dead ends
- Applied Flux (AE2 FE storage, noted by L10): not added. CC&A power only drives its own machines and the contracts' task screen; AE2 keeps its own energy, so a bridge adds a mod without a job.
- A Create filling recipe for blood-fed burners (the original idea): Create's blaze burner takes no fluid, so it needs CC&A's straw burner.
- Bamboo for straws: no jungle in a void world; sugar cane (Act III) rolls them instead.
- A scoreboard sidebar for the board: per-island names do not fit a player objective and the sidebar is global; a text display is local to the hub.

## Decisions
D-085 (CC&A, not New Age), D-086 (no basin alloys), D-087 (contracts with cooldown), D-088 (CEI capped and gated), D-089 (Debris Board), D-090 (blood superheats a straw burner), D-091 (Ignis rematch), D-092 (Portuguese terms). Full text in [decisions.md](../../decisions.md).

## Burning-theme dungeon loot (D-093)

| Source | What it showed | Taken or left |
|---|---|---|
| [DimDungeons `DungeonPlacement.java`, branch 1.20](https://github.com/AllenSeitz/DimDungeons/blob/1.20/src/main/java/com/catastrophe573/dimdungeons/structure/DungeonPlacement.java) | `ChestLoot1`/`ChestLoot2` data blocks set `chests/chestloot_` + `basic`/`advanced` + `_easy`/`_hard`; theme keys build BASIC dungeons, so theme 1 rolls the basic tables. The room's theme lives in `DungeonData.getRoomAtPos(chunk).theme`. | Taken: swap by room theme at open time. Left: a table override (would change act 3 too). |
| [Lootr `LootrChestBlockEntity.java`, branch 1.20](https://github.com/LootrMinecraft/Lootr/blob/1.20/src/main/java/noobanidus/mods/lootr/block/entities/LootrChestBlockEntity.java) | `setLootTable` also sets `savedLootTable`; `saveAdditional` writes `LootTable` and `LootTableSeed`; per-player inventories are filled from `savedLootTable` on first open. | Taken: read `LootTable` from the saved tag, call `setLootTable` with the same seed. |
| L8's `kubejs/server_scripts/dungeons_loot.js` (main, 3addb21) | Rolls tables with `LootParams` at y 200 for a selftest. | Taken: same roll pattern for `/act5 dungeon_selftest`. |

Dead end: the jar's class strings alone did not show how theme maps to tables; the upstream source did.
