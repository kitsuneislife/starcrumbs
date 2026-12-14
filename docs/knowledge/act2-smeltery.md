> **Summary.** Act 2 "Smeltery" as built (2026-12-12): metal comes from monsters melted in the smeltery, gold comes with summer storms, and Create automates the Act 1 hand steps. Covers the metal loop, the Create entry, the Nether seal, the quest chapters and the act gate. Checked by the server smoke test, the progression audit and console tests; not yet playtested by kitsuneislife [unverified in game].

# Act 2 "Smeltery" (as built)

## Theme: metal from monsters
The island has no ores. The smeltery melts living mobs that stand in or fall onto it (Tinkers entity melting, about 10 mb per 4 damage) [Tinkers defaults, read in the dump]. A mob farm platform above an open-top smeltery is the first build of the act.

| Mob | Melts into | How the island gets it |
|---|---|---|
| Zombie, husk | molten iron | night spawns on the island (plains) |
| Drowned | molten copper | a zombie kept under water for about 30 s converts (vanilla) |
| Zombified piglin | molten gold | lightning hits a pig; needs a thunderstorm and a copper lightning rod |
| Witch | molten emerald | night spawns; emeralds are the act 2 trade good |
| Skeleton, spider, creeper, enderman | milk, venom, glass, liquid ender | night spawns; listed in the Bestiary |

- **Iron** is steady: any dark platform makes zombies.
- **Copper** asks for a water trap: zombies drop into a water column, become drowned, then fall into the smeltery.
- **Gold** is scarce on purpose. Summer is the storm season (`config/sereneseasons/seasons.toml`: summer rain up to 48000 ticks, thunder 6000 to 24000 ticks), winter has no thunder. A lightning rod over a pig pen turns pigs into zombified piglins. The quest *Storm Chaser* gives two pig spawn eggs and carrots to start the pen. Tested: a lightning bolt on a pig at difficulty normal makes a zombified piglin [measured, `tools/tests/act2.txt`].
- **Rose gold** (copper + gold alloy) and **emerald** therefore open in act 2 (they were planned for acts 3 and 4).

## Create enters (6.0.8)
Create is the tech spine from here on (D-008). In act 2 the player reaches andesite alloy, shafts, cogwheels, water wheels, the mechanical press, mixer, encased fan, millstone and mechanical pump, plus iron sheets [audit, measured]. Brass, the crushing wheel and the mechanical crafter wait for zinc (act 3); the blaze burner waits for blazes (act 4).

Gaps closed in `kubejs/server_scripts/act2_smeltery.js`:
- **Andesite** is crafted from cobblestone and gravel (the mixer gives 2). The island has no andesite, and andesite alloy needs it.
- **Belts** are made from leather and string; vanilla Create uses dried kelp, which a plains island never sees.
- **Bulk washing** with the encased fan turns dirt into mud; the mixer turns mud and sand into clay, and clay, sand and gravel into Tinkers grout. This automates the Act 1 hand steps.
- **Gravel washing** gives only flint (25%). Create's default also gives iron nuggets, which would be a sieve and would skip the monster loop.
- **Slime balls** from dough and lime dye are removed: endless slime in act 2 would skip Act 3's slime islands.

## The Nether stays sealed
Iron means flint and steel, so an obsidian frame could open the Nether two acts early. `kubejs/startup_scripts/nether_seal.js` cancels the portal unless a player within 8 blocks has the KubeJS stage `nether`; others see "The portal will not take. The Nether stays sealed until Act III." The stage will be granted by the Act 3 gate quest. Admin fallback: `/kubejs stages add <player> nether`. Tested: a lit frame with no staged player makes no portal [measured, `tools/tests/act2.txt`]. Not tested: the allow branch, which needs a real player with the stage.

## Quests
Generated from `tools/quests/act2_smeltery.jsonc` and `tools/quests/bestiary.jsonc` by `tools/build-quests.ps1` (4 chapters, 59 quests in total) [measured].

- **Act II · Smeltery** ("Turn monsters into metal"), main path: *The Hungry Smeltery* → *Lights Out* (10 zombies) → *Iron from Flesh* (18 iron, rewards an ingot cast) → *Casting in Sand* → *Suit Up* (plate chestplate); *Sunken Copper* (16 copper, rewards a plate cast) → *Storm Chaser* (lightning rod) → *Gold Rush* (4 gold); *Gears and Grit* (16 andesite alloy, rewards goggles and a wrench) → *Water Power* → press, fan, mixer → pump.
- Optional: rose gold, obsidian, witch hunt (emeralds), a zombie head from a charged creeper, belts, millstone.
- **Gate *Foundry*** (team goal, ends act 2): needs the pump, the mixer and the plate armor. It hints that the Nether is sealed and that "something sticky" comes first (Act 3 slime).
- **Bestiary** (hub chapter, opens with act 2): one kill quest per farm mob, each saying what the mob melts into, with small rewards.

## Act gate
P3 gate: a first Create machine feeds the smeltery, and the progression audit shows 0 skips up to act 2 [audit measured 2026-12-12; game unverified].

## How it was checked
- `pwsh tools/smoke-server.ps1 -Dump -Tests`: Done, 0 crashes, 0 ERROR lines, KubeJS scripts load with 0 errors, both console tests pass [measured].
- `pwsh tools/audit/audit.ps1`: 0 skips up to act 2; the 5 left are the known act 4/5 split [measured].
- Not checked: mob melting rates in a real smeltery, drowned conversion inside a farm, client visuals.

## Expansion (P9, L6)
Island life for act 2 and the Co-op hub (2026-12-12). Decisions D-055 to D-062; research map in [the L6 notes](research/notes/2026-12-12-p9-l6-act2-island-life.md); co-op details in [hub-coop.md](hub-coop.md).

| Mod | Version | Role in act 2 | Configured |
|---|---|---|---|
| Waystones | 14.1.21 | travel between islands; sharestones link friends | warp stone and warp dust without amethyst; no wild or village waystones; no dimensional warp (`config/waystones-common.toml`) |
| Sophisticated Backpacks + Core | 3.26.27 / 1.5.47 | copper, iron, gold backpacks follow the act metals | mobs never spawn wearing backpacks (`defaultconfigs/sophisticatedbackpacks-server.toml`) |
| Tinkers' Levelling Addon | 1.5.0 | tools and armor that level with use | Improvable from 2 emeralds and 2 rose gold; level 6, base 400 XP, level 2 refunds the ability slot, no PvP XP (`defaultconfigs/tinkerslevellingaddon-server.toml`) |
| Create: Connected | 1.2.4 | gearboxes, clutches, brakes, crank wheels, item silo | control chip without its nether quartz salvage |
| Jade Addons | 5.5.1 | Jade tooltips for the new blocks | defaults |

Scripts: `kubejs/server_scripts/act2_island_life.js` (the recipes above and the season loop), `kubejs/startup_scripts/coop_events.js`, `kubejs/server_scripts/coop_hub.js`. Script text in `tools/strings.d/l6.jsonc`; audit additions in `tools/audit/progression.d/l6.jsonc`.

**Season loop.** Every 100 ticks the loop reads the Serene Seasons sub-season and writes it (and the number of summers so far) to the `starcrumbs_l6` scoreboard. Late autumn grants `act2_frost`; each summer opens `act2_summer_rush` once per island, and the Summer Rush reward runs `/act2 rush_claim <player>` to close it for that island until the next summer. Chat notes mark early summer, late autumn and early winter.

**New Act II quests** (all optional): *Pack Mule* (iron backpack), *Tools That Grow* (Improvable), *Gearbox Tricks* (six-way gearbox), and the season row at y -5: *Winter Freezes the Pit*, *Summer Rush* (repeatable, 16 gold consumed), *Before the Frost*. *Storm Chaser* now points at the Co-op Storm Night, and *Rose Gold* at Tools That Grow. The Bestiary gains a trophy wall (skeleton, creeper, then all three heads), and the new Co-op chapter has 11 quests.

**Checked** on the branch merged with main (L5, L8, L10), 2026-12-12: `build-quests` 14 chapters, 293 quests; `smoke-server -Fresh -Dump -Tests` Done, 0 crashes, 0 ERROR lines, 82 of 82 console tests pass (5 new in act2.txt); audit 0 skips, 0 late, 0 unmapped types [measured]. Not checked: the visit, storm-night and together stages with real players; TLA levelling in play; whether winter actually freezes the island pit; backpack and waystone screens on a client [unverified in game].

## Expansion (P10, L12)
Early automation, 2026-12-12: Create feeds Tinkers and Tinkers feeds Create, an act 2 event that only a machine can win, and the new Workshop hub. Decisions D-115 to D-122; research map and depth audit in [the L12 notes](research/notes/2026-12-12-p10-l12-act2-automation.md); hub in [hub-workshop.md](hub-workshop.md). No new mod (D-115).

**Chains** (each enforced by a recipe and checked by the audit fragment `tools/audit/progression.d/l12.jsonc`):
- Smeltery molten metal, pumped to a Create spout → Tinkers reinforcements (armor protection, Reinforced). The casting-table recipes are gone (D-116).
- Crafts & Additions rolling mill (copper spool, iron rod) → Tinkers Magnetic modifier, one coil per level (D-117).
- Tinkers cast parts (iron pick head, iron small blade) → Create mechanical drill and saw (D-118).
- Plus: a spout pours andesite alloy from andesite and 10 mb of molten iron (D-119).

**Automation pull.** Protection takes five reinforcements per level, poured one ingot at a time: a belt of patterns under a spout is the only sane way to armor a team. The Workshop's Act II row asks for 256 andesite alloy held, 20 iron reinforcements and an Iron Tide won.

**The Iron Tide** (D-120). Claiming the Act II quest *The Iron Tide* opts a player in (stage `act2_iron_tide`). On every third-quarter (half) moon night (moon phase 2, so day % 8 == 2, day time 13000 to 23000; the full moon belongs to act 3's Slime Moon and the new moon to act 4's Arcane Convergence), every 10 s each opted-in player in the overworld on an island gets a pair of zombies on a dark, valid spot 12 to 40 blocks away (vanilla monster spawn rules; at most 16 tide zombies nearby). A morning chat warning, a rise message and a dawn report of the island's melts frame the night. Monsters killed by smeltery heat or magic during the tide count for the island of the nearest islander within 64 blocks; 32 in one tide grant `act2_tide_rider` (Workshop *Ride the Iron Tide*), and two islanders nearby also earn `coop_tide_watch` (Co-op *Tide Watch*). Scoreboard `starcrumbs_l12`: `#tide` (0 or 1), `#tide_melts` (all melts counted), `#tide_spawned`. Op commands: `/act2 tide start|stop` (force, or return to the moon) and `/act2 tide pulse <pos>`. Zombies only: nothing breaks blocks, so the island guard needs no change.

**Quests.** Act II gains *The Iron Tide* (x 2, y 2.5, after *Lights Out*) and a y 10 row: *Bits from the Smeltery* (drill), *Electromagnet* (copper spool), *The Spout Line* (spout and 32 andesite alloy), *Poured Protection* (5 iron reinforcements). *Foundry* now also needs *The Spout Line* (D-122), and its text describes the spout line. Co-op gains *Tide Watch*; the Workshop chapter has its entry and the Act II row.

**Purpose text.** `kubejs/client_scripts/act2_automation.js` adds a dark aqua "Used for" line and a gray "how it is made now" line (pattern D-106) to reinforcements, patterns, the spout, drill and saw, pick heads and small blades, copper spools and iron rods, the compass (no longer magnetizes) and andesite. Strings in `tools/strings.d/l12.jsonc` (en and pt).

**Checked** on the branch (from main at `9c01a1c`), 2026-12-13: `build-quests` 15 chapters, 359 quests; `smoke-server -Fresh -Dump -Tests` Done, 0 crashes, 0 ERROR lines, 137 of 137 console tests pass (6 new in act2.txt: a forced tide starts, a pulse raises a pack in a dark stone room, a smeltery-heat kill is counted, the tide ends by day, it rises on a third-quarter night and not on the full moon); audit 0 skips, 0 late, 0 unmapped types, with the drill, saw, five reinforcements, copper spool, iron rod and Magnetic all in act 2 [measured]. The dump shows the drill bit as a `forge:partial_nbt` pick head with `{Material:"tconstruct:iron"}` and the five casting-table reinforcement recipes gone [measured]. Not checked: a natural full-moon tide with players, the 32-melt stages, the tooltips on a client, whether a part-builder or cast pick head carries exactly that NBT in play (Tinkers' documented `/give` form) [unverified in game].

## Review (P11, L18)
Playthrough review, 2026-12-13: Tinkers, Create and the mob farm close three more loops, the Iron Tide stays home, three reachable-but-hidden mechanics get optional quests, and the Workshop rows run in act order. Decisions D-174 to D-181; findings table, depth check and dead ends in [the L18 notes](research/notes/2026-12-13-p11-l18-act2-review.md). No new mod (D-174).

**Chains** (recipes in `kubejs/server_scripts/act2_links.js`, guarded by `tools/audit/progression.d/l18.jsonc` and `/act2 selftest`):
- Tinkers iron hammer head → Create mechanical press, so all three machine heads (drill, saw, press) are cast parts (D-175).
- Mob farm rotten flesh, four in a press over a basin → leather for belts, spouts and backpacks (D-176).
- Crafts & Additions copper spool → Sophisticated Backpacks magnet upgrades, in place of lapis (D-177).

**Iron Tide** (D-178). Packs rise, and melts count, only for a player within the home radius of their own island centre (512 blocks until P13; half the island distance, 128, since L25, D-256) (Skyblock Builder `IslandPos.getCenter()`), never at the spawn hub or on a visited island.

**Quests.** Text fixes on *Black Glass* (obsidian reinforcements are blast protection), *Witch Hunt* (what emeralds buy), *Heads Will Roll* (the creeper head is for Channeling), *Under Pressure* (hammer head, rotten flesh to leather; now also needs *Sand Casts*) and *Leather Belts*. New optional quests (D-181): *Bronze Age* (0, -5; 4 bronze ingots from the copper and obsidian alloy; a pick head gold cast), *Call the Lightning* (8, -2.5; Channeling on a fishing rod or javelin hooks storm gold without a rod), *Engineer's Eye* (10, 0; Create goggles on a Tinkers helmet). Co-op gains *Copy That* (D-179); the Workshop rows moved (D-180, [hub-workshop.md](hub-workshop.md)).

**Purpose text.** `kubejs/client_scripts/act2_purpose.js` replaces `act2_automation.js` with the act 1 layout: dark aqua "Used for" lines (reinforcements, patterns, spout, the three machine heads, spool and rod, andesite, rotten flesh, lightning rod, creeper head, bronze, goggles), gray "how it is made now" lines (reinforcements, spout, drill, saw and press, spool and rod, compass, andesite) and JEI pages for mob metal, storm gold and the Iron Tide. Keys `starcrumbs.purpose.act2.*` and `starcrumbs.jei.act2.*` in `tools/strings.d/l18.jsonc`; the old `starcrumbs.l12.tip.*` strings are gone.

**Checked** on the branch (from main at `a50fc04`), 2026-12-13: `build-quests` 15 chapters, 426 quests; `smoke-server -Fresh -Dump -Tests` Done, 0 crashes, 0 ERROR/FATAL lines, 210 of 210 console tests pass (6 new from `/act2 selftest`: hammer-head press, rotten flesh leather, spool magnets, and the bronze, Channeling and goggles recipes present); audit 0 skips, 0 late, 0 unmapped types, with bronze, Channeling, Engineer's Goggles and the magnet upgrade in act 2 [measured]. Not checked: the home range of the tide with real players on several islands, Channeling striking a hooked pig, the tooltips and JEI pages on a client [unverified in game].

## Boss trials (P14)
- The Sun Grove gateway (D-341): umvuthana bands, then Umvuthi; its pearl takes rose gold, gold blocks and sunflowers. Bestiary page at y 27. See [hub-bestiary.md](hub-bestiary.md).
