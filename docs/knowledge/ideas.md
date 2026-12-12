> **Summary.** Design notebook: ideas for mechanics and quests that make the progression fun, kept even before they are built. Each idea names the mechanic, why it is fun, the risk and its status (built, proposed, to test). kitsuneislife asked for these to be written down (2026-12-12). An idea becomes real only through a decision in [decisions.md](decisions.md) and a roadmap task.

# Ideas

Rules for this notebook: one idea per entry, grouped by act; say which mechanic carries it (vanilla, Tinkers, Create, Serene Seasons, KubeJS) and tag feasibility [measured], [inferred] or [unverified]. Move an entry to "Built" once it ships, with a link to where it lives.

## Built
- **Storm gold.** Lightning turns pigs into zombified piglins, which melt into gold; summer is the storm season and winter has no thunder. Gold becomes seasonal treasure instead of a grind. [measured] [act2-smeltery.md](act2-smeltery.md)
- **The drowning pit.** Zombies dropped into water turn into drowned, which melt into copper. One trap teaches mob conversion. [vanilla; not tested in a farm]
- **The sealed Nether.** A lit frame refuses to open and says why, so the act gate reads as story, not as a missing recipe. [measured] D-010
- **Bestiary as a melting codex.** Each mob quest says what the mob melts into, so killing teaches the economy. [built in quests]
- **Hints across acts.** The act 2 gate says "something sticky" comes next, pointing at Act 3 slime without spoiling it.

## Act 2 polish (proposed)
- **Before the frost.** A late-autumn quest: stock gold and food before winter, because storms stop and crops die. Rewards something that helps through winter. Teaches that seasons plan the year. Risk: FTB Quests has no season task, so it would be a KubeJS check or plain wording [unverified].
- **Winter freezes the pit.** In plains, Serene Seasons brings snow and may freeze the water of the drowning pit in winter [inferred, to test]. If it does, make it content: a quest tip to roof the pit or keep it lit, which turns a bug into a lesson.
- **Trophy wall.** Lightning on a creeper makes it charged; a charged creeper's blast makes mobs drop their heads [vanilla]. A Bestiary tier asks for heads, which also decorate the island. Uses the same lightning rod as storm gold.
- **Repeating summer rush.** A repeatable quest each summer ("Gold Rush, year N") with a small reward, so the storm season is an event the team waits for [FTB repeatable quests exist; unverified on 1.20.1].

## Act 3 "Slime & Brass" (proposed)
- **Breaking the seal.** The `nether` stage comes from a crafted item, not a checkbox: a "Nether sigil" made from brass, slime and emerald, used on the obsidian frame (KubeJS item-use event grants the stage to the team and lights the portal). The act ends with a ritual everyone sees.
- **Machines take over the farm.** A Create deployer holding a sword attacks like a player [inferred from Create docs], so act 3 automates the act 2 mob farm. Act 2 by hand, act 3 by machine, as the roadmap principle says.
- **Zinc source**, to choose one:
  1. A zinc-bearing stone on the slime islands, crushed by Create (fits "resources from play"; needs the island template).
  2. Zinc from melting a slime-island mob through a KubeJS entity-melting recipe (fits "metal from monsters").
  3. A Gateway reward (planned in progression.md; arrives later than act 3 wants).
- **Bees for pig iron.** Pig iron needs honey; a bee nest as a quest reward, with flowers from the Seasons & Kitchen hub. Check whether bees slow down in winter [unverified].

## Act 4/5 split (proposed)
- **Blaze gate.** Blazes in the Nether open blazing blood in act 4, which breaks act 5. Options: remove blaze entity melting and get blazing blood from a Gateway wave or a boss; or grant a `blaze` stage at the act 4 gate and have blazes melt into something weaker before it. Decide in P5.

## Act 5 "Blaze" (built in P6, see [act5-blaze.md](act5-blaze.md))
- **Built:** Blood Calls Blood (superheated mixing multiplies blazing blood from lava), Magma Tide (a gateway of magma cubes that may melt in the smeltery), The Ancient Forge (a boss gateway that pays in debris and the netherite template), the Twelve-Eyed Gate (crafted End portal frames, eyes sealed until the act gate), ichor from blood, knightslime before the End, and the emerald Market (D-033).
- **Forge heat as a trophy.** A quest per fuel tier (lava 1000 °C, blood 1500 °C) that shows the smeltery's fuel gauge reading, so the jump in heat is felt.
- **Ignis as a team fight.** A co-op quest that needs one player carrying blood buckets to douse the arena while another fights [unverified that Ignis arenas generate in the Act 4 Nether].
- **Debris leaderboard.** The Ancient Forge could count wins per island on a scoreboard shown at the spawn hub, a friendly race between teams.
- **Blood-fed blaze burners.** A Create filling recipe that superheats a burner with blazing blood instead of blaze cakes, to make the loop fully hands-off.

## Hubs (proposed)
- **Emeralds as the Market.** Witch emeralds pay for a quest-book shop (item tasks that take emeralds, give rare items or dungeon keys). It needs no coin mod and gives the witch farm a purpose. A candidate answer for P3-T6.
- **Bestiary tiers.** 10, 50 and 250 kills per mob, each tier with a better reward, so long-running farms keep paying off.
- **Storm night (co-op).** A team quest that needs one player on the lightning pens and one running the smeltery during the same storm.
