> **Summary.** Raw research map (2026-12-12) for P9 lote L8: Act 4 structures, dungeon loot, Artifacts, Iron's Spells add-ons, Apotheosis on Tinkers and Lootr. Every source with what was taken or left, the dead ends, and the decisions they led to. Synthesis lives in [../../hub-dungeons.md](../../hub-dungeons.md) and [../../act4-nether.md](../../act4-nether.md) ("Expansion (P9, L8)").

# P9 L8: Act 4, dungeons and magic (2026-12-12)

Tags: [measured] = read in a jar, a config, the Modrinth API or a fetched page in this session; [inferred] = my judgement; [unverified] = a search summary I did not open.

## 1. How keys and dungeon loot worked before this lote

- Keys [measured, repo]: act 3 quests `dungeon_portal`, `dungeon_run`, `dungeon_trophy` and the Market (24 emeralds) give basic keys; act 4 `advanced_key` (8 nether wart) gives the advanced key; act 5 `deep_key` (8 hepatizon) and the Market give the burning theme key. The blank key recipe is removed (`mod_entry_gates.js`).
- Dimensional Dungeons 207 source, branch 1.20, `DungeonPlacement.java` [measured, https://github.com/AllenSeitz/DimDungeons/tree/1.20]: room data markers pick the loot table. `ChestLoot1`, `SetTrappedLoot`, `BarrelLoot1` use `chestloot_{basic|advanced}_easy`; `ChestLoot2` uses `_hard`; `ChestLootKit` uses `kit_random`; `ChestLootLucky` rolls `chestloot_lucky` (basic) or `chestloot_crazy` (advanced) 30% of the time, else erases the chest and, **when Artifacts is installed, spawns `artifacts:mimic` 10% of the time**. Theme dungeons are BASIC type, so they use the basic tables.
- Stock advanced loot [measured, jar `dimensional-dungeons` `data/dimdungeons/loot_tables`]: `chestloot_advanced_easy` = chestloot_3 (w4) + chestloot_4 (w1); `_hard` = chestloot_4. chestloot_3 holds dragon breath, ender pearls and portal keys; chestloot_4 holds ancient debris, totems of undying, **shulker boxes**, tridents, enchanted golden apples, key chargers, blank teleporter keys and portal keys. `chestloot_crazy` rolls vanilla ancient city, end city and bastion tables. All of that breaks D-017 (a tier holds only loot of its act) and the act 5/6 gates.
- Rooms with embedded act 5/6 items [measured, NBT scan of the room templates]: beacon_1/2/3 (beacons), large_garage (beacon, diamond), redore_1-4 (end crystal, nether star), endportal_1 (end portal frames, eyes of ender), endportal_2 and spawner_6 (shulker spawners). `beacon_2` was even in the basic (act 3) end rooms.

## 2. Structure mods for the real Nether

| Candidate | Source | Taken / left |
|---|---|---|
| YUNG's Better Nether Fortresses 1.20-Forge-2.0.6 (2024-03-18, LGPL-3.0) + YUNG's API 1.20-Forge-4.0.6 | Modrinth API `yungs-better-nether-fortresses`, `yungs-api` [measured]; jar read [measured] | **Taken.** Structure `betterfortresses:fortress`; a `blaze` template pool whose `blaze_0` piece holds a `minecraft:spawner` with blaze and is forced once per fortress; `spawn_overrides` keep fortress spawns (blaze w10, wither skeleton w8, zombified piglin, skeleton, magma cube) inside the pieces; nether wart through a processor; own chest tables `betterfortresses:chests/{beacon,extra,hall,keep,obsidian,puzzle,quarters,storage,worship}`; the `beacon` table holds only arrows, a bow and fire charges (no beacon). Config `disableVanillaFortresses` defaults to true, and a mixin makes `locate structure minecraft:fortress` fail, so the act 4 quest and test move to `betterfortresses:fortress`. It overrides `find_fortress` to accept either structure. |
| Search "YUNG's Better Nether Fortresses blaze spawner" | WebSearch [unverified] | Confirmed the redesign (bridges, keep, lava halls) and a 1.21.4 fix to fortress mob spawns; the 1.20.1 jar already carries `spawn_overrides`, so the bug is not in this version [inferred from the jar]. The "blaze spawner on the roof" result was TONI's mod, a different one. |

## 3. Artifacts

- Artifacts 9.5.20 (2026-11-23, MIT, both sides), needs Architectury (present), Curios (present) and Cloth Config 11 (new library) [measured, Modrinth API].
- Jar [measured]: loot modifiers inject into 30+ vanilla chest tables (most do not exist in a void world; bastion and end city do), entity equipment on zombies, skeletons, piglins and others, cow drops (everlasting beef), archaeology, and an overworld `underground_campsite` biome feature. Config is AutoConfig/Jankson (`config/artifacts/common.json5`): `artifactRarity`, `everlastingBeefChance`, `entityEquipmentChance`, `archaeologyChance`, `campsite.count`/`mimicChance`.
- Balance lives in game rules `artifacts.<item>.<rule>` [measured, https://github.com/ochotonida/artifacts/wiki/Game-Rules and `ModGameRules.class` in 9.5.20]: power glove +4 damage, feral claws +40% attack speed, crystal heart +10 health, vampiric glove heals up to 6 per hit, everlasting beef/eternal steak/rooted boots are infinite food.
- WebSearch "Artifacts mod overpowered balance gamerule" returned nothing about this mod [dead end].
- **Taken**: as dungeon loot only (advanced tables, lucky advanced chests, mimics). Strongest four capped by game rules, infinite food off, the item pool overridden without everlasting beef and rooted boots, mob equipment, cow drops, archaeology and campsites set to 0.

## 4. Iron's Spells add-ons

| Candidate | Source | Taken / left |
|---|---|---|
| Cataclysm: Spellbooks 1.2.9 (2026-02-27, LGPL-2.1 on Modrinth, MIT in mods.toml) + AzureLib 3.2.13 | Modrinth API and jar [measured] | **Taken.** Loot modifiers: Ignis drops burning knowledge fragments (80%), the Harbinger mechanical scrap, other bosses spell books. Recipes: Ignis spell book and Ignis wizard armor by smithing with `cataclysm:ignitium_upgrade_smithing_template` (recipe-only, removed by D-027), monstrous wizard hat from the monstrous horn, abyssal/technomancy schools for late bosses. Three blades (murasama, monstrous flamberge, spirit sunderer) and two elytra chestplates would replace Tinkers weapons or the act 6 wings: removed. |
| Create: Wizardry 1.20.1-0.4.2 (2026-03-25, ARR on Modrinth, MIT in mods.toml) | Modrinth API and jar [measured] | **Taken.** Needs Create [6.0.8, 6.1.0) and Iron's ≥ 3.15.2 (pack: 6.0.8 and 3.16.4). About 200 Create recipes (mixing, filling, sequenced assembly, deploying) automate inks, runes, upgrade orbs, rings, spell books and Iron's armor; mana fluid; Blaze Caster auto-casting. Its superheated arcane essence recipe needs lapis and amethyst (both act 4, D-023/D-044) and its mana filling is item-neutral (4 essence in, 4 out) [measured], so no gate is skipped. |
| Alshanex's Familiars, Winds' Spellbooks, Apprentice's Codex, Farmer's Spell, Golem Magicka | Modrinth search [measured] | Left: creatures belong to L7, food to L5; the others add content without a Tinkers or dungeon hook [inferred]. |
| Apotheosis x Iron's Spellbooks Compat | WebSearch [unverified] | Left: CurseForge only, and affixes on spell books are not this lote's goal. |
| ISS KubeJS | Modrinth search [measured] | Left: no custom spells planned. |

## 5. Apotheosis on Tinkers

- `config/apotheosis/adventure.cfg` already maps Tinkers tools to loot categories (equipment type overrides) [measured, repo].
- Apotheosis 7.4.8 jar [measured]: `LootController.createLootItem(stack, rarity, random)`, `LootCategory.forItem`, `AffixHelper.getAffixes`, `RarityRegistry.byLegacyId`. Loot pool entry types `apotheosis:random_affix_item` (min_rarity, max_rarity, entries) and `apotheosis:random_gem`. Affix loot entries are dimension-filtered (`data/apotheosis/affix_loot_entries/<dim>`); none exist for `dimdungeons:dungeon_dimension`, so a config loot rule on the dungeon tables would find nothing there. Naming the nether entries explicitly in the pool entry sidesteps the filter.
- Tinkers 3.12.1 jar [measured]: `ToolBuildHandler.buildItemRandomMaterials(IModifiable, RandomSource)` returns a built tool; `ToolStack.from(stack).rebuildStats()` rewrites its stats.
- WebSearch "Apotheosis affixes Tinkers Construct tools 1.20.1" [unverified]: Tinkers With Enchants (in the pack) claims Apotheosis compatibility; Apothic Compat fixes missing loot categories for other mods; none confirms affixes on Tinkers tools. Settled by a console test instead (section 7).

## 6. Lootr

- Lootr 0.7.35.94 config keys [measured, `ConfigManager.class`]: `disable`, `convert_wooden_chests`, `convert_trapped_chests`, `dimension_blacklist`, `decay_*`, `refresh_*`, `randomise_seed`. Defaults convert every chest with a loot table, in every dimension, per player.
- **Left as is**: each key makes a fresh dungeon, so refresh or decay add nothing; per-player chests are the co-op answer the act 3 quest already teaches.

## 7. Dead ends

- `mind.recall` (companions MCP) failed to connect; no cross-project lessons were read.
- The first two smoke runs failed with packwiz "Update cancelled by user!": a config was edited after `packwiz refresh`, so its hash no longer matched the index. Refresh right before each smoke run and edit nothing synced while it runs (lesson for `pitfalls.md`).
- The shared scratchpad is shared between parallel agents: another agent overwrote `smoke1.log`. Use lote-prefixed file names.

## Decisions

- D-075 Advanced dungeons hold act 4 loot only (tables, rooms, crazy chest).
- D-076 Fortresses are YUNG's Better Nether Fortresses.
- D-077 Artifacts are dungeon curios, tuned below Tinkers.
- D-078 Boss trophies feed spell gear (Cataclysm: Spellbooks), minus blades and wings.
- D-079 Create: Wizardry automates magic.
- D-080 Affixed gear in advanced chests is salvage for Tinkers reforging.
- D-081 The Dungeons hub: delves and boss rematches pay the next key.
- D-082 Lootr stays at defaults.

Details and reasons: [../../decisions.md](../../decisions.md).
