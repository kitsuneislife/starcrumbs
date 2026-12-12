> **Summary.** Raw research (2026-12-12) for a sieve-free, per-team-island skyblock with dungeon exploration, richer mobs and Tinkers' Construct as the star. Decisive finding: official Tinkers' Construct exists only for 1.20.1; 1.21.1 has an unofficial NeoForge port and 26.1.2 a different unofficial one. Recommendation: Forge 1.20.1, with NeoForge 1.21.1 as the migration target once official TiC ships. Synthesis belongs in `decisions.md` (D-001); this file is the evidence map.

# Skyblock + dungeon exploration: research notes (2026-12-12)

Tags: [measured] = I called the API or read the page/repo on 2026-12-12. [search] = a web-search snippet, page not opened by me. [inferred] = my reasoning. [unverified] = nothing found.
Modrinth queries used `api.modrinth.com/v2/project/<slug>/version?loaders=[..]&game_versions=[..]` and report the newest build for that loader and version.

## 0. The Tinkers' Construct constraint (decides everything)

| Version | Tinkers' Construct | Mantle (dependency) |
|---|---|---|
| Forge 1.20.1 | Official 3.12.1.231, 2026-09-22 (Modrinth tags it forge + neoforge) [measured] | Official 1.11.128, 2026-11-05 [measured] |
| NeoForge 1.21.1 | No official build. SlimeKnights repo has only a `1.20.1` default branch, pushed 2026-12-09 [measured]. Unofficial **Neo Tinkers'** by vancevoj: repo created 2026-06-17, releases v39 (2026-12-06), v40 (2026-12-08), `v40-exp.3` prerelease (2026-12-10), 32 stars, ~15k downloads, CurseForge only, README says AI is used in development, not endorsed by SlimeKnights [measured: GitHub API, ModDex] | Official 1.21.1 build exists: 1.12.35, 2026-11-05 [measured]. Neo Tinkers' uses its own "Neo Mantle" [measured] |
| NeoForge 26.1.2 | Unofficial **Tinker's Continuum**, Modrinth, 3.12.7 (2026-10-06), ~1.3k downloads, "not an official SlimeKnights release" [measured] | Official: none [measured] |

- SlimeKnights FAQ: they were finishing 1.20.1, then "focused on 1.21.1 NeoForge ports for Mantle and Metalborn" before TiC 1.21.1; no dates [measured]. Official Mantle for 1.21.1 landing on 2026-11-05 suggests TiC 1.21.1 is next [inferred, no date].
- Neo Tinkers' also lists 26.3 and 26.4 builds and world upgrade from 1.20.1 TiC worlds [ModDex, measured].
- Tinkers addons: the Modrinth addon ecosystem I saw (Levelling, Thinking, Delight, Compatibility, Integrations) is tagged 1.18.2–1.20.1 only [measured via search listing].

## 1. Island frameworks

### Skyblock Builder (MelanX, now under the ChaoticTrials org)
- Repo moved to `ChaoticTrials/SkyblockBuilder`; default branch `26.1`, last push 2026-11-29; branches 1.16.x to 26.1; Apache-2.0 [measured: GitHub API, Modrinth].
- Builds [measured, Modrinth]: NeoForge 1.21.1 **21.1.39**, Forge 1.20.1 **1.20.1-5.1.34**, NeoForge 26.1.2 **26.1.5**, all 2026-11-29. Requires LibX; required on client and server; Curios optional.
- Mechanics (1.21.x wiki, 2026) [measured]:
  - Worldtype `skyblockbuilder:custom_skyblock`; void overworld/nether via `"isCustom": true` in `config/skyblockbuilder/dimensions.json5`. Structures and features are ignored when void generation is on; other dimensions from mods/datapacks are not voided; the End is always shared.
  - Templates in `templates.json5`, built with vanilla structure blocks or the Structure Saver item plus a Spawn Block; `.nbt` or `.snbt`; several templates selectable; preview templates.
  - `world.json5`: island distance, offset, surface layers, centered biomes, carvers, falling-block tag.
  - `spawn.json5`: spawn dimension, spawn protection radius (default 0), valid-spawn search radius, skip center island.
  - Spreads: extra structures placed per team around the island (circle/square/hexagon, weighted groups); nether spreads placed once on first nether visit; a custom nether entry is required.
  - Players: `/sky create|home|spawn|visit|leave|invite|accept|decline|join`; team admin `/sky team rename|addSpawn|removeSpawn|toggleAllowVisit|toggleAllowRequest|accept|deny`. One team per player. Sky GUIs addon gives a GUI.
  - Leaving a team can lose inventory (server config). Starting inventory configurable.
- **Per-team dimension**: each team gets its own copy of the overworld (and optionally nether); portals work inside a team's dimensions; End and modded dimensions stay shared. Requires **Infiniverse**. The wiki marks it "experimental and not properly tested yet", warns mods hardcoding overworld/nether may misbehave. A `feature/per-team-dimensions` branch had commits 2026-04 to 2026-08 [measured].
  - Infiniverse availability: Modrinth only has 1.20.1 (1.0.0.5, 2023) and 1.20.4; no 1.21.1 or 26.1 build on Modrinth. The 26.1 `build.gradle` pins `infiniverse:26.1.0.1` [measured]. Where a 1.21.1 build lives is [unverified].
- Compat (1.21.x wiki): Curios supported; Heracles and Cadmus integrations are switched off on 1.21.x; **no FTB Teams/Quests integration is documented** [measured]. Teams are Skyblock Builder's own, so FTB Quests team progress would not follow them [inferred].
- Cons: a void world voids structures, so dungeons must live in other dimensions (see §3).

### Alternatives
- **FTB Team Bases** (FTB): "dynamic creation and handling of FTB Teams based Islands, Regions"; replaces FTB Team Dimensions/Islands/Dungeons. Bases come from datapack JSON (`ftb_base_definitions`): pregen templates, single NBT, jigsaw, or start structure; either one shared dimension or a **private dimension per team**; 1:1 with FTB Teams, so teams can only be created through bases; lobby; archived bases and purge commands [measured: GitHub README]. CurseForge: 1.21.1 NeoForge 21.1.18 (2026-08-25); 1.20.1 Forge and Fabric 20.1.3 (2026-04-05) [measured: CF page]. Not on Modrinth; 26.1 not listed [measured]. FTB Skies 2 ships it [ModDex, measured].
- FTB Teams / Quests / Chunks are CurseForge-only (Modrinth slugs 404) [measured]. NeoForge 26.1.2 builds: Quests 26.1.2.3 (2026-08-04), Chunks 26.1.2.4 beta (2026-05-29), Teams 26.1.2.1 beta (2026-04-13) [search].
- Other, not evaluated: Neoblock/OneBlock mods (§2), Lost Sky Islands (datapack that adds floating-island structures to a normal world; 1.21.1 and 26.1.2, 1.0.4, 2026-11-09 [measured]).
- Dead end: the old docs URL `melanx.github.io/SkyblockBuilder/...` is gone (Pages 404); the wiki is `wiki.chaotictrials.de` [measured].

## 2. Resources without sieves: how real packs do it

Packs (all page-read unless noted):
| Pack | Version | How resources work | Note |
|---|---|---|---|
| FTB Skies 2 | 1.21.1 NeoForge, ~614k downloads, 1.26.1 (2026-12-04) | Pick one of three paths: Crystalmancy (budding geodes, crystal synthesis), Cultivation (Mystical Agriculture, Productive Bees, fishing), Prospecting (Create + Create: Sifting). Floating islands with biomes, dungeons, secrets; custom start islands; 1,000+ quests; FTB Team Bases | Not sieve-free (Prospecting uses Create: Sifting). Single ModDex review "Fun exploration skyblock": exploration adds depth, praised the multiple generation paths (1 review only) [measured] |
| FTB Skies 2 Aero | 1.21.1, ~293k, 1.18.1 (2026-12-08) | Airship home; Aero Scoop collects materials from the sky only while flying; sieves optional | Islands widely spaced, loot and bosses on distant islands [measured] |
| Create Skyblock (lassilos) | 1.20.1 and 1.21.1, ~7.9k | Every resource made farmable by Create contraptions; custom recipes for copper and netherite | Small pack [measured] |
| Madness of the Skies 1 and 2 | 1.16.5 Forge (v1); v2 released 2025-11-06 | Marketed as "no sieves"; magic + tech with a quest book; description does not say what replaces sieves | v2 not opened [measured, partial] |
| Sky Greg | GregTech Modern | Unlimited ores via Simple Sky Resource Generators, no sieving | WIP [search] |
| Sky Capsule Project | 1.12-era, last updated 2023-05 | Custom Machines resource generators | Old [search] |
| Modern Skyblock 2/3 | 1.12.x | "Without Ex Nihilo": alchemy and tech | Old [search] |
| FriendBlock | CurseForge | "Balanced skyblock around discovery and adventuring" | Details not retrievable [search] |
| Clockwork Islands, Create Infinite Skyblock, Create: Skyborn | 1.20.1 / 1.20.1 / 1.21.1 | Create/magic skyblocks, small (402 to 1.8k downloads) | Names only [measured: Modrinth search] |

Mechanics that avoid sieves (pack mechanics are [measured] where listed above; the design mapping to this pack is [inferred]):
1. **Mob drops and conversion**: Hostile Neural Networks turns kills into drops (NeoForge 1.21.1 6.6.0 2026-11-20; Forge 1.20.1 5.3.3 2026-06-19; 26.1.2 7.1.0) [measured]. Fits "cool mobs" as the resource source.
2. **Wave fights with loot-table rewards**: Gateways to Eternity (Forge 1.20.1 4.2.6; NeoForge 1.21.1 5.1.0; 26.1.2 6.0.2; all 2026-06/07) [measured; mechanic from search]. Rewards roll loot tables and use the summoner's Luck/Looting.
3. **Dungeon loot tiers**: chests in separate dimensions (§3), Lootr so each team gets its own loot (Lootr on all three versions) [measured].
4. **Cobble/basalt generator with custom outputs**: SkyOreGen is a datapack replacing generator output by tier [search]; KubeJS can also do it [inferred].
5. **Crop-based resources**: Mystical Agriculture (1.20.1 7.0.24; 1.21.1 8.0.30; 26.1.2 9.0.12) and Productive Bees (1.20.1 12.6.0 2024; 1.21.1 13.13.0 2026-01) [measured]. Risk: they are tree-farm adjacent grind; use sparingly.
6. **OneBlock mods**: Neoblock 0.9.0-beta (tiers, `chests.toml` loot; Forge 1.20.1 and NeoForge 1.21.1, 2026-11-12) [measured]; CraftBound OneBlock, Create: OneBlock, OneBlock SMP, OneBlock Evolved [search, unverified]. Not planned: it replaces the island concept.
7. **Create automation**: Create Ore Excavation (1.20.1 1.6.6, 1.21.1 1.6.8) needs ore veins, so a void world needs KubeJS-defined veins [measured versions; vein point inferred].
8. **KubeJS recipes from nothing**: KubeJS 1.20.1 2001.6.5 (2026-05-01), 1.21.1 2101.7.2 (2026-11-01), 26.1.2 8.0.9 (2026-12-11); LootJS on all three [measured].

Dead ends: Reddit is blocked to scripted access (bot wall), so no Reddit or HN opinion could be read; web search returned no threads. Review evidence above is ModDex/CurseForge only and thin. "Sky Bees" and "Monifactory skyblock" returned nothing; Monifactory is a GregTech Nomifactory port, not skyblock [search].

## 3. Exploration from a void world

Constraint: Skyblock Builder voids the overworld (structures ignored) and keeps modded/datapack dimensions as they are [measured]. So dungeon content has to be in a non-voided dimension reached by portal, or placed as spreads/templates.

| Approach | Mods and versions [measured] | Fit |
|---|---|---|
| Instanced dungeon dimension | **Dimensional Dungeons**: one extra dimension of procedural, renewable dungeons, portal buildable anywhere; building/block-breaking limited; puzzles; mobs and loot; config to remove/add rooms; permission for any modpack; Lootr and Artifacts compat. Forge 1.20.1 **207**, NeoForge 1.21.1 **203** (2026-01-13); none for 26.1.2 | Best fit for a controlled, loot-tiered dungeon dimension |
| Map-based dungeon realm | **Dungeon Realm**: maps open a dimension of infinite dungeons. Forge 1.20.1 1.1.3 (2025-07-26) only | Fit, but older |
| Fixed dungeons with bosses | **Dungeon Now Loading**: Forge/Fabric 1.20.1 2.2 (2026-05-02); no NeoForge build | Structures in the overworld; needs a dimension or spreads |
| Pocket dungeons | **Dimensional Doors**: Forge 1.20.1 5.4.4 (2025-04), NeoForge 1.21.1 6.2.2 (2026-06-30) | Different feel; Limbo risk |
| Structure datapacks | Dungeons and Taverns (1.21.1 4.4.4 2024-09; 26.1.2 5.2.0 2026-03; 1.20.1 3.0.3 2024-03), When Dungeons Arise (1.20.1 2.1.58, 1.21.1 2.1.68, 2025), YUNG's Better Dungeons (1.20.1 4.0.4, 1.21.1 5.1.4, 26.1.2 6.1.1), Integrated Dungeons and Structures (1.20.1 1.13.0, 1.21.1 1.14.0 2026-11-25), Dungeon Crawl (26.1.2 2.3.17) | Overworld structure sets. Using them inside a custom dimension needs a datapack dimension with biomes that carry their tags [inferred]; no source found that does this, so treat as a prototype task |
| Themed dimensions | Twilight Forest 1.21.1 4.8.3344 (2026-03-21) [search, CurseForge-only], no 26.1 evidence; Aether (1.20.1 1.5.2; 1.21.1 1.5.10, 2025-09; none 26.1.2); Blue Skies (1.20.1 1.3.31, 2024-01; none newer); Undergarden (1.20.1 0.8.14, 1.21.1 0.9.6, 26.1.2 0.9.8); Bumblezone (all three, 2026-12) | Twilight Forest is the classic loot-and-boss dimension. Aether and Blue Skies are sky themes, odd for void-island packs |
| Gate-fights instead of dungeons | Gateways to Eternity (§2) | Cheap and fun |

Performance cost (no profiling data found anywhere; all [unverified] or [inferred]):
- Datapack structure sets cost at world generation only; cheap [inferred].
- An extra dimension costs chunk loading only while a player is in it; two teams in different dungeons double that [inferred].
- Per-team dimensions multiply loaded dimensions and the saves; Skyblock Builder's own docs call it experimental [measured].
- Large boss/mob mods cost in entity count and model complexity, not in dimensions [inferred].
- Modrinth "lightweight/optimization" tags on packs are self-declared and are not evidence [inferred].

## 4. Mob and boss mods

Newest build per version, [measured] via Modrinth unless marked.
| Mod | Forge 1.20.1 | NeoForge 1.21.1 | NeoForge 26.1.2 |
|---|---|---|---|
| L_Ender's Cataclysm | 3.31 (2026-06-14) | 3.33 (2026-09-20) | none |
| Mowzie's Mobs | 1.8.2 (2026-04-02) | 1.8.2 (2026-03-15) | none |
| Born in Chaos | 1.7.5 (2026-04-12) | 1.7.6 (2026-06-17) | none |
| Bosses'Rise | 2.1.2 (2026-05-21) | 2.1.2 (2026-05-21) | none |
| Mutant Monsters | 8.0.8 (2025-11-17) | 21.1.1 (2025-11-17) | 26.1.4 (2026-12-06) |
| Naturalist | 2.0.9 (2026-10-22) | 2.0.7 (2026-10-21) | none |
| Alex's Mobs | 1.22.9 (2024-09-06, official) | unofficial community port only (Modrinth `alexs-mobs-1.21.1`, GPL-3.0, needs Citadel unofficial port, ~10 months old) | none |
| Alex's Caves | 2.0.2 (2024-10-26, official) | unofficial port only (`alexs-caves-unofficial-port`, ~7 months old) | none |
| Ice and Fire | 2.1.13 beta-5 (2024-08-15) | none on Modrinth | none |
| Friends&Foes | Modrinth lists only Fabric/Quilt (5.0.7, 2026-12-09); Forge/NeoForge builds are [unverified] (likely CurseForge) | same | same |
| Bosses of Mass Destruction | Fabric only on Modrinth (1.21.1 build 2024-10) | Fabric only | none |
| Deeper and Darker (`deeperdarker`) | 1.3.3 (2024-11) | 1.4.1 (2026-06-05) | none |
| Iron's Spells 'n Spellbooks | 3.16.4 (2026-11-19) | 3.16.4 (2026-11-19) | none |
| Apotheosis (loot affixes) | 7.4.8 (2026-06-19) | 8.9.0 (2026-09-27) | 9.1.0 (2026-10-04) |

- Late batch [measured]: the unofficial Alex's Mobs port (`alexs-mobs-1.21.1`) has 1.22.17 (2026-01-26) on NeoForge 1.21.1, so it is maintained into 2026. Bosses of Mass Destruction has a Forge/NeoForge build (`bosses-of-mass-destruction-forge`: NeoForge 1.21.1 1.3.3 2026-07-17; Forge 1.20.1 1.1.2 2024-01-29). Waystones is on all three (1.20.1 14.1.21, 1.21.1 21.1.48, 26.1.2 26.1.2.19). Ender IO is beta/alpha on all three. Botania has no 1.21.1 or 26.1.2 build on Modrinth. Champions and Infernal Mobs had no Forge/Neo hits.
- Cataclysm, Mowzie's and Born in Chaos are actively maintained on 1.20.1 and 1.21.1; Alex's and Ice and Fire are not (1.20.1 official, last 2024).
- 26.1.2 has few mob mods: Mutant Monsters, Undergarden, Bumblezone; Cataclysm/Mowzie's/Born in Chaos are absent.
- Not measured: Cataclysm/Mowzie's dependencies (GeckoLib/Citadel), client performance, mob-spawn tuning in a void world (mobs only spawn where blocks exist, so rely on dungeons and gateways, not natural spawns) [inferred].

## 5. Multiplayer island features

- **Per-team vs shared**: Skyblock Builder gives one island per team, `/sky` commands, invites, visits, team spawn points; the End stays shared; leaving a team can strip inventory [measured]. FTB Team Bases gives the same through FTB Teams with a lobby and optional private dimensions [measured].
- **Quests**: FTB Quests tracks progress per FTB Team, so teammates complete quests together [search]. Skyblock Builder does not link to FTB Teams (its Heracles integration is off on 1.21.x) [measured]. With Skyblock Builder you would want a different quest mod or accept per-player quests [inferred]. FTB Team Bases + FTB Teams + FTB Quests is the coherent FTB path but is CurseForge-only [measured].
- **Protection/claims**: Open Parties and Claims: parties, claims, forceloading, FTB Teams party support, server-only supported, 0.34.1 (2026-11-30) on Forge 1.20.1, NeoForge 1.21.1 and 26.1.2, "currently in Beta" [measured]. It is party-based, so with Skyblock Builder the party and the island team would be separate; island spacing makes claims optional [inferred]. FTB Chunks: Forge/NeoForge CurseForge builds [search, measured 404 on Modrinth].
- **Loot per team**: Lootr (all three versions) [measured]; Dimensional Dungeons chests are Lootr-compatible [measured].

## 6. Recommendation (evidence-based, not final)

Availability of the required set:
| Need | Forge 1.20.1 | NeoForge 1.21.1 | NeoForge 26.1.2 |
|---|---|---|---|
| Tinkers (star) | official | unofficial Neo Tinkers' (CF) | unofficial Continuum (Modrinth) |
| Island framework | Skyblock Builder 5.1.34 | 21.1.39 | 26.1.5 |
| Create | 6.0.8 (2025-11) | 6.0.10 (2026-04) | none |
| Dungeon dimension | Dimensional Dungeons 207, Dungeon Realm | Dimensional Dungeons 203 | none |
| Mobs and bosses | Cataclysm, Mowzie's, Born in Chaos, Bosses'Rise, Mutant, Alex's, Ice and Fire, Naturalist | same, minus official Alex's and I&F | Mutant, Undergarden, Bumblezone only |
| Magic | Botania 456 (2026-09), Ars Nouveau 4.12.7 (2025-06), Blood Magic 3.3.8, Eidolon Repraised, Iron's Spells, Occultism | Ars 5.14.0, Eidolon 0.5.0.9, Iron's, Occultism; Botania and Blood Magic not on Modrinth for 1.21.1 [unverified elsewhere] | Occultism only |
| Tech | Create, Mekanism 10.4.16, Immersive Eng. 10.2.0, Thermal 11.0.1, Industrial Foregoing 1.20.1-3.5.28 | Create, Mekanism 10.7.19, IE 12.4.2, IF; Thermal not on Modrinth | AE2 beta only |
| Loot/Gateways/Lootr/KubeJS | all | all | all |

**Best version for this design: Forge 1.20.1.** It is the only one where Tinkers' Construct is official and current (2026-09), Create is available, the mob mods are maintained, and Dimensional Dungeons plus Gateways give a sieve-free exploration loop. 1.20.1 still gets updates in 2026 (TiC, Botania, Cataclysm, Iron's, KubeJS, Sophisticated Backpacks 2026-12-11) [measured]. Cost: Forge 1.20.1 is older, and the project note already says 1.21.1 stops getting new mods during 2027 (that note is [inferred]); the same applies more strongly to 1.20.1 eventually. Per-team dimension (Infiniverse) is the only 1.20.1 feature with a clear Modrinth build.

**Runner-up: NeoForge 1.21.1** (the stated default). It has everything except official TiC and official Alex's/Ice and Fire. Choosing it means betting the star mod on an unofficial, AI-assisted, CurseForge-only port (young but very active) until SlimeKnights ships; it would also need Neo Mantle instead of Mantle. Revisit when official TiC 1.21.1 appears (watch `SlimeKnights/TinkersConstruct` branches; Mantle 1.21.1 already shipped).

**Not 26.1.2**: no Create, no official TiC, few mob mods, no Dimensional Dungeons.

Candidate set for Forge 1.20.1 (names only, to be validated in phase 1): Skyblock Builder + LibX (+ Sky GUIs), Open Parties and Claims, Tinkers' Construct + Mantle, Create (+ Ore Excavation if veins are scripted), KubeJS + LootJS, Lootr, Dimensional Dungeons, Gateways to Eternity, Hostile Neural Networks, Cataclysm, Mowzie's Mobs, Born in Chaos, Bosses'Rise, Mutant Monsters, Naturalist, Iron's Spells, Botania or Ars Nouveau, Mekanism or Immersive Engineering (pick one tech line), Apotheosis, Twilight Forest only if its 1.20.1 build is confirmed (not checked).

Open questions for a later step:
1. Twilight Forest 1.20.1 build and its performance [unverified].
2. Whether Skyblock Builder 1.20.1 supports per-team dimension (docs seen are 1.21.x) [unverified].
3. FTB Teams/Quests builds for 1.20.1 [unverified], and whether Skyblock Builder + FTB Quests teams can be bridged.
4. Performance: none measured; needs the Phase 1 baseline.
5. Whether Botania/Thermal exist for 1.21.1 (only Forge 1.20.1 on Modrinth) [unverified].

## Sources
- Modrinth API (queried 2026-12-12): https://api.modrinth.com/v2/project/skyblock-builder/version, `/tinkers-construct`, `/mantle`, `/create`, `/kubejs`, `/lootjs`, `/dimensional-dungeons`, `/dungeon-realm`, `/dungeon-now-loading`, `/dimensionaldoors`, `/gateways-to-eternity`, `/hostile-neural-networks`, `/lootr`, `/l_enders-cataclysm`, `/mowzies-mobs`, `/borninchaos`, `/bossesrise`, `/mutant-monsters`, `/naturalist`, `/alexs-mobs`, `/alexs-caves`, `/ice-and-fire-dragons`, `/open-parties-and-claims`, `/infiniverse`, `/tinkers-continuum`, `/neoblock`, `/mystical-agriculture` (all under the same base URL)
- Skyblock Builder wiki 1.21.x: https://wiki.chaotictrials.de/docs/1.21.x/wiki/skyblock-builder/ (pages `packdev/dimension-per-team`, `packdev/configs/dimensions`, `packdev/configs/world`, `packdev/configs/spawn`, `packdev/create-templates/spread-definitions`, `player/`, `compat/`)
- Skyblock Builder repo: https://github.com/ChaoticTrials/SkyblockBuilder (branches, `build.gradle`, commits) and Modrinth page https://modrinth.com/mod/skyblock-builder
- TiC repo and FAQ: https://github.com/SlimeKnights/TinkersConstruct, https://slimeknights.github.io/faq
- Neo Tinkers': https://github.com/vancevoj/neotinkers, https://moddex.gg/mod/neotinkers; Tinker's Continuum: https://modrinth.com/mod/tinkers-continuum
- FTB Team Bases: https://github.com/FTBTeam/FTB-Team-Bases, https://www.curseforge.com/minecraft/mc-mods/ftb-team-bases
- FTB Quests/Chunks/Teams 26.1 (search snippets): https://www.curseforge.com/minecraft/mc-mods/ftb-quests-forge, https://www.curseforge.com/minecraft/mc-mods/ftb-chunks-forge, https://www.curseforge.com/minecraft/mc-mods/ftb-teams-forge
- Packs: https://www.curseforge.com/minecraft/modpacks/ftb-skies-2, https://moddex.gg/modpack/ftb-skies-2, https://www.curseforge.com/minecraft/modpacks/ftb-skies-2-aero, https://modrinth.com/modpack/create-skyblock, https://www.curseforge.com/minecraft/modpacks/madness-of-the-skies, https://moddex.gg/modpack/sky-greg, https://www.curseforge.com/minecraft/modpacks/sky-capsule-project, https://www.curseforge.com/minecraft/modpacks/modern-skyblock-2
- Mods: https://modrinth.com/mod/open-parties-and-claims, https://modrinth.com/mod/alexs-mobs-1.21.1, https://modrinth.com/mod/alexs-caves-unofficial-port, https://modrinth.com/mod/dimensional-dungeons, https://modrinth.com/mod/gateways-to-eternity, https://modrinth.com/mod/neoblock, https://modrinth.com/mod/lost-sky-islands
- Twilight Forest 1.21.1 build (search snippet): https://www.curseforge.com/minecraft/mc-mods/the-twilight-forest/files/7791610
- Earlier notes: [2026-12-12-loaders-versions.md](2026-12-12-loaders-versions.md)
- Failed sources: Reddit (bot wall), `melanx.github.io/SkyblockBuilder` (404, moved), CurseForge API (no key), `docs-dp3.pages.dev` Team Bases docs (404).
