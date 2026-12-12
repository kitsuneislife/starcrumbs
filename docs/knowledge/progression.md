> **Summary.** Draft of the full progression: six acts that follow Tinkers' Construct material tiers (T0–T5), each gated by a magic/tech step and opened up by dungeons, with side hubs for seasons, bestiary, co-op and a coin shop in the quest book. Sieve-free sources come from Tinkers mechanics (mob melting, casting) plus Create and Botania. Status: approved by kitsuneislife (2026-12-12); acts 1 and 2 are built, see [act1-spark.md](act1-spark.md) and [act2-smeltery.md](act2-smeltery.md), which win where they differ from this plan. Unbuilt ideas live in [ideas.md](ideas.md). Evidence: [quests-progression](research/notes/2026-12-12-quests-progression.md), [resources-tinkers-tiers](research/notes/2026-12-12-resources-tinkers-tiers.md).

# Progression (draft)

## Shape
- **Spine:** 6 acts, one per Tinkers tier. An act ends with a **team gate** (a shared goal everyone on the island contributes to); inside an act most quests are **personal**.
- **Hubs:** optional chapters that run in parallel and pay off in every act: Seasons & Kitchen, Bestiary, Dungeons, Market (coin shop), Co-op.
- **Size target:** about 300 quests (similar packs ship 500–850, which reviewers find long) [inferred from the notes].
- **End goal:** a visible finale: each player forges a full T5 Tinkers set (tool + armor with Apotheosis affixes) and the team beats the final boss.
- **Quest mod:** FTB Quests (team progress, stage/loot/command rewards). Quest files are SNBT with random IDs, so the agent generates them from a script instead of hand-writing them.

## Acts

| Act | Tinkers tier | Player fantasy | Key resources and sieve-free source | Unlocks | Gate to next act |
|---|---|---|---|---|---|
| 1 Spark | T0 | Survive on a bare island and build the first part builder | Wood, stone from a cobble generator, bone and string from night mobs; start kit from our own island template | Wood/stone/flint/bone tools, Tinkers book, first farm (seasons matter from day one) | Team builds the first **smeltery** |
| 2 Smeltery | T1 | Turn monsters into metal | **Mob melting**: zombie → iron, drowned (zombies in a water trap) → copper, zombified piglin (lightning on pigs, summer storms) → gold, witch → emerald; obsidian from water + lava; seared bricks from grout | Copper, iron, gold, rose gold, emerald, seared tools; plate armor T1–2; **Create** andesite tier (water wheel, press, mixer, fan, millstone, pump) | First Create machine feeding the smeltery |
| 3 Slime & Brass | T2 | Tame slime and gears | Slime from slime mobs and loot saplings; zinc from a Gateway reward or Ore Excavation vein; leather and honey from animals gear' gear, Slimesuit**; Create brass; **Botania** basics; first **dungeon key** | Team opens the **Nether** portal (the gate quest grants the `nether` stage that unseals portals, D-010) |
| 4 Nether | T3 | Raid a hostile dimension for cobalt | Vanilla Nether (cobalt, quartz, blazes, bastions); Orechid for common metals | Cobalt, amethyst bronze; plate armor in cobalt/slimesteel; **Iron's Spells** + **Construct's Casting**; **Apotheosis** gems and affixes from dungeons; Mystical Agriculture as a multiplier | Team fuels the smeltery with **blazing blood** |
| 5 Blaze | T4 | Master high-heat alloys | Blaze melting for blazing blood; debris by Nether mining or Orechid Ignem; magma cube melting | Manyullyn, hepatizon, queen's slime, knightslime; netherite upgrade; Botania Terra armor bonus; Create precision mechanisms; higher Gateways | Team reaches the **End** |
| 6 End | T5 | Become a legend | Vanilla End: dragon scales, shulker shells, elytra, ender slime | Dragonborn, wings, shulking, unbreakable; max Apotheosis tiers; AE2 storage | **Finale:** final boss + every player's legendary set |

Exploration in each act: Dimensional Dungeons keys come from quest rewards (their recipe is removed), one key tier per act, so dungeons are always the next exciting step; bosses and new mobs (Cataclysm, Mowzie's, Born in Chaos) are spread across the tiers by difficulty.

## Hubs
- **Seasons & Kitchen:** crops per season, preserving food for winter, greenhouse unlock; rewards are food buffs and seeds.
- **Bestiary:** kill or capture each new mob; rewards are melting recipes and loot.
- **Dungeons:** one chapter per key tier with its boss.
- **Market:** coins as quest rewards, spent in a quest-book shop (item tasks) on rare materials, keys and cosmetics. Lightman's Currency only if we later want player trading or a team bank.
- **Co-op:** shared goals that need two players (e.g. one runs the smeltery, one fights).

## Start island (replaces the vanilla-skyblock chest)
A custom Skyblock Builder template: a small island with a tree, a pond, a little dirt and a stone outcrop, plus a starter kit (Tinkers book, a lava bucket, seeds) given on first join. No ice, cactus, melon or obsidian kit.

## New mods implied (all Forge 1.20.1; checked in the notes unless marked)
FTB Quests + FTB Teams + FTB Library + Architectury (CurseForge only), KubeJS, Create 6, Botania, Iron's Spells, Construct's Casting, Tinkers' Integrations and Tweaks, Apotheosis 7 + a Tinkers compat, Dimensional Dungeons + Lootr, Gateways to Eternity, Mystical Agriculture (late, short crop list), AE2 (late), mob/boss mods, a seasons HUD (Stardew HUD or SeasonHud), AStages only if quests alone can't gate a dimension.

## Open decisions and risks
1. **Clay, gravel, sand and renewable lava** in a void world: decided in D-006 (flint stonecutter, mud, dripstone) and automated by Create in act 2 (D-008).
2. **Team sync:** decided in D-005 (a KubeJS bridge mirrors islands into FTB Teams parties) [untested with real players].
3. **Distribution:** FTB mods are CurseForge-only; that pushes D-003 toward CurseForge or private sharing.
4. **Coins:** no currency mod. The Market chapter (act 5, [act5-blaze.md](act5-blaze.md)) sells keys, rare templates and cosmetics for emeralds; emeralds and the wandering trader are the act 2 trade.
5. Nether and End stay vanilla so cobalt, blazes and dragon content exist; slime islands need a spread template [prototype].
