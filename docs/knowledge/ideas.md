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

## Act 2 polish (built in P9-L6, see [act2-smeltery.md](act2-smeltery.md#expansion-p9-l6))
- **Before the frost.** Built as a quest gated by the `act2_frost` stage, which a season loop grants in late autumn: hold 8 gold and 16 bread. [built; season loop console-tested] D-061
- **Winter freezes the pit.** Built as a checkmark tip: lanterns (block light 10 or more) or a roof keep the drowning pit liquid. [vanilla rule inferred; the freeze is untested on the island] D-061
- **Trophy wall.** Built in the Bestiary: skeleton and creeper trophies from charged creepers, then a wall of all three heads. [built in quests]
- **Repeating summer rush.** Built: a repeatable quest open once per island per summer (16 gold for xp, rockets and warp scrolls). [season counter console-tested; the claim needs a playtest] D-060
- **Tools that grow.** Tinkers' Levelling Addon's Improvable modifier from two emeralds and two rose gold: tools level to 6 and gain slots. [built; levelling unverified in game] D-056
- **To consider:** a "Gold Rush, year N" title in the claim message; a summer leaderboard of gold per island at the spawn hub.

## Act 2 automation and the Workshop (built in P10-L12, see [act2-smeltery.md](act2-smeltery.md#expansion-p10-l12))
- **Built: the Iron Tide.** Half-moon (third-quarter) zombie packs for islands that call them; the smeltery's melts count per island. [pulse and counter console-tested; a real farm night unverified] D-120
- **Built: Create feeds Tinkers.** Spout-poured reinforcements, an electromagnet Magnetic, drill and saw bits cast in the smeltery. D-116 to D-118
- **To consider: andesite alloy as a Tinkers material.** A datapack material (cheap, light, "machinist" trait that repairs near a running kinetic block) would give the alloy a Tinkers use [needs a client to check renders].
- **To consider: Tinkers' Ponder.** Ponder scenes for the smeltery, once a client session can check it and Create ships a Flywheel that matches its bundled one.
- **To consider: Tinkers' Things.** Shields, the halberd and silky sacks, if Json Things ever reaches Modrinth (D-062, D-115).
- **To consider: a tide leaderboard.** The dawn report already counts melts per island; a text display at the spawn hub like the Debris Board (D-089) would rank the best tide.
- **Built (P11-L18): goggles on helmets.** The optional quest *Engineer's Eye* teaches TCIntegrations' Engineer's Goggles modifier (D-181).

## Act 2 review (built in P11-L18, see [act2-smeltery.md](act2-smeltery.md#review-p11-l18))
- **Built: three machine heads from the smeltery.** The press ram is an iron hammer head, like the drill and saw bits (D-175).
- **Built: the farm feeds leather.** Rotten flesh pressed over a basin; backpack magnets run on the electromagnet's spool (D-176, D-177).
- **Built: storm gold by hook.** Channeling on a fishing rod calls lightning onto a hooked pig (D-181).
- **To consider: a tide totem.** A placed block (or the smeltery controller) that marks a second island area for the Iron Tide, so a farm built away from the island centre still counts. Needs a real-player test of the 512-block range first.

## Act 3 "Slime & Brass" (built in P4, expanded in P9 L7)
See [act3-slime-brass.md](act3-slime-brass.md).
- **Built: Winter visitors.** Iceologers come to the islands only in winter; they melt into powder snow and drop the totem that keys the Frozen Throne. Serene Seasons and a KubeJS spawn check carry it. [console-tested; a real winter night needs a playtest] D-069
- **Built: Boss gates of the brass tier.** The Wrought Chamber (Wroughtnaut, hit it from behind) and the Frozen Throne (strays, then the Frostmaw) are skill checks that pay in brass, iron, blue ice and powder snow, never in gear that beats Tinkers. [gate data loads; fights need a client] D-067
- **Built: Frog mail.** Create 6 packages and frogports carry items between farms; the frogport needs slime. [quests only] D-072
- **Proposed: Frozen pit by design.** A quest that asks for a stray made in a pit where the powder snow came from an iceologer melt, tying the winter visitor to zinc. Risk: no task type sees the source of the snow, so it would be wording only.
- **Proposed: Wroughtnaut duel for two.** A co-op tip or quest: one player draws the axe, the other strikes the back. It needs no code, only a test that the timing works with two players [unverified].

### P10 L13: logistics and trains
- **Built: The Slime Moon.** Every full moon a King Slime rises on each island's slime farm and drops slime crystals; a repeatable quest and a bestiary page. [console-tested; a full moon night needs a playtest] D-130
- **Built: Living-rock rails.** Track needs a livingrock slab and a pig iron nugget, the precision mechanism a manasteel nugget, the runic altar an electron tube. [recipes and audit] D-127 to D-129
- **Built: The Nether Line.** Trains between islands run through the Nether (1024 blocks instead of 8192), with postboxes for parcels; an Act 3 quest and a co-op quest. [quests only; needs a playtest] D-126
- **Proposed: Island timetable board.** A text display at spawn listing each island's stations and their next train, like the Debris Board. Risk: reading Create's train data from KubeJS is undocumented [unverified].
- **Proposed: Slime Moon tiers.** A tougher king (bigger, with ender slimes) once a team grows ender slime grass, so the event grows with the pack; the act of ender slime grass needs checking first [unverified].
- **Proposed: Mana rail.** A Botania spreader burst along the track as a speed boost for trains. Needs a Create API hook; probably an own-mod rung, not KubeJS [inferred].

## Bestiary (hub)
See [hub-bestiary.md](hub-bestiary.md).
- **Built: Kill tiers.** Tier II (50) and tier III (250) for the farm mobs, opening with Act 3 when machines run the farms. Rewards are the mob's own materials, so they never skip an act. [built in quests]
- **Built: Creature pages.** One page per new creature, saying where it lives and what it melts into; act 4 pages wait for the seal. [built in quests]
- **Built: Chemical X at home.** Wild mutants live only in the Nether; brewing Chemical X lets a team pick the place and build the pit before the fight. [inferred from Mutant Monsters; brewing needs a playtest] D-068
- **Proposed: Mutant trophies on the wall.** A quest asking for each mutant's trophy (skull, hammer, shard) as decorations; the endersoul hand is out because it turns into pearls.
- **Proposed: Wildfire crown as a Tinkers rival check.** The Wildfire Crown is a helmet; check in play that it does not outclass act 4 Tinkers armor [unverified].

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

## Act 4 magic as a tech input (P10 L14, see [act4-nether.md](act4-nether.md#expansion-p10-l14))
- **Built:** Botania powder in liquid mana, mithril from the smeltery (cobalt, arcanium, mana) into upgrade orbs, rings and Tinkers parts, dungeon salvage as the key to imperium and supremium essence, the Arcane Convergence on new moons, a mana line in the Workshop.
- **Convergence spells.** During a convergence, spells cast near an arcane anvil could refund mana or roll a bonus scroll quality; needs Iron's cast events, test in play first.
- **Mithril armor set bonus.** A KubeJS check for a full mithril-plated Tinkers armor set that grants a small max-mana bonus: Tinkers armor as the mage's armor.
- **Liquid mana as Botania fuel.** A Create: Wizardry mana-to-Botania-mana bridge (a flower that drinks liquid mana) would close the loop the other way; check for a datapack-only route first.
- **Upgrade orb contract.** A Market contract for attuned upgrade orbs once the mithril line runs.

## Act 4 review (P11 L20, see [act4-nether.md](act4-nether.md#review-p11-l20))
- **Built:** livingrock pedestals, a cobalt reforging table, a mana diamond arcane anvil, quests for writing spells, the arcane anvil and a Tinkers grimoire, JEI pages for the heart, the ember and the convergence.
- **Ember Night (moon phase 6).** A second act 4 event on the waning crescent: blaze spawners on awake islands spawn a "cinder blaze" that melts into twice the cinder essence. Left out (D-200) until the Arcane Convergence is playtested; phase 6 stays free for it.
- **Salvaging table from Tinkers parts** (done in P11-L23, D-226). The salvaging table (`mod_entry_gates.js`) still takes a vanilla iron pickaxe and axe; a Tinkers pick head and small axe head would say "this table takes gear apart" in Tinkers' own words.
- **Botania runes into Iron's runes.** Iron's school runes could take the matching Botania rune (fire, water, earth, air) as their core: two rune systems that would finally meet. Costly (the runic altar per rune), so test in play first.
- **Soulstone with a job.** With mob crops gone, soulstone only builds the awakening altar; soulstone bricks as the casing of a Gateways or Apotheosis block would give the Nether ore a reason to be mined in bulk.
- **Spellblade contract.** A Market contract that buys a Tinkers sword carrying Construct's Casting's spellblade modifier.

## Dungeons (built in P9 L8, see [hub-dungeons.md](hub-dungeons.md))
- **Built:** act-bound advanced loot, Artifacts as dungeon curios and mimics, affixed gear as Tinkers salvage, delves that pay the next key, boss rematches.
- **Affixed Tinkers tools as rare loot.** A loot function in a KubeJS loot modifier that builds a random-material Tinkers tool and gives it affixes (the selftest already does both) for the hard advanced chest: a Tinkers reward from a dungeon instead of vanilla gear.
- **Burning dungeon tables.** Theme dungeons use the basic tables; a KubeJS loot modifier keyed on the dungeon's theme could give the act 5 burning theme its own table (L9).
- **Dungeon depth record.** A scoreboard of keys spent per team, shown at the spawn hub.

## Act 5 "Blaze" (built in P6, see [act5-blaze.md](act5-blaze.md))
- **Built:** Blood Calls Blood (superheated mixing multiplies blazing blood from lava), Magma Tide (a gateway of magma cubes that may melt in the smeltery), The Ancient Forge (a boss gateway that pays in debris and the netherite template), the Twelve-Eyed Gate (crafted End portal frames, eyes sealed until the act gate), ichor from blood, knightslime before the End, and the emerald Market (D-033).
- **Built in P9 (L9):** the Debris Board (Ancient Forge wins per island on a text display above the hub, D-089), blood-fed blaze burners (a straw burner drinking blazing blood runs superheated, D-090), Ignis as the team rematch (D-091), FE power and liquid experience at Act V (D-085, D-088). Details: [act5-blaze.md](act5-blaze.md#expansion-p9-l9).
- **Forge heat as a trophy.** Realised by "White Hot" (the 1500 °C title); a fuel-gauge quest per tier stays open if the jump does not feel big enough in play.
- **Debris Board seasons.** Reset the board each in-game year (Serene Seasons) and give the leading island a banner pattern; needs a playtest of how often teams run the Forge.

## Seasons & Kitchen (built in P9 L5, see [hub-seasons-kitchen.md](hub-seasons-kitchen.md))
- **Built: the Island Almanac.** A KubeJS poll of Serene Seasons turns each season into a title, a stage and a festival; the late-autumn warning is the "Before the frost" idea, made a real quest with crates. [console-tested] D-047
- **Built: festivals once per season.** Four repeatable quests (picnic, barbecue, harvest supper, winter feast) consume seasonal dishes; a wandering trader comes as the guest. [festival flow needs a playtest]
- **Proposed: festival leaderboard.** Count festivals held per island on a scoreboard at the spawn hub, a friendly race like the debris leaderboard. Risk: none known [inferred].
- **Proposed: greenhouse showcase.** A quest that checks a crop growing in winter under glass, through a KubeJS block check near the player. Risk: needs a reliable "crop is fertile" read from Serene Seasons [unverified].
- **Built (P10 L11): straw builds machines.** Canvas sails, a canvas hose and a rope pulley tie the kitchen to Create (D-105); algae composts (D-108). [audit-checked]
- **Proposed: the fishing derby.** Aquaculture fish weights (off by default) could drive a summer contest between teams. Risk: weights change food values and fish mounts [unverified].
## Act 1 purpose (built in P10 L11, see [act1-spark.md](act1-spark.md#expansion-p10-l11))
- **Built: every item says why.** Gold "Act N:" lines on locked items, aqua "Used for:" lines on intermediates, JEI pages for in-world tricks; the pattern every act can copy (D-106). [needs a client launch to see]
- **Built: Starfall.** Clear nights can drop a Fallen Star near a team; it bottles into experience for Tinkers Experienced (D-107). [console-tested]
- **Built (P11 L17): meteor showers.** Built as the Star Shower: on moon phase 1 every team gets three stars, warned in the morning and called at dusk (D-168). Kept to the moon calendar instead of once a season.
- **Built as Wish Night (D-475, [jukebox.md](jukebox.md)): wish on a star.** A fallen star dropped into water on moon phase 3; the answer is a dawn gift, not a buff. The original proposal: right-clicking a fallen star at night grants a short buff tied to the season (spring: Luck, winter: Fire Resistance). Risk: needs a use action on a KubeJS item, untested here [unverified].
- **Proposed: star dust for Tinkers.** Melting a fallen star in the smeltery into a little liquid experience, so a Tinkers player can bottle it by casting. Risk: a melting recipe for a custom item, check the audit fluid mapping [unverified].
- **Proposed: purpose lines for every act.** Copy the D-106 maps for Acts 2 to 6 at the P10 merge, then a `/kubejs` check that every item in the act lists has a line. Risk: string volume [inferred].

## Act 1 review (P11 L17, see [act1-spark.md](act1-spark.md#review-p11-l17))
- **Built: beet sugar, fish-bone handles, the straw kama, the Star Shower** (D-165 to D-168). [console-tested]
- **Proposed: a star almanac page.** The Island Almanac shows the next Star Shower, Iron Tide and Slime Moon dates, so the moon calendar is a thing players plan around. Risk: the Almanac text is server chat today, a book page needs a client check [unverified].
- **Proposed: festival dishes on the slicer line.** A Workshop contract in Act 2 for a crate of beet sugar, so the slicer has a cozy job beside the industrial ones. Risk: contract balance with L12's brickworks [inferred].
- **Proposed: a flint knapping station.** Right-click gravel on a cutting board with a flint to knap a second flint, so flint is never a reroll grind. Risk: may make the gravel trick moot; only if playtests show flint friction [inferred].

## Hubs (proposed)
- **Bestiary tiers.** Built in P9 L7 as 50 and 250 kills per mob: [hub-bestiary.md](hub-bestiary.md).
- **Storm night (co-op).** A team quest that needs one player on the lightning pens and one running the smeltery during the same storm.

## Market
- **Built:** the emerald shop (P3-T6, D-033) and the Island Contracts (P9-L9, D-087): repeatable bulk orders with a one-hour cooldown, fed by task screens. Tables: [hub-market.md](hub-market.md).
- **Contract of the week.** One contract per week pays double; needs a scheduled script that swaps a quest reward, so it waits for playtest data on which contracts teams ignore.
- **Fluid and energy everywhere.** Later acts could add contracts for molten metals (a smeltery drain into the screen) once the fluid task is seen working in a client.

## Act 6 "End" (built and proposed)
- **Built: Crowning a Legend.** Holding an Unbreakable Tinkers tool or wearing a winged Dragonborn/Shulking set triggers a visual lightning strike, a title and a lore line with the day. See [act6-end.md](act6-end.md).
- **Built: The Fellowship.** The Last Gate refuses to open until every online teammate is crowned and standing near the summoner.
- **Built: The Last Gate.** A seven-wave Gateways trial on the home island, one wave per act, ending on the Harbinger (seven since P11 L22).
- **Built: The Chronicle.** The first day of each milestone per team rolls as credits and becomes a written book.
- **Built (P9 L10): Island monument.** On victory, a purpur pillar with a dragon head and a sign naming the team and day rises where the gate stood. See [hub-endgame.md](hub-endgame.md).
- **Built (P9 L10): New Game+ gate.** The Ascension: an endless gate that calls back Ignis, the Netherite Monstrosity and the Harbinger, with team tiers and a public board.
- **Built (P9 L10): Chronicle sharing.** `/act6 chronicle [player]` prints a team's chronicle in chat.
- **Proposed: Ascension seasons.** Reset the board on a date and keep a "hall of seasons" in the chronicle, so long servers stay competitive.
- **Proposed: Monument upgrades.** Each Ascension tier adds a block to the monument (end rod crown, beacon at tier IV).

## Act 6 Draconic (P10 L16, see [act6-end.md](act6-end.md#expansion-p10-l16))
- **Built: The Long Burn.** Hold a draconic reactor hot with two islanders beside it for ten minutes; announced to the server, repeatable, counted per team.
- **Built: Contained meltdown.** The island guard pulls a doomed reactor core out of the world 30 s in; the team loses the core, never the island.
- **Built: Awakened steel and the Chaotic modifier.** Draconic feeds Tinkers: a tier 4 material melted over blazing blood, and a chaos-shard ability.
- **Proposed: Reactor leaderboard.** `/act6 burns` lists teams by Long Burns completed, next to the Ascension board.
- **Proposed: Chaos expedition beacon.** A craftable compass that points to the nearest unbroken chaos island, so new teams do not fly blind to 10,000.
- **Proposed: Overcharge night.** A server-wide event where every running reactor's output doubles for ten minutes, and so does the shield drain.

## Act 6 review (P11 L22, see [act6-end.md](act6-end.md#review-p11-l22))
- **Built: The Forgemaster returns.** The Last Gate's Blaze wave is led by the Act 5 Forgemaster, so every act sends its own monster to the finale.
- **Built: The Dragon's Library.** Botania infuses dragon's breath, opening Apotheosis end shelves and the strongest enchantments for Tinkers tools.
- **Built: Gate milestones in the chronicle.** The Ember and the frame of twelve get their own credit lines.
- **Proposed: Ascension V and beyond.** A stage every ten waves past twenty (`ascended_5` at 30, `ascended_6` at 40) with a trophy block for the monument, so the best teams keep a reason to climb.
- **Proposed: The Harbinger's echo.** After the victory, the Harbinger's music disc plays from the monument once per in-game year, the day the team won.
- **Proposed: Guardian rematch pearl.** A Gateways pearl built from a void eye and a gauntlet that calls the Ender Guardian to the island, for teams that missed the Citadel fight in co-op.

## Co-op (hub chapter, built in P9-L6, see [hub-coop.md](hub-coop.md))
- **Built: Guest and Host.** Visiting another island and being visited grant stages from Skyblock Builder's visit event. [needs two players to verify] D-059
- **Built: Twin Stones.** A pair of same-colored sharestones links two friends' islands for everyone. [Waystones default behaviour] D-055
- **Built: Storm Night.** One islander keeps the pig pen while another stands at the smeltery when lightning makes gold. [conversion hook console-tested; the pair check needs players]
- **Built: Further together.** Two islanders within 32 blocks in the Nether, a pocket dungeon or the End. [needs players]
- **To consider:** a shared tool: a quest for a Tinkers tool that reaches level 6 while used by two players (TLA keeps XP on the tool, so passing it around works) [unverified].

## Draconic in Act 5 (built in P10-L15, see [act5-blaze.md](act5-blaze.md#expansion-p10-l15))
- **Built: Draconium as a Tinkers metal.** Rare Nether dust that only blazing blood melts; tier 4 with Enderference. D-146, D-147
- **Built: The fusion altar as the gate machine.** Injectors drink Crafts & Additions FE; the twelve End portal frames are one 8 M FE craft. D-148, D-149
- **Built: Draconic Comets.** A glowing comet core falls on a woken island some nights and pays draconium dust. D-150
- **To consider: comet showers.** During a Serene Seasons winter, or after an Ancient Forge win, a short window of more frequent comets, announced to the whole server [unverified balance].
- **To consider: a draconium modifier.** Draconium blocks as a Tinkers ability modifier (for example "Dragonsight": glowing on hit) once Act VI decides its own draconic modifiers, so the two lotes do not collide.
- **To consider: fused Tinkers upgrades.** A fusion craft that turns a Tinkers tool with five modifiers into one with an extra slot, paid in FE: the altar becoming Tinkers' late-game workbench.

## Act 5 review (P11-L21, see [act5-blaze.md](act5-blaze.md#review-p11-l21))
- **Built: Comet Night.** Moon phase 7 doubles the comet chance and halves the wait, with one chat line to every Act 5 player. D-208
- **Built: the Market buys what Act 5 automates.** Precision mechanisms and liquid experience by the hour; the Magma Tide pearl and burning ashes for emeralds. D-210
- **Built: Botania pays into Draconic.** A mana diamond in every draconium core, a large connector in every pylon. D-205, D-206
- **To consider: blazewood without bloodshroom.** Steep a stripped log in blazing blood in a heated mixer to get blazewood planks, so the Spectral material exists in a world with no ichor slime island; belongs to the cross-act pass because the material sits between acts [unverified balance].
- **To consider: a comet shower after a Forge win.** An Ancient Forge win makes the next night a Comet Night for that island only, tying the two Act 5 events together; needs playtest data on how often teams run the Forge.
- **To consider: a Conducting arena.** A quest that asks for a kill while on fire with a blazing bone tool, rewarding fire resistance potions, so the blazing bone's trait is felt once on purpose.

## Act 3 review (P11 L19, see [act3-slime-brass.md](act3-slime-brass.md#review-p11-l19))
- **Built: the sigil on a belt.** The Nether gate is a sequenced assembly of rune, slimesteel and brass. D-184
- **To consider: an Act III capstone page.** A bestiary page (band y 58 to 60) that waits for every Act 3 creature page and the seal, and pays a basic dungeon key or a gate pearl [unverified balance].
- **To consider: a Munchdew slime farm.** Botania's Munchdew eats leaves; a quest pairing it with the slime tree farm (slime leaves into mana) would teach a second generating flower in Act 3 [unverified: whether slime leaves count as leaves for it].
- **To consider: brass funnels and tunnels.** An optional quest after brass casing that teaches filtered funnels and a tunnel splitting a belt, the pieces of Create's second tier no quest shows yet.

## Integration review (P11 L23, see [integration-review.md](integration-review.md))
- **Built:** one purpose script per act (D-224), Botania Act III gear retired (D-225), the salvaging table from Tinkers heads (D-226), the Wither as the Act IV nether star with a bestiary page (D-227), bloodshroom from ichor for blazewood (D-228), hub rows by act (D-229), Ignis and Monstrosity pages (D-230), the blaze pearl and advanced key in the Act IV market row (D-232).
- **To consider: a Gaia ritual quest.** The Gaia Guardian is reachable in Act V (beacon from the Wither's star, pylons, terrasteel) but no quest names it; a Botania page in the Act V row that pays Gaia spirit toward the terrasteel tools would close the Botania line [unverified balance].
- **To consider: a Wither altar contract.** A Market contract that buys a nether star for a fixed emerald price, so a team that fought the Wither can sell the spare to a team that cannot.
- **To consider: a Wither arena in the Nether.** A Dungeons or Bestiary quest that hands a small obsidian arena template, since the Wither breaks every block of a wooden island.
- **To consider: ichor on the Slime Moon.** Ichor melts from ichor slime balls; a Slime Moon variant (phase 0) that also spawns ichor slimes near Act V players would tie the Act III event to the Act V bloodshroom tree [unverified balance].

## Polish (P12)
kitsuneislife wants this kind of detail in every pass (2026-12-13): small custom touches a player notices. Built: the sky as the moon calendar, the act planets, the corner HUD, event title cards and countdown, festival pennant, island birthdays ([polish-p12.md](polish-p12.md)). Proposed:
- **The little star (Estrelinha), a mascot and the pack's mark.** Drawn and ready, not shown anywhere yet (2026-12-13): `textures/font/star.png` (U+E001) and `star_face.png` (U+E002, two eyes and pink cheeks), 11x11 glyphs, mirror-symmetric (a 9 px hand-drawn fill lit along its top edges and shaded along its bottom edges, so neither side leans) of the font `starcrumbs:hud`, usable in any text component (`{"text":"","font":"starcrumbs:hud","color":"#ffffff"}`) and as a Painter texture. The idea: a star fell in the first Star Shower and stayed with the island. She is the pack's voice and its reward. Full study: [little-star.md](little-star.md) (D-241).
  - **Her voice.** Every line the pack itself says to the player (Almanac, tips, the birthday gift, act calls, quest descriptions in the narrator's voice) starts with her face, so the player learns "the star is talking". One look, one voice, instead of a mix of plain chat lines.
  - **Gold stars, a sticker book.** Cozy deeds that no quest counts (a festival held, an island birthday, a Star Shower watched to the end, a first harvest of each crop, a Market sale streak) each give a gold star, kept per team. The HUD could show the count next to the coin, and a page of the quest book shows the sticker book with the stars earned and the empty slots.
  - **Small reuses.** Before the event name on a title card; on the countdown when the event is tomorrow; in the Star Shower title; on tooltips of the pack's own rare items; on the pennant once the festival is held (the flag gets a star); in the toast of a finished act; on the title screen splash.
  - Sizes: the glyph sits 2 px above the text line and 2 below the baseline, so it reads as an icon beside text; at 2x it fits the 24 px icon slot of the sky window.
- **Title-screen panorama of our sky.** Six panorama shots of an island under the GoG sky replace `textures/gui/title/background/panorama_*.png` [inferred; needs a client].
- **Comet streak on Comet Night.** A particle trail crossing the sky every few minutes during phase 7, from the server [inferred].
- **Season card.** The first morning of a season shows its name and what grows now, with the season icon art [inferred].
- **Coin pop.** When the emerald count rises, a small green `+5` beside the coin floats up and fades over a second or two (one Painter text object, removed after) [inferred].
- **Good morning card.** Waking from a bed shows "Good morning! Summer, day 4" and, if tonight has an event, its name in its colour [inferred].
- **Our splash texts.** The yellow title-screen splashes become pack jokes in English and Portuguese ("Now with 100% fewer sieves!"), a resource-pack `texts/splashes.txt` [inferred].
- **Dawn and dusk sounds.** A soft chime when the sun rises and a far-off owl as night falls, quieter than a note block, from the server at fixed ticks [inferred].
- **Weather in the window.** Rainbow over the window after rain ends (Botania draws the sky rainbow already); fog tint on misty mornings [inferred].
- **Our minimap frame.** Redraw Xaero's circle frame strip (`assets/xaerobetterpvp/gui/minimap_frame.png`, rows 210 to 221) in the sky window's slate rim and soft bezel, with the frame colour set to white so it is not tinted, so the two round corners match exactly (D-370 uses the nearest of Xaero's 16 tints, black) [inferred; needs a client].

## The Archipelago (proposed 2026-12-13, D-242)
- **Neighbours, then the Wilds.** Own islands about 256 blocks apart around the hub, so friends see each other and bridge or train across; past about 1000 blocks, wild floating islands with Integrated villages and dungeons whose loot pays sideways (more of the current act, decor, seeds, relics for the Market, stickers), never ahead. Full plan: [world-archipelago.md](world-archipelago.md). [inferred, needs a terrain prototype]

## P13 L24 (terrain, see [world-terrain.md](world-terrain.md))
- **Rainbow over the falls.** A faint rainbow particle arc where a sky spring's waterfall catches the sun, client side (L28) [inferred]. Dropped by D-314: no sky springs.
- **Sky whales over the void.** A rare, harmless creature drifting through Open Sky between the Commons and the Wilds, so the empty disc feels alive; Open Sky has no spawns today [inferred].
- **Island names.** A title card with a generated name ("Maple Reach", "Bayou Drift") the first time a player lands on a wild island, from its biome and size [inferred].
- **Season-tinted islands.** Serene Seasons already tints foliage; autumn on the maple and magnolia islands could be the screenshot moment of the pack [inferred].
- **Underside gardens.** Glow lichen, hanging roots and spore blossoms on island undersides, as a feature on `#starcrumbs:wilds`, so looking up from a bridge is pretty too [inferred].
- **Wind lanes.** Elytra or glider boosts along steady winds between big islands, marked by drifting particles [unverified: needs a mod or KubeJS physics].
## P13 L25 (the Commons, see [world-commons.md](world-commons.md))
- **Commons lighthouse.** A beacon-like lamp on each island's highest block that neighbours see at night as a coloured dot, coloured by the island's banner [inferred].
- **Housewarming basket.** The first visit to a new neighbour's island drops a small basket (bread, seeds, a flower) for the host, once per pair of islands [inferred].
- **Commons mailbox.** A shared Create postbox at the hub that routes parcels to every island's station by name, the town post office of the ring [inferred; needs the train network of D-260].
- **Bridge festival.** One day a season the Almanac calls "Bridge Day": islands linked by a lit bridge get lanterns hung on it and fireworks at its middle [inferred].
- **Tide totem far from the centre.** With a 128-block home radius, an Iron Tide farm must sit near the island; a totem item that moves the tide's centre to where it stands, inside the home cell, would let players lay out bigger farms [inferred].
- **Wilds waystone hunt.** The first wild waystone found by each island names itself after that island ("Oakhaven's Lookout"), so the Wilds map fills with island names [inferred].
## P13 L26
- **Sky dungeons from Dungeons Arise.** Its heavenly challenger, conqueror and rider (y 150) and the small blimp are built for open sky; copied as our own structures with Act 1 spawners and our loot, they would be the Wilds' rare landmarks. Dropped with the mod for now (D-267). [inferred]
- **Act-gated salvage.** A wrench or Create deployer recipe that strips a village fixture (lantern, bell, rails) only after the act its metal belongs to, instead of the finite trickle of D-269. [inferred]
- **Way signs that point home.** A Supplementaries way sign placed on a player island could name the nearest Wilds village, so signposts become the Archipelago's road network. [inferred]
- **Stickers for L27.** First Wilds village visited, boarding an airship, the Tinker's Workshop, the bazaar, a cartographer's map bought, a full trade level with one villager. [inferred]
- **Village festival stalls.** On an Almanac festival day the marketstead's stalls could sell that festival's dish. [inferred]
## P13 L27 (the Wilds loot, see [hub-wilds.md](hub-wilds.md))
- **Built:** per-opener act loot in every wild chest, five relics for a curio dealer, village and dungeon wayfinders and a weathered chart that lead to unseen structures, a Wilds chapter and album page.
- **A relic shelf.** A display block or a Market "museum" quest line that takes one of each relic for good and gives the island a plaque; the collector's version of selling. [inferred]
- **Rumours from the dealer.** The curio dealer sells a "rumour" once a day: a chart to an epic structure (vault, throne, treasure) instead of the nearest landmark. Needs L26's final list for the epic tags. [inferred]
- **A drifting crown hunt.** A seasonal event where one wild island per server holds a guaranteed crown, announced at dusk with a title card; whoever finds it first gets a sticker. [inferred]
- **Weather in the Wilds.** Storms over the far islands make wild chests roll an extra goods pool, so a thunderstorm becomes a reason to fly out. [inferred]
## P13 L28
<!-- L28: ambience ideas (see ambience.md) -->
- **Fireflies follow the season.** Particular reads the biome's base temperature, so plains islands get fireflies on winter nights too. A tiny client KubeJS or own-mod hook could hide them outside summer and late spring, making the first firefly night a seasonal event [inferred, needs a client check of winter nights first].
- **Firefly jar.** Catch fireflies with a glass bottle on summer nights for a soft light block, the cozy deed for the album [inferred; needs a block, lowest rung KubeJS].
- **Birds over plains.** Cosy Critters only puts birds over forest, taiga and jungle; once its config version is known, add `#c:is_plains` so home islands get birds too [inferred].
- **Slime trails on the Slime Moon.** Subtle Effects had slime trail particles; a client particle under slimes during the Slime Moon would tie the event to the ambience without the mod [inferred].
- **Connected paths.** Revisit when Fusion (Forge connected textures) has a path pack, or with our own Fusion-format pack for dirt paths and Create casings [inferred].
- **Our own AmbientSounds region.** AmbientSounds is data-driven: a "void" region under the islands (low wind and distant chimes) and a hub region with market chatter, shipped as a resource pack [inferred, `assets/ambientsounds/basic` format].
- **Season-tuned waterfall mist.** Particular cascades in winter could spray snow-coloured mist; config has only one mist colour today [inferred]. Moot since D-314 (no waterfalls in the Wilds).

## Stepping stones and paths (D-360 to D-362)
- **First Bridge sticker.** A Littlestar album sticker and a quiet line the first time a player stands on a stepping stone reached without flying or an ender pearl (a bridge or a boat-free hop). [inferred]
- **Stone shrines.** A tiny datapack feature on stepping stones only (one lone tree, a broken pillar or a lantern post), placed by a placed feature gated to the stone band, so each stone reads as a waymark from the hub. [inferred]
- **Moog's Paths style per region.** Our own `path_type` of Create casing or andesite for roads near the Commons, mossy cobble deep in the Wilds, so the road surface tells how far out you are. [inferred]
- **Trail ends at a lookout.** A Moog's Paths `structure_set` with an `endpoint` placement that drops a bench or telescope where a trail meets an island rim. [inferred]

## Starcrumbs 2 (future pack)
- **A bigger sequel, not this pack.** kitsuneislife, 2026-12-14: Starcrumbs stays light (about 135 mods, depth before breadth); a future "Starcrumbs 2" could take many more mods. Parked here: P15 Lairs and Deeps ([expansion-p15.md](expansion-p15.md)), Punchy! and 3D items ([punchy-3d-items.md](punchy-3d-items.md)), BetterNether-scale biome packs ([nether-biomes.md](nether-biomes.md)).
