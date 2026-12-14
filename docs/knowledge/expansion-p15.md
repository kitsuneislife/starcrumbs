> **Summary.** Proposed charter for P15 "Lairs and Deeps" (2026-12-13, not yet approved): Cataclysm and other mod structures re-evaluated against the Wilds, and the Dungeons hub expanded with Cataclysm themes. It follows P14, which gave every boss a gate or a call (D-340 to D-353). The evidence is the [structure research map](research/notes/2026-12-13-wilds-structures-dungeons.md). Phases have gates; nothing here is built yet.

# P15 Lairs and Deeps: proposed charter

## kitsuneislife's brief (2026-12-13, through the main session)
- Most mobs and structures were switched off (D-065 to D-068) before the Wilds existed. Re-evaluate every "off because nothing fits a sky island" call against the Wilds: biome spawns, mod structures on Wilds islands, bosses in their own lairs there.
- The Dungeons system feels thin. Expand it mainly with L_Ender's Cataclysm structures and bosses, tied to Dungeon keys, Bestiary pages, act progression and the loot audit, with griefing contained. Also look at Moog's End Structures, YUNG's, Iron's Spells and IDAS / Integrated Villages.

## What P14 already settled
- Spawns: Friends & Foes, Mowzie's and Quark wildlife in the Wilds (D-348, D-349 and D-354), and mutants in the Wilds (D-353). What stays off and why is D-351.
- Bosses: every Cataclysm overworld boss has a gateway trial, with Scylla, the Remnant, Maledictus, the Leviathan and the Harbinger. The Nether lairs (Burning Arena, Soul Black Smith, Iron's Citadel) and the End's Ruined Citadel are live. P15 adds places to visit, not new boss homes.

## Findings that shape the plan
- **The Wilds have no floor and no sea** [measured]. Island tops sit at y 110 to 157. Undersides hang 60 to 160 blocks lower. The biomes are land biomes with enclosed ponds only.
- **Cataclysm overworld structures cannot land there as shipped** [measured, inferred]:
  - The Acropolis and the Sunken City need an ocean.
  - The Ancient Factory sits at y -30, and its biome tag would match every void column (the void biome counts as `#forge:is_underground`).
  - The Cursed Pyramid (desert) and the Frosted Prison (snowy plains) are surface builds on biomes the Wilds have. They have no `min_y_allowed` guard, so about a third of their starts would land in the void, as the Integrated structures did before D-295.
- **Dimensional Dungeons is underused** [measured]. 3 of 99 theme slots are used. Enemy sets take any entity id. Loot is already per act (D-017, D-075) and per player (Lootr). Rooms are NBT templates listed in its config. Whether it loads rooms from a datapack, outside its jar, is [unverified].
- **Moog's End Structures' mega-ship loot has no pack override** [measured]. It holds nether stars, netherite, a dragon head and shulker boxes, so it needs the Act 6 audit before many players reach the End.

## Phases
| Phase | Tasks | Gate |
|---|---|---|
| A, spikes (1 day) | **S1** Does Dimensional Dungeons load a room NBT and a theme from `kubejs/data`? Test one copied room. **S2** Can a Cataclysm structure be wrapped as `integrated_api:generic_structure` (with `min_y_allowed`), or given a void-start guard through a structure-set or biome-tag trick? Test the Frosted Prison on a Wilds snowy island with `/locate` and `/archipelago structures`. **S3** Re-judge Integrated Catalcysm, which D-267 dropped because it brought back Cataclysm gear. P14 now removes that gear by output (D-340) and Wilds loot runs through the per-act swap. Check whether its structures still break acts with those two in place and whether they land on islands without void starts. It is a candidate only, under the depth-before-breadth rule. | A written result for each spike in the research note. kitsuneislife picks the route for B and C. |
| B, Wilds lairs | **L1** Frosted Prison and Cursed Pyramid on large Wilds islands, if S2 works. Their chests go through the Wilds swap (D-275), so loot pays the opener's act. Their ritual altars stay inert until the act opens (Act V for the Remnant, Act VI for Maledictus), checked by KubeJS on the altar's use. Griefing is already off (D-346). **L2** Guides point at them: a structure tag added to `#starcrumbs:wilds/dungeons` (D-277). **L3** Bestiary and Wilds chapter pages, and an album sticker. | Smoke, audit 0 skips, `/wilds selftest`, no structure start below y 40 across 200 locates, screenshots on a fresh world. |
| C, Cataclysm deeps | **D1** Four Dimensional Dungeons themes, if S1 works: Sunken Halls (deeplings, coral golems), Cursed Sands (koboletons, kobolediators, wadjets), Frosted Prison (draugr, ice spiders), Ancient Factory (watchers, prowlers). Each has rooms built from the Cataclysm pieces and an enemy set. Each final room holds a boss-pearl pedestal or an altar that opens the matching P14 trial inside the dungeon. **D2** Keys: one theme key per act (4, 5, 5, 6) in the `dungeons` chapter, with Market repeats, as for the Burning theme. **D3** Loot tables per theme within the act's items, `/dungeons selftest` extended, Lootr per player. | Smoke with `-Tests`, audit 0 skips, the dungeons selftest rolling each table 200 times, a client run through each theme. |
| D, the rest | **R1** Override Moog's mega-ship loot to Act 6 items. **R2** Re-judge the cut IDAS buildings (haunted manor, labyrinth, desert pyramid, Tinkers citadel) with retiered loot and a spawner count limit. **R3** Iron's mountain tower and mangrove hut on small Wilds islands; they are small and guard well. | Audit 0 skips, `/wilds selftest`, the album and docs updated. |

## Decisions kitsuneislife should make before B and C
1. Lairs and gates for the same boss: keep both (a gate to repeat, a lair to discover), or let the lair replace the gate? Recommendation: keep both. The lair's altar is the first fight; the gate is the repeat.
2. If S1 fails, the deeps could be gateway chains instead (three gates in a row with a key at the end). That is less of a place, but it ships. Recommendation: decide after S1.
3. Whether D-267 may be reopened for Integrated Catalcysm if S3 finds it clean.

## Out of scope
- New boss homes. P14 covers them.
- Structures for the Commons ring. It stays empty (D-257).
