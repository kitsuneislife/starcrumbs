> **Summary.** Raw research notes (2026-12-12) on seasons/weather/HUD, coin economies, magic+tech mods and performance for a light Tinkers-centric skyblock. Availability comes from the Modrinth API on that date; opinions and mechanics come from mod pages. Key surprise: official Tinkers' Construct has no 1.21.1 or 26.x build, only 1.20.1; 1.21.1 depends on the unofficial Neo Tinkers' (alpha).
> Recommendation: Serene Seasons plus the SeasonHud or Stardew HUD addon, Lightman's Currency as a small optional economy, Create plus a light magic mod, and a strict performance baseline. See the end of each section.

# Seasons, economy, progression and performance (2026-12-12)

Tags: [measured] = I called the Modrinth API or fetched the page on 2026-12-12; [inferred] = reasoned from measured facts; [unverified] = a search snippet or memory I could not confirm.
Columns below: N1.21 = NeoForge 1.21.1, F1.20 = Forge 1.20.1, N26 = NeoForge 26.1.2 (latest file on Modrinth for that loader and version).

## 0. Blocking finding: Tinkers' Construct per base version

| Base | Status |
|---|---|
| Forge 1.20.1 | Official TC 3.12.1.231 (2026-09-22) and Mantle 1.11.128 [measured, Modrinth API]. GitHub default branch is `1.20.1`, last push 2026-12-09 [measured, GitHub API]. Modrinth tags it forge+neoforge, but only game version 1.20.1. |
| NeoForge 1.21.1 | No official TC. The SlimeKnights FAQ says Mantle and Metalborn come first, then TC for 1.21.1, no date [measured, [S1]]. Official Mantle 1.12.35 for 1.21.1 exists (2026-11-05) [measured]. Community port "Neo Tinkers'" (maintainer vancevoj): 1.21.1 and 26.3 builds, latest NeoTinkers-1.21.1-3.12.1-v40-exp.3, experimental, 2026-12-10; needs "Neo Mantle"; CurseForge only, not on Modrinth; 15k downloads, 19 modpacks, 32 GitHub stars, 0 open issues [measured, [S2], [S3]]. |
| NeoForge 26.1.2 | No official TC. "Tinker's Continuum" (justduck, MIT): 3.12.7 for 26.1 to 26.1.2, 2026-10-06, 1.3k downloads [measured, Modrinth API]. |

Implication [inferred]: "Tinkers is the star" decides the loader. Forge 1.20.1 is the only base with official TC, but its mod ecosystem is frozen (see section 3). NeoForge 1.21.1 works only with an alpha community fork whose `v40` tag is a normal release but the newest build is experimental. This needs a decision before any other mod choice. Raise it with kitsuneislife.

## 1. Seasons, weather, calendar HUD

### Availability [measured, Modrinth API]

| Mod | N1.21 | F1.20 | N26 | Notes |
|---|---|---|---|---|
| Serene Seasons | 10.1.0.9 (2026-09-05) | 9.1.0.3 (2026-06-14) | 26.1.2.0.8 (2026-11-29) | Needs GlitchCore on 1.20.4+ [S4]. Client and server required. |
| Ecliptic Seasons | 0.15.6.0.1 (2026-11-26) | 0.15.6 (2026-11-24) | 0.15.6.1 (2026-12-06) | 24 solar terms. Standalone; has a Serene Seasons API stub bridge [S5]. |
| SeasonHud | 2.0.12 (2026-11-13) | 2.0.12 | 2.0.12 | Client HUD for Serene, Ecliptic, Fabric Seasons, Homeostatic, TFC, ProtoManly's Weather; shows under Xaero/FTB Chunks/JourneyMap minimap if present [S6]. |
| Stardew HUD | 1.2.5 (2026-08-17) | 1.2.5 | none | Stardew-style HUD: clock, day, weekday, weather, season, money counter (KubeJS coins, SDM Shop). Reads Serene (32-day seasons) automatically, Ecliptic (30-day), Fabric Seasons. Config screen, position, scale [S7]. |
| Weather, Storms & Tornadoes | 1.21.0-2.8.7 (2026-05-24) | 1.20.1-2.8.3 (2024-04-07) | none | Tornadoes, localized rain, snow/sandstorms, particle clouds; client and server [S8]. |
| Fabric Seasons | none | none | none | Fabric only. Exists in Create Sky (Fabric void pack) [S9]. |
| Better Weather | none | none | none | 3.9k downloads, client only, no files for these loaders [measured]. Dead end. |
| Simply Seasons | none | none | none | See below. Dead end. |
| Nice Huds | 1.0+mod (2024-11-20) | none | none | Clock/compass bossbar HUD plus event/season system. Tiny (3.9k downloads), last update 2025-04-14. |
| Architects Time | 0.1.1 (2026-09-05) | none | none | Calendar, seasons, clock HUD, seasonal crops for NeoForge; 116 downloads, too new/small. |
| Starfield Pastoral Almanac | 1.0.1 | 1.0.0f | none | Addon for the Starfield Pastoral pack only; 203 downloads. Skip. |
| Homeostatic Seasons | NeoForge 1.21.1 file exists on CurseForge [S10] | not checked | not checked | Not on Modrinth; [unverified]. |

### Serene Seasons mechanics [measured via wiki, [S11]; page text only]
- Grass/foliage colour changes through the year; in winter, snow can fall in biomes that normally get none.
- Crop fertility: each crop has fertile seasons shown in its tooltip. Out of season, growth is very slow and needs more bonemeal. Glass within 16 blocks above the crop, or growing below Y 48 without sky exposure, avoids the penalty. Config can stop out-of-season growth entirely or destroy crops. Biomes that always snow grow only winter crops; tropical-season biomes count only summer as in season.
- Seasons also drive weather. The mod ships a Calendar item and `/season` commands (wiki page titles only; contents not loaded) [unverified for details].
- No built-in HUD that I could find on the mod pages; the in-world display is the calendar/sundial items [unverified]. The nice HUD comes from addons (SeasonHud, Stardew HUD).
- API: Serene Seasons exposes a season helper API that other mods target; Ecliptic ships a stub bridge for it [S5]. I did not read the API itself, so a custom HUD on top of it is feasible but unproven [unverified].

### Simply Seasons (Harvest-Festival): dead end
- CurseForge shows only 1.16.5 Forge; last file Simply-Seasons-1.16.5-1.0.17.jar, 2021-07-26. The author says they can no longer work on it and anyone may take it over [measured, [S12]]. I found no 1.20.4 NeoForge build; that claim is [unverified] (possibly a different "Harvest City Edition" fork on CurseForge, not checked).
- GitHub repo Harvest-Festival/Simply-Seasons: last push 2024-03-14, branches 1.16.5/BW1/main, 8 open issues [measured, GitHub API]. Titles: server sometimes does not display the season; "Can't use on server"; HUD clock cannot be disabled; campfires unusable out of season; "Junk" block tag applied to random items; full-moon teleport issue in the initial spawn dimension; request for greenhouse docs; blizzard sky brightness suggestion.
- Verdict [inferred]: unmaintained, server-side bugs on a multiplayer pack. Do not use. Its features that the owner likes (the HUD, day-length variation by season) are reproduced by SeasonHud/Stardew HUD plus Serene or Ecliptic.

### Void skyblock: does it work?
- Serene Seasons changes snow and temperature through biome temperature, so what matters is the biome of the island chunks, not the terrain [inferred from the mod description [S11] and a changelog line that snow falls "based solely on biome temperature" [S13]].
- A void world still has a biome per chunk (the skyblock generator sets one, usually plains) [inferred]. Rain, snow layers on island blocks and crop seasons all work on top of that. A void generator that uses `the_void` biome would not [inferred]; verify in a test world.
- Evidence of precedent: Create Sky (void start) ships Fabric Seasons plus Farmer's Delight [S9]; Modded Very Epicly uses Serene Seasons with crops at x0.25 out of season, not skyblock [S14]. I found no write-up of Serene Seasons in a void skyblock [unverified].
- Skyblock Builder (island per team, MelanX): N1.21 21.1.39, F1.20 1.20.1-5.1.34, N26 26.1.5, all 2026-11-29 [measured]. Its default biome per island is not documented in what I read [unverified].
- Gameplay catch [inferred]: out-of-season crops are slow, and an island is small. A skyblock with seasons needs a greenhouse answer from day one (glass roof, Y 48 cave island) or the config set to slow growth instead of kill crops.

### Weather Storms & Tornadoes: performance
- Features that cost: particle clouds and rain, and "gradual snow buildup", which the page says is off by default because it uses a lot of memory [S8].
- I found no TPS benchmark for it [unverified]. A different storm mod (ProtoManly's Weather) needed a server-only "PMWeather Optimizations" add-on to cap per-level precipitation work and moved tornado damage to every 5th tick [S15], which shows this class of mod can stress the server thread.
- Tornadoes destroy blocks; on a skyblock island that is a griefing event, though a deflector block exists [S8].
- Verdict [inferred]: cosmetic weather is nice, tornadoes do not fit a light pack with small islands. Skip, or ship with tornadoes off; absent N26 build is another reason.

### Combinations per base [inferred from the table]
- NeoForge 1.21.1: Serene Seasons (or Ecliptic) plus SeasonHud and/or Stardew HUD. All measured to exist.
- Forge 1.20.1: same set; Weather Storms 2.8.3 is old.
- NeoForge 26.1.2: Serene Seasons, Ecliptic and SeasonHud exist; Stardew HUD does not.

### Own HUD?
Probably not needed [inferred]. Two maintained HUD mods already read Serene/Ecliptic and have config screens. Write our own small client mod only for a specific gap (for example a team-island day counter, or one combined seasons+coins+weather panel in the pack's art style). Keep it behind the lowest-rung rule: try Stardew HUD config first (position, scale, background, season length offsets, toggles), then a KubeJS client script, then a mod.
Open question: Stardew HUD and SeasonHud overlap (both show season); pick one per pack.

### Day counter, sleep, day length
- Serene Seasons and Stardew HUD show the day number [S7]. Day length per season is a Serene/Ecliptic feature (Ecliptic page: "daylight length" varies [S5]).
- Sleep mods: Sleeping Overhaul 2 exists for N1.21 and F1.20 (2.1.0, 2025-04-27), 15k downloads [measured]. I did not research sleep voting mods (Morpheus-style); on a friends server vanilla `playersSleepingPercentage` gamerule does the job [inferred].

### Recommendation (section 1)
Serene Seasons plus SeasonHud (or Stardew HUD for the pretty one), no Simply Seasons, no tornado mod. Test the island biome in a void world before committing.

## 2. Coins and economy

### Availability [measured]
| Mod | N1.21 | F1.20 | N26 |
|---|---|---|---|
| Lightman's Currency | 1.21-2.3.0.6 (2026-10-03) | 1.20.1-2.3.0.6 (2026-10-03) | 26.1-1.0.0.5 (2026-12-11) |
| Create: Numismatics | 1.1.0 (2026-08-27) | 1.1.0 (2026-08-27) | none |
| FTB Quests (NeoForge) | CurseForge only; 2101.1.28 uploaded 2026-07-27 [S16] | CurseForge only | not checked |
| Numismatic Overhaul | none | none | none (Fabric) |

FTB mods (Quests, Teams, Chunks, Library) are not on Modrinth [measured: Modrinth search found only unrelated addons]. packwiz would need `packwiz curseforge add`, which needs CurseForge access; check `docs/knowledge` tooling notes before relying on it [unverified].

### What each does
- Lightman's Currency [S17]: configurable coins, ATM (convert coin tiers), equippable upgradeable wallets (death-drop gamerules), trader machines that sell/buy/barter any item with trade rules, a paygate trader (redstone for payment), personal bank accounts, teams with shared accounts, admin tools (traders with infinite stock), monsters and chests drop coins (configurable). Latest line is 26.1.x; older versions only get game-breaking fixes. From 26.1 on, trade offers are data-driven. No auctions or FTB Quests reward listed on the page.
- Create: Numismatics [S18]: six coins (Spur, Bevel, Sprocket, Cog, Crown, Sun), Depositor (redstone pulse on deposit), Vendor (player-run shops), Bank Terminal, bank cards. Fits a Create pack; no KubeJS or FTB Quests mention on the page.
- Quest rewards: FTB Quests 2101.1.16 added a default title for "Currency" reward types; which currency it targets I could not confirm [S16, unverified]. An add-on "Create: FTB Numismatics" adds native Numismatics task/reward types [S16, unverified source: search snippet]. For Lightman's, the closest find is a claim add-on with FTB-compatible advancement milestones (no payout) [S16]. KubeJS integration needs FTB XMod Compat [S16]. Custom reward via KubeJS is the likely route for Lightman's [inferred].
- Dedicated economy mods (EconomyMC, Craftanomics dynamic prices, Simple Economies server-side, MMO Econ) exist [S19]; heavier and server-config-heavy; I did not evaluate them.

### Is an economy a good idea in a friends skyblock?
I found no Reddit or forum threads through the search tool (search returned mod listings only), so there is no measured community opinion. Treat the following as [inferred] design reasoning, not evidence:
- Pros: gives a shared sink for surplus resources; lets one island specialize and trade (skyblock islands are resource-limited, so trade is natural); quest rewards in coins give a single reward currency; admin-stocked "server shop" sells rare things that cannot be generated; wallets and bank accounts stop theft and dupes issues in multiplayer.
- Cons: with a handful of friends, trading is done by hand anyway; fixed-price server shops make resources trivial if any sell price exceeds its generation cost (inflation, "infinite money" loops with Mystical Agriculture or sieves); extra config and balance work; coin drops from mobs add item entities.
- Designs that fit [inferred]:
  1. Coins only from quests and one-time boss/dungeon rewards, never from mob drops or selling raw resources. Disable mob/chest coin loot in Lightman's config.
  2. Admin traders sell only things that gate progression (dungeon keys, rare seeds, a biome-island expansion), at high prices, with per-player trade limits.
  3. Player shops stay free-form between friends; no tax.
  4. Team bank account for the island team; no global market.
- Risk: complexity versus "light and optimized". An economy is optional; defer it to a later phase after progression is fixed.

### Recommendation (section 2)
Add Lightman's Currency only if the pack wants quest-reward coins and shops; it exists on all three bases. Prefer it over Numismatics unless Create is the core tech (no N26 build for Numismatics). Do not build a sell-everything economy. Decide after the quest design exists.

## 3. Magic and tech mods

### Availability [measured, Modrinth API unless stated]
| Mod | N1.21 | F1.20 | N26 |
|---|---|---|---|
| Create | 6.0.10 (2026-04-21) | mc1.20.1-6.0.8 (2025-11-02) | none |
| Mekanism (+Generators) | 10.7.19.85 (2026-04-10) | 10.4.16.80 (2025-05-21) | none |
| Immersive Engineering | 12.4.2-194 (2025-07-05) | 10.2.0-183 (2025-02-18) | none |
| Thermal (Foundation/Expansion) | none on Modrinth | 11.0.x (2024) | none; 1.21.1 status [unverified] |
| Applied Energistics 2 | 19.2.20 (2026-11-18) | 15.4.12 (2026-10-28) | 26.1.15-beta (2026-12-08) |
| Refined Storage | 2.0.9 (2026-06-07) | 1.12.4 (2023) | 3.2.1 (2026-06-07) |
| Ars Nouveau | 5.14.0 (2026-11-30) | 4.12.7 (2025-06-23) | none |
| Botania | none on Modrinth for 1.21.1; unofficial "Botania Revived" 1.21.1 NeoForge on CurseForge [S20, unverified] | 1.20.1-456 (2026-09-17) | none |
| Iron's Spells 'n Spellbooks | 1.21.1-3.16.4 (2026-11-19) | 1.20.1-3.16.4 (2026-11-19) | none |
| Occultism | 1.228.0 (2026-12-06) | 1.158.0 (2026-06-04) | 1.268.0 (2026-12-07) |
| Blood Magic | none; unofficial port in progress on CurseForge [S20, unverified] | 3.3.8-50 (2026-07-26) | none |
| Mystical Agriculture | 8.0.30 (2026-12-07) | 7.0.24 (2026-05-03) | 9.0.12 (2026-12-07) |
| Productive Bees | 13.13.0 (2026-01-13) | 12.6.0 (2024-08-14) | none |
| Cyclic | 1.14.2 (2026-08-09) | 1.13.7 (2026-06-16) | 1.14.2 (2026-08-22) |
| Farmer's Delight | 1.3.4 (2026-08-29) | 1.3.4 | none |
| Sophisticated Backpacks / Storage | 3.26.27 / 1.6.28 (2026-12-11) | same dates | 3.26.28 / 1.5.139 |
| Create Ultimate Factory | 2.2.4 | 2.2.4 | none |
| Extended AE | 2.2.35 (2026-08-08) | 1.4.18 | 1.0.3 |
| Ars Creo (Ars+Create) | 5.4.0 | 4.3.0 | none |
| Tinkers' Delight | not checked | CurseForge/Modrinth 1.20.1 (208k downloads) | no |

Read: NeoForge 1.21.1 has the widest set that is still maintained (Create, Mekanism, AE2, Ars, Iron's, Occultism, MysticalAg). Forge 1.20.1 has everything including Botania and Blood Magic but much of it is frozen. N26 is thin (no Create, Mekanism, Ars, Iron's, Botania).

### Fit for a skyblock (resource generation without sieves) [inferred]
- Mystical Agriculture: resource essence from seeds; crops on farmland, tiers gate progress. Available on all three bases, current. Server-friendly farming add-ons cap loot rolls per harvest (Virtual Farm Works: `maxLootRollsPerHarvest` default 64) [S21]. It does not need sieves, matches the owner's wish, and is simple to gate with seasons. Needs Cucumber library (N1.21 8.0.16; N26 9.0.8) [measured]. Beware free-money loops with an economy.
- Create: ore processing via crushing wheels, mechanical crafting, cobble/stone generators; Tinkers pairs with it for casting (seared melter plus Create). 1.21.1 current. Heavy contraptions are the main performance risk.
- Mekanism: strong ore-doubling chain, large memory and world-gen footprint; steep power gating; chunk loaders. Heavy for "light".
- AE2: storage and autocrafting; one big network with large autocraft can tick-lag. Refined Storage is lighter. Both on all targeted bases except RS on F1.20 (old).
- Ars Nouveau, Iron's Spells: magic gates without sieve dependence. Ars is large; Iron's is combat and loot-oriented (cheap).
- Occultism: ritual-based resource generation (Dimensional Matrix, familiars); small, fits skyblock.
- Productive Bees: resource generation from bees; one of the commonly cited skyblock generators, but many bee entities cost server ticks [inferred].
- Botania, Blood Magic: classic skyblock fits (mana flowers, altar) but only Forge 1.20.1 has official builds; 1.21.1 ports are unofficial or in progress.
- Thermal and Immersive Engineering: IE 1.21.1 last updated 2025-07-05, old.
- Tinkers' Construct synergy: casting needs ore sources; Create/Mystical Agriculture/Occultism supply them; Tinkers' Delight adds food/tools for 1.20.1.

### Recommendation (section 3) [inferred]
Minimal set that serves a Tinkers-led skyblock: Tinkers (see section 0) + Mystical Agriculture + Create (or lighter Cyclic) + one magic mod (Occultism, small; Ars Nouveau if more is wanted) + Sophisticated Storage/Backpacks + AE2 or RS late. Skip Mekanism and Thermal for the "light" pillar; add Botania/Blood Magic only on Forge 1.20.1.

## 4. Performance for a light skyblock

### Baseline (all measured to exist; N1.21 versions unless noted)
| Mod | Side | N1.21 | N26 | F1.20 |
|---|---|---|---|---|
| FerriteCore | both | 7.0.3 | 9.0.0 | 6.0.1 |
| ModernFix | both | 5.28.0 | 5.27.27 | 5.28.9 |
| Lithium | both | 0.15.4 | 0.24.7 | none |
| ServerCore | server | 1.5.19 | 1.5.19 | 1.5.2 |
| C2ME NeoForge | server | 0.4.0-alpha.0.124 (alpha) | alpha | none |
| Noisium / Ksyxis | server | 2.3.0 / 1.4.6 | none / 1.4.6 | 2.3.0 / 1.4.6 |
| Sodium (client) | client | 0.8.15 | 0.9.4 | none (Embeddium 0.3.31) |
| ImmediatelyFast, Entity Culling | client | 1.6.15, 1.12.3 | 1.15.3, 1.12.3 | 1.5.5, 1.12.3 |
| Spark, Chunky | both | 1.10.124, 1.4.23 | 1.10.199, 1.5.116 | 1.10.53, 1.3.146 |
Notes: Ksyxis speeds spawn chunk loading; Noisium speeds world generation (matters little in void). Lithium does not exist for Forge 1.20.1 (Embeddium/Rubidium stack instead). C2ME on 1.21.1 is still alpha; keep it out of a first release [inferred].

### What to avoid or limit [inferred unless tagged]
- Weather Storms & Tornadoes, ProtoManly's Weather: particle and server work, block destruction; sibling optimization mod exists [S15].
- Distant Horizons: has 1.21.1 and 26.1.2 builds [measured]; client LODs are not needed on tiny islands, and the server-side LOD generation can be costly.
- Mekanism, large Create contraptions, one huge AE2 network, many bee hives, mob farms: classic server tick sinks. Use spark profiling and per-chunk entity limits.
- Mob-farm limits: skyblock islands concentrate mobs on one platform; cap entities per chunk (vanilla `entity-cramming`, ServerCore).
- Chunk loaders and always-loaded chunks: ties directly to the "many islands" problem below.
- Shaders and Iris are client-side (Iris NeoForge 1.8.14-beta for 1.21.1) and do not affect the server.

### Many islands, server ticking [inferred]
- In a void skyblock the world stays mostly empty; chunks tick only when a player or a loader keeps them loaded. Cost therefore scales with online players and chunk loaders, not with the number of islands.
- Costs that do scale with island count: region file size, claim data, map data, and structure/loot generation on first visit.
- Practical levers: view distance 6–8, simulation distance 4–6 (vanilla server properties), forbid or tax chunk loaders (FTB Chunks has a loading limit [unverified]), keep a pregenerated spawn small, profile with spark when 4+ players are online.
- Skyblock Builder places islands per team in one dimension [S22, partially unverified]; check its config for spacing and island count limits.

### Recommendation (section 4)
Ship FerriteCore, ModernFix, ServerCore (server), Lithium (N1.21/N26), Sodium and ImmediatelyFast on the client, spark on both. Revisit C2ME only on N26 or after it leaves alpha.

## Overall recommendation
1. Resolve section 0 first. If official TC is a must, Forge 1.20.1 is the only base; if NeoForge 1.21.1 is the default, accept Neo Tinkers' alpha (and Neo Mantle) or wait for the official port.
2. Seasons: Serene Seasons plus SeasonHud, or Stardew HUD for the nicer look.
3. Economy: optional Lightman's Currency, quest-reward only, deferred.
4. Magic/tech: Mystical Agriculture plus Create or Cyclic plus Occultism or Ars Nouveau; skip Mekanism/Thermal for lightness.
5. Performance: the baseline in section 4; skip tornadoes.

## Dead ends
- Simply Seasons: 1.16.5 Forge only, abandoned (section 1).
- Better Weather and Fabric Seasons: no files for our loaders.
- Reddit and forum opinion on economies: the search tool returned only mod listings; no community evidence gathered. Retry via Claude in Chrome on rotom if the question matters.
- Weather Storms & Tornadoes TPS data: none found.
- Serene Seasons config keys, `/season` and API details: wiki pages failed to render; read the source or config of the actual jar later.
- Thermal Series 1.21.1: no result; Botania, Blood Magic 1.21.1 only via unofficial CurseForge ports [unverified].
- FTB Quests availability and reward types: CurseForge snippets only; Modrinth does not host FTB mods.
- GitHub issues for Neo Tinkers' were empty; its real stability is unknown. No server-load tests found for any of the above.

## Sources
- [S1] SlimeKnights FAQ (Tinkers' 1.21.1 plan), fetched 2026-12-12: https://slimeknights.github.io/faq
- [S2] Neo Tinkers' on ModDex, fetched 2026-12-12: https://moddex.gg/mod/neotinkers
- [S3] Neo Tinkers' source and releases (GitHub API 2026-12-12): https://github.com/vancevoj/neotinkers
- [S4] Serene Seasons on Modrinth: https://modrinth.com/mod/serene-seasons
- [S5] Ecliptic Seasons on Modrinth: https://modrinth.com/mod/ecliptic-seasons
- [S6] SeasonHud on Modrinth: https://modrinth.com/mod/seasonhud
- [S7] Stardew HUD on Modrinth: https://modrinth.com/mod/stardew-hud
- [S8] Weather, Storms & Tornadoes on Modrinth: https://modrinth.com/mod/weather-storms-tornadoes
- [S9] Create Sky modpack (Fabric Seasons, void start): https://modrinth.com/modpack/create-sky
- [S10] Homeostatic Seasons on CurseForge (NeoForge 1.21.1 file): https://www.curseforge.com/minecraft/mc-mods/homeostatic-seasons
- [S11] Serene Seasons wiki, Crop Fertility: https://github.com/Glitchfiend/SereneSeasons/wiki/Crop-Fertility
- [S12] Simply Seasons on CurseForge and GitHub: https://www.curseforge.com/minecraft/mc-mods/simply-seasons , https://github.com/Harvest-Festival/Simply-Seasons
- [S13] Serene Seasons changelog (snow by biome temperature): https://modrinth.com/mod/serene-seasons/changelog
- [S14] Modded Very Epicly (Serene Seasons x0.25 crops): https://www.curseforge.com/minecraft/modpacks/modded-very-epicly
- [S15] PMWeather Optimizations and ProtoManly's Weather changelog: https://modrinth.com/mod/pmw-optimizations , https://modrinth.com/mod/protomanlys-weather/changelog
- [S16] FTB Quests (NeoForge) files: https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge ; Lightman's claim add-on: https://modrinth.com/mod/lcce
- [S17] Lightman's Currency on Modrinth: https://modrinth.com/mod/lightmans-currency
- [S18] Create: Numismatics on Modrinth: https://modrinth.com/mod/numismatics
- [S19] Economy mod listings (EconomyMC, Craftanomics, Simple Economies): https://modrinth.com/mod/economymc , https://modrinth.com/mod/craftanomics , https://modrinth.com/mod/simple-economies
- [S20] Botania Revived and Blood Magic unofficial port: https://www.curseforge.com/minecraft/mc-mods/botania-revived , https://www.curseforge.com/minecraft/mc-mods/blood-magic-unofficial-port
- [S21] Virtual Farm Works (Mystical Agriculture add-on): https://www.curseforge.com/minecraft/mc-mods/virtual-farm-works
- [S22] Skyblock Builder: https://modrinth.com/mod/skyblock-builder
- Modrinth API (all availability tables, 2026-12-12): https://api.modrinth.com/v2/project/<slug>/version
