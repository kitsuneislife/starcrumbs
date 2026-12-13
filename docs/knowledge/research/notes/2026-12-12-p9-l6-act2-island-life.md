> **Summary.** Raw research map for P9 lote L6 (Act 2 island life and the Co-op hub), 2026-12-12. Lists every source read, what was taken or left, the dead ends and the decisions (D-055 to D-062). The built result is in [act2-smeltery.md](../../act2-smeltery.md#expansion-p9-l6) and [hub-coop.md](../../hub-coop.md).

# P9-L6 research notes: Act 2 island life and the Co-op hub

All versions are for Minecraft 1.20.1 Forge 47.4.x, the pack's loader. Dates are when the file was published on Modrinth.

## Candidates checked

| Candidate | Source | Version checked | Verdict |
|---|---|---|---|
| Waystones (BlayTheNinth) | [Modrinth](https://modrinth.com/mod/waystones), [config docs](https://mods.twelveiterations.com/mc/waystones/configuration) | 14.1.21 (2026-09-08), needs Balm ≥ 7.3.28 (pack has 7.3.44) | **Added.** Travel between islands that sit 8192 blocks apart. |
| Sophisticated Backpacks + Core (P3pp3rF1y) | [Modrinth](https://modrinth.com/mod/sophisticated-backpacks), changelog on the version page | 3.26.27 (2026-12-11), Core 1.5.47 | **Added.** Tiers follow the act metals by themselves. |
| Tinkers' Levelling Addon (Pyre540, MIT) | [Modrinth](https://modrinth.com/mod/tinkers-levelling-addon), [GitHub](https://github.com/Pyre540/tinkers-levelling-addon) | 1.5.0 (2026-10-17), needs TConstruct ≥ 3.12.1.231 (pack has exactly that) | **Added.** Tools that grow with use, under pack control. |
| Create: Connected | [Modrinth](https://modrinth.com/mod/create-connected) | 1.2.4 (2026-11-28), needs Create ≥ 6.0.8 | **Added.** Andesite-era kinetic parts plus copycats. |
| Jade Addons | [Modrinth](https://modrinth.com/mod/jade-addons-forge) | 5.5.1, needs Jade ≥ 11.13.1 (pack has 11.13.3) | **Added.** Tooltips for Create, backpacks and more. |
| Copycats+ | [Modrinth](https://modrinth.com/mod/copycats) | 3.0.10, needs Create ≥ 6.0.7 | Left: Create Connected already ships copycat blocks. |
| Create Deco | [Modrinth](https://modrinth.com/mod/create-deco) | 2.0.3 (2025-04), built for Create 6.0.2 | Left: decoration only, and the mod budget is tight. |
| Functional Storage | [Modrinth](https://modrinth.com/mod/functional-storage) | 1.2.14, beta | Left: beta, needs Titanium, overlaps Create vaults. |
| Sophisticated Storage | [Modrinth](https://modrinth.com/mod/sophisticated-storage) | 1.20.1 line | Left: overlaps Create vaults and chests; budget. |
| Tinkers' Things | [GitHub](https://github.com/SlimeKnights/TinkersThings) | 1.3.4 | Left: needs Json Things, which is CurseForge-only. |
| Tinkers' Tool Leveling 2 (RedFox86) | [GitHub](https://github.com/RedFox86/Tinkers-Tool-Leveling) | 1.3.0 | Left: random modifiers on level-up; less control than TLA's fixed slot order. |

## What was read in the jars and the sources

- **Skyblock Builder 5.1.34** ([ChaoticTrials/SkyblockBuilder, branch 1.20.x](https://github.com/ChaoticTrials/SkyblockBuilder/tree/1.20.x); the old MelanX wiki links return 404). `VisitCommand` checks the cooldown, then fires `SkyblockVisitEvent` (`SkyblockHooks.onVisit`), then refuses own-team visits and teams with `allowsVisits() == false` unless the player has op level 2. `Team.allowVisits` defaults to false; `/skyblock team allowVisit <bool>` toggles it. The island distance is 8192 blocks (`world.json5`). There is no island protection, only spawn protection. Taken: the visit event for the Co-op stages, with the same checks repeated in the handler.
- **Waystones config** (generated `config/waystones-common.toml`, a COMMON config): `worldGen.frequency` (0 disables wild waystones), `spawnInVillages`, `restrictions.dimensionalWarp` (ALLOW, GLOBAL_ONLY, DENY). Recipes in the jar: the warp stone needs amethyst shards and an emerald, warp dust needs amethyst. Amethyst is act 4 here (the living geode), so both are replaced.
- **Sophisticated Backpacks config** (`sophisticatedbackpacks-server.toml`): `entityBackpackAdditions.chance = 0.01` makes mobs spawn wearing backpacks with loot from vanilla chest tables, which an island mob farm would mine for high tiers. Set to 0. Chest loot modifiers (Nether fortress, bastion, End city) are left on: they reward exploration in their own act.
- **Tinkers' Levelling Addon** (`Config.java`, `ToolLevellingUtil.java` on GitHub, and the generated SERVER config). Slot types: none, upgrade, ability, soul, defense. Defaults: max level 5, base 500 XP, ×2 per level, tool order upgrade, upgrade, upgrade, ability, upgrade; PvP XP on. The Improvable recipe is a `tconstruct:modifier` recipe with four experience bottles and a Nether star, costing one ability slot; its salvage recipe only refunds the slot.
- **Create Connected recipes** (dump): kinetics and the item silo are reachable in act 2. The control chip's sequenced assembly lists nether quartz as a salvage output, which the audit flagged as quartz in act 3 (expected 4).
- **Serene Seasons** (`config/sereneseasons/seasons.toml`, owned by L5): winter biome temperature −0.8, `generate_snow_ice = true`, summer thunder every 6000 to 24000 ticks, none in winter. `/season set <sub_season>` takes lower-case names. API: `SeasonHelper.getSeasonState(level).getSubSeason()`. Vanilla water freezes only where block light is below 10 (`Biome.shouldFreeze`) [inferred from vanilla code; the winter freeze itself was not tested on the island].

## Dead ends
- The Skyblock Builder wiki pages (MelanX GitHub wiki) are gone; the source on GitHub is the only reference.
- No `unzip` or `strings` on this machine: jars were opened with Windows `tar.exe -xf` into their own scratch folders and read with `grep -a`.
- Testing the winter freeze in a console test: random-tick freezing in a force-loaded chunk with no player nearby is unreliable [inferred], so the freeze stays a quest tip, not a test.
- A Tinkers item task that checks for the Improvable modifier on any tool: FTB Quests NBT matching on the modifier list is not reliable for partial lists, so the quest is a checkmark.

## Decisions
D-055 to D-062 in [decisions.md](../../decisions.md). In short: waystones are island-to-island travel at act 2, never across dimensions; tools grow through TLA at act 2 with a pack recipe; backpack tiers follow metals and mobs never wear backpacks; Create Connected is the andesite-era add-on; the Co-op hub runs on visit, storm-night and together stages; the Summer Rush is one claim per island per summer; frost content is quest wording plus a stage; the dropped candidates stay out.
