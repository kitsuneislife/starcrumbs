> **Summary.** Research (2026-12-12) on quests, gating, progression patterns, Skyblock Builder start config and coins for the Forge 1.20.1 pack. Recommendation: **FTB Quests 2001.4.22 + FTB Teams + FTB Library + FTB XMod Compat (KubeJS)** for the quest book, **AStages** for stage gating (Dimension Stages does not exist for 1.20.1), and a small **Skyblock Builder to FTB Teams bridge**, which is the one real integration risk. Coins need no extra mod at first: a quest-book "shop chapter" paid with coin items is proven in real packs.

# Quests, gating and progression: research notes (2026-12-12)

Tags: [measured] = I called the API/CLI or read the repo/page on 2026-12-12. [search] = web-search snippet, page not opened. [inferred] = my reasoning. [unverified] = nothing found.
Context read first: [vision.md](../../../vision.md), [skyblock-exploration](2026-12-12-skyblock-exploration.md). Not repeated here: Skyblock Builder builds, island mechanics, dungeon mods.

## 1. Quest mod for Forge 1.20.1

| Mod | 1.20.1 Forge status | Source / team model | Notes |
|---|---|---|---|
| **FTB Quests** | 2001.4.22; last commit on branch `1.20.1/main` 2026-05-12 [measured: GitHub]. Resolved by `packwiz curseforge add ftb-quests-forge` together with FTB Teams 2001.3.2, FTB Library 2001.2.13 and Architectury 9.2.14 [measured: packwiz run in a scratch pack] | **CurseForge only**: Modrinth slugs `ftb-quests`, `ftb-teams`, `ftb-library` return 404 [measured]. Progress is per **FTB Team**; rewards are claimed per player | Data in `config/ftbquests/quests/` as `.snbt` (chapters, reward tables, `data.snbt`, `chapter_groups.snbt`) [measured: pack repos] |
| **Heracles** (Odyssey Quests on Modrinth, Terrarium) | 1.1.13, 2024-06-07 on Modrinth; project updated 2026-10-18 for newer versions [measured]. Requires Resourceful Lib | Tree quests; team progress through a pluggable `TeamProvider` API (Argonauts is the official one) [measured: repo]. No stage or KubeJS integration found in the 1.20.x tree [measured: file names only] | **Skyblock Builder 1.20.x ships a Heracles compat**: a "spread location" task, plus optional reset of a player's quest progress when they leave a team (config default `false`) [measured: repo source]. Skyblock Builder does not register a Heracles `TeamProvider` [measured: grep of repo] |
| Better Questing | Not found on Modrinth by slug; not evaluated [unverified] | | Dead end: no 1.20.1 evidence collected |

### Team progress and Skyblock Builder
- FTB Quests requires FTB Teams and keys progress to the FTB Team [measured: `gradle.properties` deps, 9Minecraft/CurseForge text]. Skyblock Builder has **no FTB code**: compat list is Cadmus, Curios, Heracles, MineMention, Sky GUIs [measured: wiki 1.20.x and repo tree]. They do not conflict (separate data), but they also do not know each other [inferred]. Out of the box each player is alone in their FTB team while an island team has several players, so shared quest progress would silently not happen [inferred].
- FTB Teams parties are the unit that shares progress. Quest-side hook points exist:
  - Skyblock Builder fires Forge events: `SkyblockCreateTeamEvent`, `SkyblockManageTeamEvent` (join/leave/etc.), `SkyblockInvitationEvent`, `SkyblockOpManageEvent` [measured: repo, 1.20.x].
  - FTB XMod Compat 2.1.3 (branch `1.20.1/main`) exposes `FTBTeamsEvents.playerJoinedParty/playerLeftParty` to KubeJS [measured: source]. Whether a CurseForge file of XMod Compat for 1.20.1 resolves in packwiz is [unverified; not run].
  - **Bridge options** [inferred, to prototype]: (a) listen to the Skyblock Builder Forge events from KubeJS/a tiny own mod and run `/ftbteams party ...` for the same members; (b) go the other way and keep FTB Teams as the only team list, but Skyblock Builder owns island ownership so that does not remove the need for (a). Third-party mods exist for the reverse problem (Better Party X FTB Teams mirrors Better Party into FTB Teams, 1.0.2 2026-11-13; Quests & Teams Fixes 1.1.0 disables FTB Teams parties when another team mod is used) [measured: Modrinth]; neither targets Skyblock Builder.
- Also note Lightman's Currency has its own team system (shared trader management and bank) [measured: Modrinth page]. A pack with Skyblock Builder, FTB Teams and LC has three team lists. Do not add Open Parties and Claims as a fourth unless needed [inferred].
- Skyblock Builder reset-on-leave exists only for Heracles, so a player who leaves an island team keeps (or loses, depending on FTB Teams handling) quest progress as FTB decides [inferred]. A leave/join policy must be written for FTB Quests.

### Editing format and agent friendliness
- SNBT text files per chapter, with 16-hex IDs and `x`/`y` coordinates; chapter-level defaults (`default_quest_shape`, etc.) [measured: CAB, Monifactory, Enigmatica 9 repos]. They diff cleanly in git, but IDs are random, so write quests with a generator script rather than by hand [inferred].
- A third-party guide recommends: lay out the grid first, keep text in lang files, set shapes at chapter level, `hide_until_deps_visible` for pacing, command reward `/ftbquests change_progress` to unlock hidden quests, reload command to test [search: https://github.com/ParticleG/ftb-quests/blob/master/SKILL.md, not an official source].
- `en_us.snbt` lang files exist for localization; the real packs read here keep titles as `{quest.chapter.x.name}` keys [measured].

### Tasks and rewards on 1.20.1 [measured: source tree of branch `1.20.1/main`]
- Tasks: advancement, biome, checkmark, custom, dimension, energy, fluid, item, kill, location, observation, stage, stat, structure, XP.
- Rewards: advancement, all-table, choice, command (with `@p`-style placeholder and an `elevate` flag), custom, item, loot (a reward table), random, stage (add or remove), toast, XP, XP levels.
- Command reward + `loot spawn` is the way Enigmatica 9 delivers rewards: 1121 of its command rewards run `/execute at @p run loot spawn ... <loot table>` [measured; E9 is 1.19.2, not 1.20.1].
- **KubeJS** (via FTB XMod Compat, 1.20.1 branch): events `FTBQuestsEvents.customTask`, `customReward`, `completed`, `started`; team data wrapper with `addProgress`, `complete`, `reset`, `isCompleted`, `isStarted`; KubeJS is used as the stage provider [measured: source]. KubeJS Forge 1.20.1 is 2001.6.5-build.26, 2026-05-01 [measured: Modrinth].
- Stage reward gives the stage to the **claiming player**, and stage task checks the **player** (`StageHelper...has(player, stage)`) [measured: source]. Rewards are claimed per player, so in a team each member must claim their own stage reward [inferred]. Design consequence: gate by per-player stages, but make teammates' quest rewards trivially claimable, or use a server-scope stage (AStages) for the few global milestones.

### Recommendation (1)
**FTB Quests** on 1.20.1. It has stage tasks/rewards, loot and command rewards, KubeJS events, a maintained 1.20.1 branch and proven large packs. Costs: CurseForge-only distribution (packwiz resolves it, so keep the pack CurseForge-aware; a Modrinth-only `.mrpack` export may refuse CF files [unverified]) and the team bridge. Heracles is the fallback only if the bridge proves worse than writing a Heracles `TeamProvider` (Heracles has the API; Skyblock Builder already speaks Heracles) [inferred].

## 2. Gating and staging on 1.20.1

Availability on CurseForge for MC 1.20.1 Forge, via `packwiz curseforge add` [measured]:

| Mod | Result |
|---|---|
| Darkhax **Dimension Stages** | **Not available** ("mod not available for the configured Minecraft version") |
| Darkhax Item Stages | ItemStages-Forge-1.20.1-8.0.3 (Modrinth 8.0.3, 2024-03-26) |
| Darkhax Recipe Stages | RecipeStages-8.0.0.2 (Modrinth 2024-03-11) |
| Darkhax Game Stages | GameStages-Forge-1.20.1-15.0.2 (2024-10-07; depends on Bookshelf) |
| **AStages** (Alessandro-Casale) | astages-2.5.3-1.20.1, 2026-09-09; releases 2.5.0 to 2.5.3 between 2026-08-08 and 2026-09-09; Forge 1.20.1 and NeoForge 1.21.1 [measured] |
| AStages FTB Quests addon | astages_ftbquests-2.1.0-1.20.1 [measured]; adds stage rewards for AStages to the quest tree [measured: CurseForge page text] |
| **History Stages** (Flix100000) | 6.2.0-1.20.1, 2026-11-22, new (7.3k downloads), in-game editor and JSON; locks items, recipes, dimensions, structures, mobs, loot [measured: Modrinth]. Too young to bet on [inferred] |

- **AStages** restrictions: crops, dimensions (block, stay timers, visit caps), effects, enchantments, items, loot, mobs, ores, pets, recipes, regions, screens, structures; stage scopes **player** and **server**; permanent or temporary; managed by commands or KubeJS; built-in JEI/REI/EMI hiding [measured: Modrinth body, wiki index]. **No team scope** [measured: docs]. Exact KubeJS syntax: the wiki pages did not load; use ProbeJS against the installed mod [unverified].
- Old Darkhax set (Game Stages + Item Stages + Recipe Stages) is still on 1.20.1 but frozen since 2024 and needs CraftTweaker-style config for some parts [search]; with no Dimension Stages it covers only items and recipes. **Avoid** [inferred].
- FTB Quests stage provider order: KubeJS if present, else Game Stages, else a weak tag system [measured: XMod Compat page]. AStages plugs in through its own FTB addon.
- Dungeon gating options, cheapest first [inferred]:
  1. **Key as quest reward.** Dimensional Dungeons needs a portal frame and "blank keys" that are activated at an End portal frame [measured: Modrinth body]. Remove the blank-key recipe (KubeJS) and hand out keys as quest rewards. No stage mod needed, and it works per island.
  2. **AStages dimension restriction** on the dungeon dimension, with the stage given by a quest reward (per player).
  3. **KubeJS block** on dimension travel. Exact event name for 1.20.1 [unverified]; AStages makes this unnecessary.
- What modern packs use [measured from repos]: Monifactory uses FTB Quests **gamestage tasks** (26) and gates content in KubeJS; Create: Above and Beyond Community Refresh (1.18.2) has no stage tasks and relies on quest dependencies and its linear `stage_1` to `stage_5` chapters plus recipe edits [measured: counts of task types]. So "locking" in practice is mostly **recipe/KubeJS gating plus quest dependency order**; hard stage mods are used only where a mod cannot be reached otherwise [inferred].

## 3. Progression patterns from real packs

All counts below are from the FTB Quests chapter files in the pack's public repo or from a guide page, counting `tasks: [` as one quest [measured].

| Pack (version) | Chapters | Quests | Structure |
|---|---|---|---|
| Create: Above and Beyond, Community Refresh (1.18.2) | 16 | about 509 | Spine of `stage_1`..`stage_5` (+`stage_4b`), 21 to 51 quests each; side chapters hang off it: forge/smithing 39, metallurgy 22, utilities 21, **market 26**, professions/bulletin 42, **logistics/shipments 121**, challenges 4, welcome 8, overview 20. Two chapter groups ("tools", "tech tree") [measured: Keyxel repo] |
| Monifactory (Omicron-Industries, pushed 2026-12-10) | 14 | about 843 | Mostly linear factory chain (groundwork 67, progression 122, omnium 116, scaling up 99 ...). 26 gamestage tasks; per-difficulty overrides of `genesis.snbt` (normal/hardmode/expert) [measured] |
| Enigmatica 9 (1.19.2) | about 40 files, 4 groups ("Discovery", "Learning - Technology", "Learning - Magic", "Expert") | not totalled | **Hub-and-spoke**: one chapter per mod (Ars Nouveau 65, Create 60, Mekanism 58 ...), each duplicated as an `_expert` variant; a short main line (`chapter_one..three`). 1121 loot-box command rewards [measured] |
| Craft to Exile 2 (1.20.1) | 20 | 626 | Four sections: **Campaign** (Prologue 27, Acts I to V of 30 to 51, Epilogue 43, each act gated by the last), **Development** hubs (5), **Logbook** (exploration, fishing, hobbies), **Multiplayer** (21 quests on claims and groups). Campaign Shop (13 quests: coins for items), Repeatables (10), Rewards (30, resets the campaign) [measured: guide page, 2026-12-12; https://www.minecraft-guides.com/modpacks/craft-to-exile-2/] |
| FTB Skies 2 (1.21.1) | not published | 1,000+ | Three resource paths (Crystalmancy, Cultivation, Prospecting), choose one or all; quest **reward shop** where players pick a reward; end goal: reworked FTB Pyramid; "not an expert pack"; custom starting islands [measured: CurseForge page] |

Patterns [inferred from the above unless tagged]:
- **Hybrid wins**: a short linear **campaign spine** (5 to 7 acts) for direction plus **hub chapters** for optional depth (mod/profession chapters) and a **logbook** for exploration. Pure per-mod hubs (E9) invite "do all of Create first" play; pure linear (Monifactory) forces one route.
- Main chapters are 25 to 50 quests; the one outlier (CAB logistics, 121) is a repeatable-delivery chapter, i.e. content a player does not have to finish [measured counts, interpretation inferred].
- Four pack-level devices recur: a **shop chapter** paid in coins (CAB, C2E2, Skies 2 reward shop), a **repeatables** chapter, **difficulty variants** via config overrides (Monifactory, E9), and a **multiplayer chapter** (C2E2).
- **End goals**: a big visible final build or boss (FTB Pyramid; C2E2 epilogue bosses at fixed levels), not just "finish the book" [measured].
- Boss pacing in C2E2 is spelled out in level thresholds per act (15, 30, 40, 50, 60, then 90) [measured]. For this pack the same job is done by Tinkers tiers and Apotheosis rarity [inferred].
- Praise and complaints: only thin evidence reachable. One Moddex review of Skies 2 praised the added exploration; another reviewer of Stoneblock 3 said it does not always explain mechanics (search snippet). Reddit and HN could not be read [measured: blocked]. So, nothing here is a player-survey result. Lessons below are design judgement.

### Lessons for a fun co-op pack [inferred]
1. **Shared goals at chapter ends, personal goals inside.** Each player needs their own tasks (a Tinkers tool, a smeltery cast) so nobody just watches; the team unlocks the next act only when the island's shared milestone is done. This matches stage rewards being per player and quest progress per team.
2. **Quests carry the "aha", not the grind.** A quest should name a use (smeltery alloy, seared bricks to Create, Apotheosis gem into a Tinkers tool), then reward the item that makes the next step possible. Avoid "collect 2,000 x" tasks; checkmark/observation/structure tasks are cheap in data (CAB uses 95+69 checkmarks, E9 10 observation tasks) [measured counts].
3. **Visible spine and exits.** Show only the next two to three quests per chapter (`hide_until_deps_visible`) and keep a pinned-quest tracker on [search + measured changelog: FTB Quests added a pinned tracker].
4. **Gate the world, not the recipe book**, where possible: keys, portals, structures and dimensions, because locked recipes hide information (JEI) [inferred].
5. **Make the loop end in a build**: e.g. a final "Mastercraft" Tinkers set + a boss, with the epilogue being optional Apotheosis tiering [inferred].
6. **Keep quest count modest at first**: 300 to 500 quests is the range of CAB and C2E2; Skies 2 and Monifactory are above 840 and have full-time teams [measured counts, scale inferred].

### Draft skeleton, to refine in the planning step [inferred]
Prologue (island, first smeltery) -> Act I Forge (Tinkers T1, first dungeon key) -> Act II Seasons and farming -> Act III Create/automation -> Act IV Magic -> Act V Deep dungeons and bosses -> Epilogue (end-game Tinkers + Apotheosis). Side hubs: Tinkers mastery, Dungeons logbook, Seasons almanac, Co-op (islands, visits, shared goals), Shop, Repeatables. About 12 to 14 chapters, 300 to 450 quests.

## 4. Custom start in Skyblock Builder 1.20.1

Source: Skyblock Builder wiki 1.20.x, `wiki.chaotictrials.de/docs/1.20.x/...`; branch `1.20.x` last commit 2026-11-28; Modrinth build 1.20.1-5.1.34, 2026-11-29 [measured].
- **Island template**: build it, export with the creative-tab **Structure Saver** (writes `skyblock_exports/<name>.nbt`) or a vanilla structure block (limit 48x48x48); copy to `config/skyblockbuilder/templates/<name>.nbt`; register in `config/skyblockbuilder/templates.json5` (`spawns` with north/south/east/west `[x,y,z]` relative to the origin, `templates` with `name`, `desc`, `file`, `spawns`, `surroundingBlocks`, `direction`, `offset`, optional icon PNG). Several templates are selectable via the Customize screen or `/skyblock manage islandShape <template>`. **Do not name a file `template.nbt`** (it overwrites the default). `.snbt` is supported (`/skyblock templates_to_snbt`), which is git-friendly [measured].
- **Replacing the default chest/island**: ship your own template and set `spawn` in `templates.json5` (`null` means the default team template). Loot chests in a template: `/data merge block <pos> {LootTable: modid:path}` and do not open the chest [measured]. Whether the default template has a chest is [unverified]; moot once replaced.
- **Starting inventory**: `config/skyblockbuilder/starter_inventory.json5` (`items` with `item`, `nbt`, `count`, `Slot`; `curios_items` with a required `Slot`); `/skyblock inventory export` writes your held inventory to a file. It is given **only on first join of the world, not when joining a team**; `inventory.json5` has a `clear` option that wipes other mods' items (guide books) and does not affect the starter items [measured]. Design consequence: a player who joins a friend's island later gets the starter kit once, at first join, and the island chest/quest rewards should hold anything else [inferred].
- **Spreads** (extra islands around each team's island): `spreads` in `templates.json5`, files in `config/skyblockbuilder/templates/spreads` (`.nbt`/`.snbt`), random `minOffset`/`maxOffset` or fixed `offset`, `origin` `ZERO`|`CENTER`; `/locate spread <team> <spread>` to debug [measured]. Combined with the Heracles spread task this is an easy "find your first floating island" objective, but with FTB Quests use a `location`/`structure` task or a custom KubeJS task instead [inferred].
- **World and spawn**: `world.json5` (island distance, offset, surface layers per dimension, empty string means void, biomes, falling-block tag), `spawn.json5` (spawn protection radius default 0, spawn dimension, height search, valid-spawn radius), `customization.json5` (tab list names, auto-delete empty teams, unsafe profile names) [measured].
- **Per-team island placement**: the mod places each new team's island by its island-distance grid [inferred from config names]; per-team dimensions (Infiniverse 1.0.0.5, 2023) were documented only for 1.21.x; 1.20.x support [unverified].
- **Create a template tip**: `/skyblock generate <template> [pos] [border] [spreads]` generates a template for debugging [measured].
- What other packs do: FTB Skies 2 offers more than six custom starting islands (minimal dirt block to Amethyst Isles and Steamworks) via FTB Team Bases [measured: CurseForge]; Freedom of Progression: Airborne offers three templates (easy/normal/aesthetic) via Skyblock Builder `islandShape` [measured: CurseForge, a 1.16.5 pack].

## 5. Coins as quest rewards on 1.20.1

- **Lightman's Currency** Forge 1.20.1: 1.20.1-2.3.0.6, 2026-10-03; 3.5M downloads; Modrinth project updated 2026-12-11 [measured]. Features: coin items (copper to netherite and more), wallets (Curios slot), ATM, trading machines, personal and team bank accounts, monster coin drops and chest coin loot (configurable), prepaid cards, coin-mint recipes [measured: Modrinth body].
- **Integrating with FTB Quests, three ways**:
  1. **Item reward / item task with coin items.** Coins are plain items, so FTB Quests' item reward and item task work with no integration code [inferred]. Proven pattern: CAB Community Refresh gives `thermal:silver_coin` x16 and similar in about 377 item-reward mentions and has a **Market chapter** where each "purchase" is an item task that consumes coins and an item reward that delivers the goods (e.g. 10 silver coins for a bed, 2 gold coins for a saw; the gold coin equals one stack of silver) [measured: Keyxel repo `market.snbt`, `thermal:*_coin` counts: 348 silver, 29 gold]. C2E2 has a 13-quest Campaign Shop doing the same with coins [measured: guide page].
  2. **Command reward** `/lcbank give <players|team> <value>` credits the **bank account** of players or teams [measured: LC wiki Commands page]. The exact `value` syntax was not shown there [unverified]. Use `/lcadmin makePrepaidCard <players> <value>` for a physical reward.
  3. **Loot table / reward table** that includes coin items; the same reward table can be reused across quests [inferred].
- **LC Claim Economy** (`lcce`, a third-party add-on) says quest rewards can pay straight into a team bank account; the version I saw is pinned to a 1.21 build of LC (2.3.0.5) [search]. 1.20.1 support [unverified].
- Other coin-in-quest mods: Create: Numismatics Quest adds native task/reward types for Numismatics coins [search]; QuestShop (coin reward + shop categories unlocked by quests) is **NeoForge 1.21.1 only** [measured: CurseForge page]. Neither applies to 1.20.1 Forge here.
- **Opinion (designer evidence)**: I found no pack-designer opinion, review or Reddit thread on LC with quests (Reddit blocked; searches returned only listings) [measured]. The only evidence is the two shop-chapter packs above. Reading it [inferred]:
  - For *rare, permanent unlocks* the coin shop in the quest book is enough and needs no extra mod: coins from quests and dungeon loot, spent in a Market chapter on rare materials or dungeon keys. This matches the vision note (no sell-everything shop).
  - LC adds value only if players should **trade with each other**, keep a shared team bank, or sell items to NPC traders. That is a weight and balance cost (trader blocks, ATM, a third team system, free-market item selling that undermines the "no sieves" resource model).
  - Decision order: build the Market chapter with coin items first; pick LC (or a lightweight coin item mod) only if testers ask for trading or a wallet HUD. Lightman's wallet/ATM can also display coins in the HUD alongside Stardew-style clocks [inferred].
- Decide after the first playable loop, as already stated in the vision notes.

## 6. Recommendations (summary)
1. FTB Quests 2001.4.22 + FTB Teams + FTB Library + Architectury + FTB XMod Compat (KubeJS), all via CurseForge in packwiz.
2. AStages + AStages FTB Quests for stage gating and dimension restriction; skip Darkhax Game Stages family; prefer key items for dungeon portals.
3. Prototype task: bridge Skyblock Builder team events to FTB Teams parties (KubeJS or tiny mod), plus a written leave/join rule for quest progress.
4. Quest book: hybrid spine of 5 to 7 acts plus hubs, 300 to 450 quests, generated from a script.
5. Start config: custom island template(s) in `templates/*.snbt`, starter inventory in `starter_inventory.json5`, first-kit and Act I rewards in the quest book.
6. Coins: begin as quest-book shop chapter with coin items; add Lightman's Currency only if trading/bank is wanted.

## Open questions
1. Does the bridge (Skyblock Builder events -> FTB Teams `party` commands) work end to end on a server? [unverified]
2. FTB XMod Compat 1.20.1 availability via packwiz/CurseForge [unverified]; Modrinth `.mrpack` export with CF-only mods [unverified].
3. AStages KubeJS syntax (`ProbeJS`), and its behaviour with per-island teams [unverified].
4. Whether Skyblock Builder 1.20.x supports per-team dimensions [unverified].
5. LC exact `/lcbank give` value syntax and 1.20.1 add-ons [unverified].

## Dead ends
- Reddit (bot wall) and HN: no player opinions retrievable; WebSearch refused `reddit.com` as a domain. Review evidence for packs is thin (Moddex).
- `docs.feed-the-beast.com/mods/ftb-mods/ftb-quests/` returned 404; the FTB Quests GitHub README/pages carry no format docs, so the format was read from pack repos and source.
- Modrinth slugs `ftb-quests`, `ftb-teams`, `ftb-library`, `ftb-xmod-compat`, `argonauts`, `better-questing`, `dimensionstages`, `gamestages`, `itemstages`, `lcce` do not resolve [measured].
- Darkhax Dimension Stages: no 1.20.1 build [measured]. The GitHub repo URL I tried returned 404.
- AStages wiki pages and the CurseForge pages of FTB XMod Compat loaded only partially.
- Create: Above and Beyond original repo not found; used the 1.18.2 community refresh. Stoneblock 3, Prominence II, Tinkering Skies, Skies 2 quest data not found in public repos (404 for the repos I tried), so no counts.
- ValhallaMC "walking through Stoneblock 3" page is a server list, not a walkthrough.

## Sources
- Modrinth API (queried 2026-12-12), base `https://api.modrinth.com/v2/project/<slug>/version?loaders=["forge"]&game_versions=["1.20.1"]`: `odyssey-quests`, `game-stages`, `item-stages`, `astages`, `history-stages`, `kubejs`, `lightmans-currency`, `skyblock-builder`, `sky-guis`, `infiniverse`, `quests-teams-fixes`, `better-party-x-ftb-teams`, `open-parties-and-claims`, `dimensional-dungeons`, `lc-tech`
- packwiz run in a scratch pack (CurseForge adds): `ftb-quests-forge`, `ftb-teams-forge`, `ftb-library-forge`, `item-stages`, `game-stages`, `recipe-stages`, `astages`, `astages-ftb-quests`, failed `dimension-stages` (2026-12-12)
- FTB Quests 1.20.1: https://github.com/FTBTeam/FTB-Quests/tree/1.20.1/main (CHANGELOG 2001.4.22, `gradle.properties`, task/reward sources); CurseForge https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge
- FTB XMod Compat 1.20.1: https://github.com/FTBTeam/FTB-XMod-Compat/tree/1.20.1/main ; https://www.curseforge.com/minecraft/mc-mods/ftb-xmod-compat
- Heracles: https://github.com/terrarium-earth/Heracles/tree/1.20.x , https://modrinth.com/mod/odyssey-quests
- Skyblock Builder: https://github.com/ChaoticTrials/SkyblockBuilder/tree/1.20.x (compat/heracles, events); wiki https://wiki.chaotictrials.de/docs/1.20.x/wiki/skyblock-builder/ (packdev, packdev/config/inventory, spawn, world, customization, helpful, compat)
- AStages: https://modrinth.com/mod/astages ; https://github.com/Alessandro-Casale/AStages/wiki ; https://www.curseforge.com/minecraft/mc-mods/astages-ftb-quests
- History Stages: https://modrinth.com/mod/history-stages ; Game Stages: https://modrinth.com/mod/game-stages ; Dimension/Item Stages search: https://www.curseforge.com/minecraft/mc-mods/dimension-stages
- Quests & Teams Fixes: https://modrinth.com/mod/quests-teams-fixes ; Better Party X FTB Teams: https://modrinth.com/mod/better-party-x-ftb-teams
- Packs: https://github.com/Keyxel/Create-Above-and-Beyond-Community-Refresh (`config/ftbquests`), https://github.com/Omicron-Industries/Monifactory, https://github.com/EnigmaticaModpacks/Enigmatica9 , https://www.minecraft-guides.com/modpacks/craft-to-exile-2/ , https://www.curseforge.com/minecraft/modpacks/ftb-skies-2 , https://www.curseforge.com/minecraft/modpacks/fop-airborne
- Coins: https://modrinth.com/mod/lightmans-currency ; https://github.com/Lightman314/LightmansCurrency/wiki/Commands ; https://www.curseforge.com/minecraft/mc-mods/quest-shop ; Claim Economy (search snippet) https://modrinth.com/mod/lcce
- Third-party FTB Quests layout guide (search): https://github.com/ParticleG/ftb-quests/blob/master/SKILL.md
- Earlier notes: [2026-12-12-skyblock-exploration.md](2026-12-12-skyblock-exploration.md)
