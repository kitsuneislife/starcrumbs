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

**Season loop.** Every 100 ticks the loop reads the Serene Seasons sub-season and writes it (and the number of summers so far) to the `modpack_l6` scoreboard. Late autumn grants `act2_frost`; each summer opens `act2_summer_rush` once per island, and the Summer Rush reward runs `/act2 rush_claim <player>` to close it for that island until the next summer. Chat notes mark early summer, late autumn and early winter.

**New Act II quests** (all optional): *Pack Mule* (iron backpack), *Tools That Grow* (Improvable), *Gearbox Tricks* (six-way gearbox), and the season row at y -5: *Winter Freezes the Pit*, *Summer Rush* (repeatable, 16 gold consumed), *Before the Frost*. *Storm Chaser* now points at the Co-op Storm Night, and *Rose Gold* at Tools That Grow. The Bestiary gains a trophy wall (skeleton, creeper, then all three heads), and the new Co-op chapter has 11 quests.

**Checked** on the branch merged with main (L5, L8, L10), 2026-12-12: `build-quests` 14 chapters, 293 quests; `smoke-server -Fresh -Dump -Tests` Done, 0 crashes, 0 ERROR lines, 82 of 82 console tests pass (5 new in act2.txt); audit 0 skips, 0 late, 0 unmapped types [measured]. Not checked: the visit, storm-night and together stages with real players; TLA levelling in play; whether winter actually freezes the island pit; backpack and waystone screens on a client [unverified in game].
