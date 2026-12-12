> **Summary.** Official Tinkers' Construct (TC) exists only for 1.20.1 (3.12.1.231, Forge and NeoForge 1.20.1) and is actively developed; there is no official 1.21.1 or 26.x build. On 1.21.1 and 26.x only unofficial community ports exist, and the best one (Neo Tinkers' v40, 1:1 port, 1.21.1) is healthy but unofficial. Armor is built into TC 3 on every version, so no Construct's Armory replacement is needed. Apotheosis bridges to Tinkers are community-made on every version.
> Recommendation: Forge 1.20.1 for the safest "Tinkers is the star" pack; NeoForge 1.21.1 with Neo Tinkers' is the viable alternative if the 1.21.1 default is kept. NeoForge 26.1.2 is not recommended for Tinkers today.

# Tinkers' Construct + Apotheosis: research (2026-12-12)

Tags: [measured] = I fetched the page or API in this session; [unverified] = a search summary or secondhand claim I did not open. Dates are ISO. Judgements are tagged [inferred].

## 1. Tinkers' Construct builds per version

### Official (SlimeKnights)

Modrinth `tinkers-construct` versions, newest first [measured, API, 2026-12-12]:

| MC | Loader | Latest | Channel | Date |
|---|---|---|---|---|
| 1.20.1 | forge + neoforge (1.20.1) | 3.12.1.231 | beta | 2026-09-22 |
| 1.20.1 | same | 3.11.2.166 | release (last "release") | 2026-01-12 |
| 1.19.2 | forge | 3.8.5.58 | release | 2025-01-02 |
| 1.18.2 | forge | 3.7.2.167 | release | 2024-09-23 |
| 1.21.x / 26.x | any | none | n/a | n/a |

- Modrinth labels 3.12.0 and 3.12.1 "beta", but GitHub marks v3.12.1.231 (2026-09-22) as a normal (non-pre) release [measured, `gh api repos/SlimeKnights/TinkersConstruct/releases`].
- GitHub branches go up to `1.20.1` and stop there: no `1.21` branch in TinkersConstruct [measured, `gh api .../branches`]. The `1.20.1` branch got commits on 2026-12-09 (e.g. "Fix some modifiable items not having an enchantment value of 0 set"), so 1.20.1 is under active work [measured].
- Mantle (required dependency, Modrinth id Cg6Uc79H): 1.11.128 release for 1.20.1 (forge + neoforge, 2026-11-05) [measured]. Mantle also has a **1.21.1 NeoForge alpha: 1.12.35 (pre-release, 2026-11-05)** and a `1.21` branch with commits on 2026-12-09 [measured]. So Mantle for 1.21.1 is being built officially while TC itself has no public 1.21 branch.
- SlimeKnights FAQ: "now focused on 1.21.1 NeoForge ports for Mantle and Metalborn", TC for 1.21.1 comes after that; "We will likely drop support for Forge in 1.21.1"; 1.20.1 is "long-term support" with small features and fixes only; and "We do not give permission to port our mods to any future Minecraft edition" [measured, https://slimeknights.github.io/faq, no dates on the page]. The FAQ is undated and may be stale, but the Mantle 1.21 activity fits it.
- Result: **TC on 1.21.1 official = missing. TC on 26.x official = missing.**

### Unofficial ports (all MIT, all from 3.12.x code)

| Port | Target | Latest | Notes |
|---|---|---|---|
| **Neo Tinkers'** by vancevoj ([GitHub](https://github.com/vancevoj/neotinkers), [CurseForge](https://www.curseforge.com/minecraft/mc-mods/neotinkers)) | NeoForge 1.21.1, 26.3, 26.4 (not 26.1.2) | v40 stable (2026-12-08); 1.21.1-experimental `v40-exp.3` (2026-12-10) | "Faithful 1:1" of TC 3.12.1; needs Neo Mantle v29; repo created 2026-06-17, 32 stars, 0 open issues, pushed 2026-12-12; MIT [measured, GitHub API/README]. About 15k downloads on CurseForge per Moddex [measured, secondhand listing]. Not on Modrinth [measured, search returned nothing]. |
| **Tinker's Continuum** by justduck25 ([Modrinth](https://modrinth.com/project/e0tUZE5Y)) | NeoForge 26.1.2 (Java 25) | 3.12.7 (2026-10-06) | Release builds, 1263 downloads; core features only; lists Apotheosis / Apothic Enchanting bridge, JEI, Jade [measured]. Needs Continuum Core (Modrinth `continuum-mantle`). |
| **Tinkers Construct (Unofficial port)** by kipawepro ([Modrinth](https://modrinth.com/project/3xgZFdrY)) | NeoForge 1.21.1 | 1.21.1-1.6.1 (2026-11-02) | Built on "Modern Foundry" content; README strikes through armor ("only with coarm, still in development"); adds Create integration and Dragonsteel materials [measured]. Not a 1:1 port; skip for this pack. |
| Modern Foundry (MajorBonghits / Migration Edition) | NeoForge 1.21.1, 26.1.2 | not checked in depth | "Independent" port; one-implementation-only warning [unverified, search snippet]. |
| Forgeweave by gkissel | NeoForge 1.21.1 to 26.3 | 2026-12-10 | Independent re-implementation, not a port; its own light/heavy armor via Tool Station [measured, CurseForge page]. |

Risks of the unofficial route [inferred]: the FAQ above says SlimeKnights does not permit ports (the license is MIT, so legally open, but upstream will not support it); one maintainer is a single point of failure; support goes to the port's Discord, not SlimeKnights. Positives: daily commits, stable tagged releases, a release for the other MC versions at the same time as upstream 3.12.1.

## 2. Armor

TC 3 has modifiable armor built in; the old Construct's Armory (1.12/1.16) is not needed.

- 1.20.1 branch source registers `plating` (one `ToolPartItem` per armor slot), `maille`, and three armor sets: `travelersGear`, `plateArmor`, `slimesuit` (+ slime wings), and two shields (`travelers_shield`, `plate_shield`) [measured, `TinkerTools.java` and `TinkerToolParts.java`, branch 1.20.1].
- Plate armor is built from plating + maille (casting/part swapping); travelers gear is the early set; slimesuit is the slime-island set; all take modifiers (tag `tconstruct:modifiable/armor`) [measured, same files + generated tags].
- Neo Tinkers' v40 release notes mention "plate armor casting swaps" in JEI/EMI fixes, so armor ships in the 1.21.1 port [measured, release v40 notes].
- Construct's Armory: the CurseForge page only shows old versions and I found no 1.20.1 port [unverified, search snippets only]. Antique Armory is a 1.12.2 continuation requiring Tinkers' Antique [unverified, search snippet]. Not relevant.
- Armor addons that exist on 1.20.1:
  - **Tinkers' Things** 1.3.4 (2026-09-22; forge + neoforge; 1.18.2/1.19.2/1.20.1): adds Makeshift armor (early) and Laminar armor (mid-game, diamond-like, starts with an ability slot), laminar shield, shovels, halberd, shortbow, hematite [measured, Modrinth].
  - **Tinkers Armor Compat** (CurseForge, Forge 1.20.1, TC 3.12+, updated 2026-10-30): converts any armor into a "Core" and merges only attribute stats into TC armor; set bonuses and on-wear effects do not carry over [measured, CurseForge page].
  - **TiCEX** 0.7.1 (Forge 1.20.1, 2026-11-02): rebuilds "iconic modded gear" into tools and armor, with cross-mod synergies [measured, Modrinth].
  - **TConstruct Armor Extension** 1.4.7 (needs Formula Loader), **Tinkers' Jewelry** 1.1.0 (rings via Curios; on 1.21.1 it needs Apothic Attributes) [measured, Neo Tinkers' addon table].
- 26.1.2 (Continuum 3.12.7): armor not itemised on its page; assume the 3.12 content is included but treat as [unverified].

## 3. Addons per version

All data from Modrinth API `updated` fields unless noted [measured, 2026-12-12].

| Addon | Versions | Last update | Notes |
|---|---|---|---|
| Tinkers' Levelling Addon | 1.16.5, 1.18.2, 1.19.2, 1.20.1 (forge + neoforge) | 1.5.0, 2026-10-17 (562k downloads) | Tool levelling via the Improvable ability. The most popular addon. |
| Tinkers' Thinking | 1.18.2 to 1.20.1 | 0.2.4, 2026-11-02 (373k) | Extra items for TC. |
| Tinkers' Things | 1.18.2 to 1.20.1 | 1.3.4, 2026-09-22 (321k) | No Java code; armor, tools, materials (see section 2). Official SlimeKnights repo `TinkersThings` pushed 2026-10-01. |
| Tinkers Integrations and Tweaks (TCIntegrations) | 1.18.2, 1.19.2, 1.20.1 | 2.0.26.0, 2026-10-12 (5.7M on CurseForge) | Botania, Create (brass, goggles, mechanical arm), Mekanism (osmium, Kinetic, Glow Up), Ars Nouveau + Elemental, Aquaculture 2, Alex's Mobs, Malum, Undergarden, ProjectE, Immersive Engineering, Ice and Fire, Deeper and Darker [measured, CurseForge page]. Iron's Spells not listed there. |
| TiCEX | 1.20.1 forge | 0.7.1, 2026-11-02 (131k) | Iconic gear rebuilt as Tinkers items. |
| Tinkers' Innovation | 1.18.2 to 1.20.1 | 1.20.1-3.0.0, 2025-07-31 (23k) | |
| Tinkers' Reforged | 1.12.2 to 1.20.1 | 2026-09-05 | |
| Tinkers' Advanced (+ EtSTLib, Materials) | 1.20.1 | 2025-10-30 | Mekanism/AE/Thermal parts [measured, Neo Tinkers' README]. |
| Mythic Tinkers | 1.20.1 | 2026-10-04 | Alex's Caves materials. |
| Casual Tinkering, Dream Tinker (+ EsotericismTinker, singleplayer only), Forbidden Tinkers, Tinkers' Weaponry, Tinkers' Jewelry, Tinkers' Platinum and Tungsten (to 1.21.x on forge/fabric) | 1.20.1 | mixed, 2025-2026 | |
| Construct's Casting, Tinkers' Spellbooks | 1.20.1 | | Iron's Spells integration, listed as tested on Neo Tinkers' with Iron's Spells 3.16.4 [measured, README]. |

Native 1.21.1 addons: almost none found. Only side items such as Rack It Up (drying rack, 1.20.1 + 1.21.1 forge/neoforge) and Tinkers' Bounce Pad [measured]. On 26.1.2 only Continuum itself plus Forgeweave-style forks [measured, Modrinth search].

**Neo Tinkers' compatibility layer.** The `1.21.1-experimental` branch (alpha, `v40-exp.3`, 2026-12-10) runs original Forge 1.20.1 TC addon jars on 1.21.1. The README lists about 70 tested addons: Tinkers' Levelling Addon 1.5.0, Tinkers' Things 1.3.4, Tinkers' Thinking 0.2.4, TCIntegrations 2.0.26.0, Tinkers' Advanced, Epic Fight, Iron's Spells, Create (Engineers' Materials, Tinkers' Gears), Mekanism/AE parts, Tinkers' Jewelry, Tinkers' Katanas, etc. Some addons run singleplayer only (EsotericismTinker, Dream Tinker, MantleJS, Tinker's Newlife); a crashing addon is auto-quarantined [measured, README on that branch]. "Least stable version, back up worlds." This makes the 1.21.1 addon gap smaller but puts the pack on an alpha channel [measured].

## 4. Apotheosis

Modrinth versions [measured, API]:

| MC | Apotheosis | Apothic Attributes | Apothic Enchanting | Apothic Spawners |
|---|---|---|---|---|
| 1.20.1 (forge) | 7.4.8 (2026-06-19), includes enchanting and spawner modules | 1.3.7 (2026-06-19) | n/a (inside Apotheosis) | n/a (inside) |
| 1.21.1 (neoforge) | 8.9.0 (2026-09-27) | 2.11.0 (2026-09-29) | 1.6.4 (2026-10-08) | 1.4.0 (2026-07-20) |
| 26.1.2 (neoforge) | 9.1.0 (2026-10-04) | 3.1.0 (2026-10-06) | 2.1.0 (2026-10-06) | 2.0.1 (2026-07-28) |

All three lines are maintained; 1.20.1 is a single mod, 1.21+ is the split described in the question.

### Compat with Tinkers

No official page from Apotheosis or SlimeKnights documents the pairing; compat is community-built [measured: searched both repos].

- **Enchantments:** TC tools use modifiers, not enchantments. TC ships `data/tconstruct/tinkering/enchantments_to_modifiers.json` mapping vanilla enchantments to modifiers (Fortune to Luck, Efficiency to Haste, Fire Aspect to Fiery, etc.) plus tag-based "modifier-like" enchantments [measured, 1.20.1 branch]. Apothic Enchanting's extra enchantments are not in that map by default.
  - 1.20.1: **Tinkers With Enchants** (Forge, TC 3.9+, Mantle 1.11+) unblocks enchanting on Tinkers items; README lists Apotheosis as "Full support" incl. Endless Quiver, Crescendo of Bolts, Life Mending, Capturing; protection enchants take the higher value, not additive [measured, GitHub README]. **Tinkers' Enchantment & Modification** adds an Enchanting Assembly Table and disables default enchanting [unverified, search snippet].
  - 1.21.1: community bridge in the exilecraft modpack (PR #148, merged 2026-11-29 into a branch, source branch deleted 2026-12-11): merges Apothic Enchanting enchantments into TC's enchantment-to-modifier map; maps every TC tool/armor item to an Apotheosis loot category via a mixin on `LootCategory.forItem`; 25 affix loot entries for Tinkers gear; Tinkers' `socket` modifier becomes Apotheosis sockets; rarity becomes a slot-carrying modifier. Stack: Neo Tinkers 3.12.1-v1.33, Apotheosis 8.9.0, Apothic Enchanting/Attributes. The author only ran a dev server, no client test [measured, [PR](https://github.com/cybersicilian/friendsgiving-mc-27/pull/148)]. Reveals a real hazard: Apotheosis resolves loot categories before NeoForge attaches item data maps, so a pure datapack override is too late.
  - 26.1.2: Tinker's Continuum states a built-in "TCon tool enchant/modifier bridge, loot category mapping, post-cap handling, recipe/tooltip cleanup" for Apotheosis / Apothic Enchanting [measured, Modrinth page; not tested by me].
- **Affixes and gem sockets on Tinkers gear:** "Deadly's Tinker x Apotheosis compatibility pack", a datapack for 1.20.1 (v1.0, 2026-06-27, 435 downloads) that makes tinker tools, armor, jewelry and weapons accept affixes and sockets; lists many addons it covers [measured, CurseForge page]. No equivalent datapack found for 1.21.1 other than the exilecraft bridge above.
- **Known conflicts:**
  - Apotheosis durability affixes: TC maintainer KnightMiner declined hardcoding support ("not practical", issue [#5690](https://github.com/SlimeKnights/TinkersConstruct/issues/5690), closed 2026-06-24); suggests an addon with a modifier calling the hooks [measured].
  - Older: Apotheosis issues #831 (on-hit with Tinkers, 2023) and #674 (affix info not shown, 2022) are closed; the owner said in 2022 that special support existed in a dev instance and Tinkers 3.5.x+ fixed it [measured, issue threads].
  - Apotheosis 1.20.1 enchanting table / bookshelf bug #1643 (2025-09) closed, unrelated to Tinkers [measured].
  - Neo Tinkers' repo has 0 open issues and no Apotheosis-related search hit [measured].
- **How packs handle it:** treat Apotheosis as the loot/enchant layer for vanilla gear and make Tinkers gear a separate, crafted lane (exilecraft turns off Apotheosis' own vanilla/Twilight affix entries "the gear rule" and routes Tinkers gear through the bridge). Others use Tinkers With Enchants (1.20.1). [inferred from the two sources above]

## 5. Real packs where Tinkers is central

- **Tinkering Skies** (CurseForge, JosephBashful, Forge 1.20.1, beta 0.1.0-beta.6, updated 2026-12-06, 47 downloads): floating-island skyblock; TC is "the main source of tools, weapons, and armor"; quest book teaches sieving, casting, alloying; metal processing routed through the foundry via custom recipes; "Fast Tinkers' Start" (melter + casting kit) vs "Classic Skyblock"; Ex Deorum, Mystical Agriculture, AE2, Twilight Forest; 12 island types and a Bazaar [measured, [page](https://www.curseforge.com/minecraft/modpacks/tinkering-skies)]. The closest model for this pack, but tiny.
- **NFINIT Skyblock** (1.12.2): tool progression starts with TC; all tool materials of other mods are made available through the smeltery; quest book [unverified, search snippet only].
- **Tinkers' Skyblock** (mod, 1.12.2, last file 2018-12-16): starter tools with infinite durability (cobble pickaxe, lumberaxe, scythe, frying pan) to skip early grind [measured, CurseForge page]. Only an idea source; the official `TinkerSkyblock` repo is dead since 2022-01-31 [measured].
- **Tinkers' Construct Pack** (Modrinth, 1.18.2/1.20.1, TC + Create + Farmer's Delight + Supplementaries, 32k downloads, last update ~2025-06): a plain mix, no documented gating [measured].
- **Skyblock + Create Overhaul** (built on TC per its listing) [unverified].
- **exilecraft (friendsgiving-mc-27)**: 1.21.1 NeoForge pack with Neo Tinkers' + Apotheosis 8.9.0 + a custom `exile-tinkers` module (custom materials from Frontier ingots, new spear/warhammer, wings re-recipied, a "Foundry breaker" tag). Not a skyblock, but the only public 1.21.1 example of Tinkers + Apotheosis as one design [measured, PR].
- Tooling for gating: KubeJS Tinkers Construct and TinkerJS Kubestruct (CurseForge, 1.20.1-era) let scripts edit casting and TC recipes; TC materials/modifiers are datapack JSON, so the lowest customization rung covers most of it [measured via search listing; versions not checked]. MantleJS (alpha) is listed as working on Neo Tinkers' singleplayer only.

## 6. Conclusion

**Comparison**

| | Forge 1.20.1 | NeoForge 1.21.1 | NeoForge 26.1.2 |
|---|---|---|---|
| TC build | Official 3.12.1.231, updated 2026-12 | Neo Tinkers' v40 (unofficial 1:1, MIT) | Tinker's Continuum 3.12.7 (unofficial, core only) |
| Armor | built in (plate, travelers, slimesuit) | built in via port | likely built in [unverified] |
| Addons | ~dozens maintained natively | ~70 via alpha bridge; few native | almost none |
| Apotheosis | 7.4.8 monolith + Tinkers With Enchants + affix datapack | 8.9.0 split + custom bridge (exilecraft, untested in client) | 9.1.0 + Continuum's built-in bridge |
| Skyblock base mods | Ex Deorum 1.53, Create 6.0.8, Mekanism 10.4 | Ex Deorum 3.12, Create 6.0.10, Mekanism 10.7 | Ex Deorum 4.0; Create and Mekanism absent per project notes |
| Future | LTS, no new features, still patched | official TC for 1.21.1 planned after Mantle 1.21 | far from official |

**Recommendation.** For a pack where Tinkers is the star, **Forge 1.20.1** gives the only official, maintained TC with its entire addon ecosystem (levelling, Things, Integrations and Tweaks, TiCEX) and a working Apotheosis bridge today (Tinkers With Enchants + datapack). Costs: Forge-only (Apotheosis 7.4.8 is not published for NeoForge 1.20.1), Apotheosis stays on the older 7.x line, and the mod ecosystem stops growing; and the project status already notes 1.21.1 gets fewer new mods through 2027.

**If the 1.21.1 NeoForge default is kept**, it is workable: Neo Tinkers' v40 is stable-tagged, nearly daily updated, and the ported TC includes armor; Apotheosis 8.9.0 and Apothic Enchanting are current, and the exilecraft bridge shows the integration path (custom data + one mixin). Costs: unofficial port, we write and test the Apotheosis bridge ourselves, addons rely on the alpha bridge or stay out, and any upstream 1.21.1 release may force a swap (the port says worlds can move to official later, but it is not guaranteed).

**NeoForge 26.1.2** is not recommended: Continuum is core-only, Create/Mekanism are absent, and Neo Tinkers' targets 26.3/26.4 rather than 26.1.2.

The decision is kitsuneislife's (D-001): pick 1.20.1 if "Tinkers is central and robust" outranks "newest Minecraft"; pick 1.21.1 if the pack must follow modern NeoForge and he accepts maintaining the bridge.

## Dead ends and caveats

- Python and `jq` are not installed on primarina; used PowerShell `Invoke-RestMethod` and `gh api` instead.
- No TinkersConstruct `1.21` branch, no official 1.21/26.x release anywhere (GitHub, Modrinth). The FAQ is undated.
- Neo Tinkers' is not on Modrinth; the Moddex listings were my only independent view of CurseForge since CurseForge itself returned data only for some pages; modpackindex.com returned HTTP 403.
- No source found for Construct's Armory on 1.20.1/1.21.1, nor for "slimesuit/plate on 26.1.2" (inferred).
- Search found no official statement on Apotheosis-Tinkers conflicts; only issue threads and community bridges.
- Did not verify: NFINIT Skyblock and Skyblock+Create Overhaul internals, Modern Foundry details, KubeJS Tinkers versions, Tinkers' Enchantment & Modification behaviour, any client-side test of the exilecraft bridge.

## Sources

- Modrinth API, Tinkers' Construct versions (2026-12-12): https://api.modrinth.com/v2/project/tinkers-construct/version
- Modrinth API, Mantle versions (2026-12-12): https://api.modrinth.com/v2/project/mantle/version
- GitHub SlimeKnights/TinkersConstruct (branches, releases, 1.20.1 source): https://github.com/SlimeKnights/TinkersConstruct
- GitHub SlimeKnights/Mantle (1.21 branch, v1.12.35 alpha): https://github.com/SlimeKnights/Mantle
- SlimeKnights FAQ (undated): https://slimeknights.github.io/faq
- Neo Tinkers' (GitHub, README, release v40, experimental branch addon table): https://github.com/vancevoj/neotinkers
- Neo Mantle: https://github.com/vancevoj/neomantle ; Moddex listings: https://moddex.gg/mod/neotinkers , https://moddex.gg/mod/neomantle
- Tinker's Continuum (26.1.2): https://modrinth.com/project/e0tUZE5Y ; Continuum Core: https://modrinth.com/project/8bwIjNTX
- Tinkers Construct (Unofficial port), kipawepro: https://modrinth.com/project/3xgZFdrY ; https://github.com/kipawepro/TinkersConstruct-port-1.21.1
- Forgeweave: https://www.curseforge.com/minecraft/mc-mods/forgeweave
- Modern Foundry: https://modrinth.com/project/modern-foundry (listing only)
- Apotheosis family (Modrinth API): https://api.modrinth.com/v2/project/apotheosis/version , .../apothic-attributes/version , .../apothic-enchanting/version , .../apothic-spawners/version
- Deadly's Tinker x Apotheosis compatibility pack: https://www.curseforge.com/minecraft/data-packs/deadlys-tinker-x-apotheosis-compatibility-pack
- Tinkers With Enchants: https://github.com/Texbio/Tinkers-With-Enchants
- Exilecraft Apotheosis/Tinkers bridge PR: https://github.com/cybersicilian/friendsgiving-mc-27/pull/148
- TC issue 5690 (Apotheosis durability): https://github.com/SlimeKnights/TinkersConstruct/issues/5690 ; Apotheosis issue 674: https://github.com/Shadows-of-Fire/Apotheosis/issues/674
- Tinkers Armor Compat: https://www.curseforge.com/minecraft/mc-mods/tinkers-armor-compat
- Addons (Modrinth/CurseForge): https://modrinth.com/project/tinkers-levelling-addon , https://modrinth.com/project/tinkers-things , https://modrinth.com/project/tinkers-thinking , https://modrinth.com/project/ticex , https://modrinth.com/project/tcintegrations , https://www.curseforge.com/minecraft/mc-mods/tcintegrations
- Packs: https://www.curseforge.com/minecraft/modpacks/tinkering-skies , https://modrinth.com/modpack/tinkers-construct-pack , https://www.curseforge.com/minecraft/mc-mods/tinkers-skyblock
- Skyblock base mods (Modrinth API): ex-deorum, create, mekanism version endpoints.
