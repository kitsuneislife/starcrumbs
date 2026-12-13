> **Summary.** Design notebook: ideas for mechanics and quests that make the progression fun, kept even before they are built. Each idea names the mechanic, why it is fun, the risk and its status (built, proposed, to test). kitsuneislife asked for these to be written down (2026-12-12). An idea becomes real only through a decision in [decisions.md](decisions.md) and a roadmap task.

# Ideas

Rules for this notebook: one idea per entry, grouped by act; say which mechanic carries it (vanilla, Tinkers, Create, Serene Seasons, KubeJS) and tag feasibility [measured], [inferred] or [unverified]. Move an entry to "Built" once it ships, with a link to where it lives.

## Built
- **Storm gold.** Lightning turns pigs into zombified piglins, which melt into gold; summer is the storm season and winter has no thunder. Gold becomes seasonal treasure instead of a grind. [measured] [act2-smeltery.md](act2-smeltery.md)
- **The drowning pit.** Zombies dropped into water turn into drowned, which melt into copper. One trap teaches mob conversion. [vanilla; not tested in a farm]
- **The sealed Nether.** A lit frame refuses to open and says why, so the act gate reads as story, not as a missing recipe. [measured] D-010
- **Bestiary as a melting codex.** Each mob quest says what the mob melts into, so killing teaches the economy. [built in quests]
- **Hints across acts.** The act 2 gate says "something sticky" comes next, pointing at Act 3 slime without spoiling it.
- **Breaking the seal.** The `nether` stage comes from a Nether Sigil (brass cast on a rune of summer) used on the obsidian frame; the whole island is unsealed. Built without emerald. [console-tested; frame use needs a playtest] D-015
- **The Freezing Pit.** Zinc from skeletons frozen into strays in powder snow, chosen over the other zinc options (a zinc stone on slime islands, a Gateway reward). [measured conversion] D-013
- **Slime flux.** Brass and pig iron take 25 mb of liquid slime, so the slime meadow always has a job. D-014
- **Machines take over the farm.** An optional Act III quest: a deployer with a sword or crushing wheels run the act 2 mob farm [inferred from Create; quest only]. [act3-slime-brass.md](act3-slime-brass.md)
- **Bees for pig iron.** A quest gives a bee nest and two bee eggs; pig iron needs honey. Bees in winter not checked [unverified].

## Act 2 polish (proposed)
- **Before the frost.** A late-autumn quest: stock gold and food before winter, because storms stop and crops die. Rewards something that helps through winter. Teaches that seasons plan the year. Risk: FTB Quests has no season task, so it would be a KubeJS check or plain wording [unverified].
- **Winter freezes the pit.** In plains, Serene Seasons brings snow and may freeze the water of the drowning pit in winter [inferred, to test]. If it does, make it content: a quest tip to roof the pit or keep it lit, which turns a bug into a lesson.
- **Trophy wall.** Lightning on a creeper makes it charged; a charged creeper's blast makes mobs drop their heads [vanilla]. A Bestiary tier asks for heads, which also decorate the island. Uses the same lightning rod as storm gold.
- **Repeating summer rush.** A repeatable quest each summer ("Gold Rush, year N") with a small reward, so the storm season is an event the team waits for [FTB repeatable quests exist; unverified on 1.20.1].

## Act 4 "Nether" (built, P5)
The "Act 4/5 split" entry is settled: blazes stay in act 4, blazing blood waits for the blazing heart and the `blaze` stage (D-021, D-022). Details: [act4-nether.md](act4-nether.md).
- **The Nether wakes.** A team ritual: a Wakening Ember used on a fortress blaze spawner grants `blaze` to the whole island, with lightning, a title and a ring of blazes. Rooted in a vanilla spawner and KubeJS stages. [built; ritual unverified in game]
- **Blazing hearts.** After the ritual, the blazes you kill drop hearts that melt into blazing blood; before it, they never do. The fuel of act 5 is earned in act 4. [built; the drop without the stage is measured, the drop with it is unverified in game]
- **The living geode.** Molten quartz poured over smooth basalt casts a budding amethyst: the island grows its own amethyst for amethyst bronze. [built; recipe in the dump, growth is vanilla]
- **Fire in the smeltery.** Blazes melt into molten cinder essence, cast into Iron's cinder essence: the act 2 mob-melting loop now feeds fire magic. [built]
- **Crops that feed the smeltery.** Mystical Agriculture metal essences melt into half an ingot of metal instead of crafting into ingots. [built]
- **Diamonds from cobalt.** Cobalt ore leaves molten diamond in the smeltery; the gem cast quest reward turns the act's mining into diamonds. [Tinkers default, measured in the dump]
- **Boss trophies.** Ignis' ignitium goes into the Wakening Ember instead of a weapon that would outclass Tinkers. [built]
- **To consider:** Ignis re-summoned with burning ashes on its altar as a repeatable team fight [unverified]; a Bestiary tier for Cataclysm bosses.
- **Built in P9 L8:** fortresses rebuilt by YUNG's (blaze spawner kept), Ignis fragments into the Ignis spell book, Create: Wizardry for spell automation, Ignis and Monstrosity rematches as repeatable key quests. See [act4-nether.md](act4-nether.md), "Expansion (P9, L8)".
- **To consider (L8):** a blaze spell book quest row that walks inks, the scroll forge and Create: Wizardry's mana as one automation line; a Blaze Caster that fires a fire spell at a blaze spawner farm.

## Dungeons (built in P9 L8, see [hub-dungeons.md](hub-dungeons.md))
- **Built:** act-bound advanced loot, Artifacts as dungeon curios and mimics, affixed gear as Tinkers salvage, delves that pay the next key, boss rematches.
- **Affixed Tinkers tools as rare loot.** A loot function in a KubeJS loot modifier that builds a random-material Tinkers tool and gives it affixes (the selftest already does both) for the hard advanced chest: a Tinkers reward from a dungeon instead of vanilla gear.
- **Burning dungeon tables.** Theme dungeons use the basic tables; a KubeJS loot modifier keyed on the dungeon's theme could give the act 5 burning theme its own table (L9).
- **Dungeon depth record.** A scoreboard of keys spent per team, shown at the spawn hub.

## Act 5 "Blaze" (built in P6, see [act5-blaze.md](act5-blaze.md))
- **Built:** Blood Calls Blood (superheated mixing multiplies blazing blood from lava), Magma Tide (a gateway of magma cubes that may melt in the smeltery), The Ancient Forge (a boss gateway that pays in debris and the netherite template), the Twelve-Eyed Gate (crafted End portal frames, eyes sealed until the act gate), ichor from blood, knightslime before the End, and the emerald Market (D-033).
- **Forge heat as a trophy.** A quest per fuel tier (lava 1000 °C, blood 1500 °C) that shows the smeltery's fuel gauge reading, so the jump in heat is felt.
- **Ignis as a team fight.** A co-op quest that needs one player carrying blood buckets to douse the arena while another fights [unverified that Ignis arenas generate in the Act 4 Nether].
- **Debris leaderboard.** The Ancient Forge could count wins per island on a scoreboard shown at the spawn hub, a friendly race between teams.
- **Blood-fed blaze burners.** A Create filling recipe that superheats a burner with blazing blood instead of blaze cakes, to make the loop fully hands-off.

## Seasons & Kitchen (built in P9 L5, see [hub-seasons-kitchen.md](hub-seasons-kitchen.md))
- **Built: the Island Almanac.** A KubeJS poll of Serene Seasons turns each season into a title, a stage and a festival; the late-autumn warning is the "Before the frost" idea, made a real quest with crates. [console-tested] D-047
- **Built: festivals once per season.** Four repeatable quests (picnic, barbecue, harvest supper, winter feast) consume seasonal dishes; a wandering trader comes as the guest. [festival flow needs a playtest]
- **Proposed: festival leaderboard.** Count festivals held per island on a scoreboard at the spawn hub, a friendly race like the debris leaderboard. Risk: none known [inferred].
- **Proposed: greenhouse showcase.** A quest that checks a crop growing in winter under glass, through a KubeJS block check near the player. Risk: needs a reliable "crop is fertile" read from Serene Seasons [unverified].
- **Proposed: the fishing derby.** Aquaculture fish weights (off by default) could drive a summer contest between teams. Risk: weights change food values and fish mounts [unverified].
## Hubs (proposed)
- **Emeralds as the Market.** Witch emeralds pay for a quest-book shop (item tasks that take emeralds, give rare items or dungeon keys). It needs no coin mod and gives the witch farm a purpose. A candidate answer for P3-T6.
- **Bestiary tiers.** 10, 50 and 250 kills per mob, each tier with a better reward, so long-running farms keep paying off.
- **Storm night (co-op).** A team quest that needs one player on the lightning pens and one running the smeltery during the same storm.

## Act 6 "End" (built and proposed)
- **Built: Crowning a Legend.** Holding an Unbreakable Tinkers tool or wearing a winged Dragonborn/Shulking set triggers a visual lightning strike, a title and a lore line with the day. See [act6-end.md](act6-end.md).
- **Built: The Fellowship.** The Last Gate refuses to open until every online teammate is crowned and standing near the summoner.
- **Built: The Last Gate.** A six-wave Gateways trial on the home island, one wave per act, ending on the Harbinger.
- **Built: The Chronicle.** The first day of each milestone per team rolls as credits and becomes a written book.
- **Built (P9 L10): Island monument.** On victory, a purpur pillar with a dragon head and a sign naming the team and day rises where the gate stood. See [hub-endgame.md](hub-endgame.md).
- **Built (P9 L10): New Game+ gate.** The Ascension: an endless gate that calls back Ignis, the Netherite Monstrosity and the Harbinger, with team tiers and a public board.
- **Built (P9 L10): Chronicle sharing.** `/act6 chronicle [player]` prints a team's chronicle in chat.
- **Proposed: Ascension seasons.** Reset the board on a date and keep a "hall of seasons" in the chronicle, so long servers stay competitive.
- **Proposed: Monument upgrades.** Each Ascension tier adds a block to the monument (end rod crown, beacon at tier IV).
