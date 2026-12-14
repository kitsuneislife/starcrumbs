> **Summary.** Act 6 "End" and the finale as built (2026-12-12): the End as content (dragon, cities, Ruined Citadel), a legendary Tinkers set that crowns each player, the AE2 network as the "island runs itself" payoff, and a finale with a six-wave Gateways trial ending on the Harbinger, then credits and a chronicle book built from the team's own history. Checked by the server smoke test, console tests and the progression audit; not yet playtested [unverified in game].

# Act 6 "End" (as built)

## Entry and what is assumed
- The chapter `act6_end` (order 6) starts with `threshold`, which depends on the Act V gate `act5_blaze/gate` (relinked at the merge).
- The End is assumed vanilla and shared by every island: main island with the dragon, outer islands with End cities and ships, Tinkers ender slime islands, and Cataclysm's Ruined Citadel. End access, the `end` stage and its seal, and `config/skyblockbuilder/dimensions.json5` belong to Act V; this act builds none of them [inferred from the lote contract].
- If the outer End generates void, End cities, ships (elytra, dragon head), ender slime and the Citadel (gauntlet, void cores) are all missing, and the Last Gate key cannot be crafted. Act V must keep the outer End generating.

## The End as content
| Row | What | Feeds |
|---|---|---|
| Dragon | kill it; respawn with 4 end crystals (one per team) | dragon's breath (Unbreakable, sigils), dragon scales |
| Bed bombing | beds explode in the End; explosion damage tears `tconstruct:dragon_scale` off the dragon [Tinkers code] | Dragonborn (5 scales a level), Draconic |
| End cities | shulker shells, elytra, dragon head | Unbreakable (2 shells), Shulking (3 a level), Wings (elytra), the AE2 presses, the Last Gate key |
| Ender slime islands | `tconstruct:ender_slime_ball`, crystals | Warping, ender slimewood |
| Ruined Citadel | ender golems (void core), void eye wakes the Ender Guardian (Gauntlet of Guard) | the Last Gate key |

Tinkers End modifiers [read in the Tinkers 3.12.1 jar]: Unbreakable is 2 shulker shells + dragon's breath + 2 netherite on `tconstruct:modifiable/durability` (1 ability slot); Wings is an elytra on a chestplate (2 ability slots); Dragonborn is 5 dragon scales a level on armor; Shulking is 3 shells a level on armor.

## Mechanic 1: Crowning a Legend
`kubejs/server_scripts/act6_end.js` checks every online player every 100 ticks.
- **Legendary tool**: any Tinkers tool (not armor) whose `tic_modifiers` holds `tconstruct:unbreakable`, anywhere in the inventory. Stage `legend_tool`.
- **Legendary armor**: four Tinkers pieces worn, `tconstruct:wings` on the chestplate, `tconstruct:dragonborn` or `tconstruct:shulking` on every piece. Stage `legend_armor`.
- Each first success marks the moment: a visual-only lightning bolt (the storm gold of Act II), a title, a sound, totem particles, a server broadcast, and a gold lore line "Forged by <player> on day N" on the item.
- Both: stage `legend`, saved per player in world data (`act6.legends`), a second title.
- Polish layer (optional quests, no rewards beyond XP): `legend_mythic` when a Tinkers item carries an Apotheosis `affix_data.rarity` of mythic or ancient; `legend_socketed` when it carries a gem.
- `fellowship` is given when every member of the player's FTB team, online or not, is crowned.

## Mechanic 2: The Fellowship
Using a Last Gate pearl on a block is cancelled, with an action bar message naming who is missing, unless:
- the summoner is in the overworld (home, where the story began);
- every online member of the summoner's FTB team is crowned;
- each of them is within 24 blocks of the summoner.
Offline members do not block the gate, so a team is never locked out by someone who stopped playing; the Fellowship quest still asks for everyone.

## Mechanic 3: The Last Gate (final boss)
`kubejs/data/starcrumbs/gateways/last_gate.json`, a large Gateways trial, one wave per act, then the boss (seven waves since P11 L22, D-214):

| Wave | Act | Mobs | Reward |
|---|---|---|---|
| I | Spark | zombies, skeletons, spiders (doubled health) | 16 torches |
| II | Smeltery | drowned, witches, zombified piglins | 4 gold ingots |
| III | Slime | big slimes and sky slimes | 8 slime balls |
| IV | Nether | wither skeletons, piglin brutes, hoglins (half extra health) | 2 golden apples |
| V | Blaze | the Forgemaster (gold-geared piglin brute), blazes, magma cubes | 4 blaze rods, 300 XP |
| VI | End | endermapteras, two ender golems (half extra health) | 8 ender pearls, 2 golden apples |
| VII | Finale | `cataclysm:the_harbinger`, already awake (`Is_Act`), named "Harbinger of the End", 10 minutes (D-430) | the victory |

Rules: player damage only, leash 40, mobs removed on failure; failure gives Weakness for 2 minutes and the key back once as a second-chance pearl (D-431). Completion runs `/act6 victory <summoner>`: stage `victor` for the online team, titles, fireworks, the `victory` milestone and a broadcast.

Why the Harbinger: it is a Cataclysm boss bound to a structure (the Ancient Factory) that a void world never generates, so no player meets it before [inferred]; it is a machine-like End/wither boss with heavy ranged attacks, built for a group (config caps per-hit damage at 22 and DPS at 14). The Ender Guardian is already the Act 6 world boss, and Ignis and the Netherite Monstrosity belong to the Nether acts.

The key of six acts (`gateways:gate_recipe`, id `starcrumbs:last_gate`): campfire (Act I), gold block (Act II storms), slimesteel block (Act III), cobalt block (Act IV), manyullyn block (Act V), the Gauntlet of Guard, one void core, an awakened draconium block (D-161) and a dragon head. The gauntlet is consumed on purpose: Cataclysm weapons compete with Tinkers.

Island guard: `kubejs/startup_scripts/act6_island_guard.js` empties the block list of any explosion caused by a Cataclysm entity or a gate mob (persistent key `gateways.owner`, D-218) in the overworld and denies their mob griefing, so gate blazes set no fires; the Harbinger's `ignore_mobgriefing` is set to false in `config/cataclysm-common.toml` so it asks. Cataclysm mobs never spawn naturally in the overworld (their overworld spawns are off, D-011), so only gate mobs are affected. Damage to players is unchanged.

## Mechanic 4: The Chronicle and the credits
- The first in-game day (`overworld dayTime / 24000 + 1`) and the first player are kept per FTB team for: arrival (first login), first Tinkers tool, smeltery, andesite alloy, brass, the Nether, the foundry, the End, the dragon, the ME controller, the Ender Guardian, the first crowning and the victory. Advancements drive all but the first and last two.
- The Epilogue quest (task: stage `victor`) rewards `/act6 credits {p}`: a title, then one chronicle line every 3 seconds in chat and on the action bar, then "Made for the team." / "Thank you for playing, together.", nine fireworks, and a written book "Chronicle" with every line. Each player claims it when ready.
- Credits never name people outside the game: authored text says "the team"; the lines name only the players who did each thing in this world.

## AE2: the island runs itself
Recipes are unchanged from `mod_entry_gates.js` (inscriber, certus and sky stone from end stone; the four presses from an iron block, a shulker shell and a marker item). The quest line goes certus, inscriber, presses, power (vibration chamber, charger), fluix, processors, network, autocrafting, then "The Molecular Smeltery": a pattern provider against a seared chute with a processing pattern, the cast result imported back, so the terminal can order smeltery work. The team gate "The Island Runs Itself" is a checkmark. Wireless terminal and spatial IO are optional.

## Quests
- `tools/quests/act6_end.jsonc`: 39 quests in five rows (dragon, outer islands, legend, ME network, Citadel), ending in "The Key of Six Acts" (craft the pearl, NBT matched).
- `tools/quests/finale.jsonc` (order 30): The Fellowship (stage `fellowship`), Where It Began, The Last Gate (kill the Harbinger), Epilogue (stage `victor`, credits), After the End (optional).
- Rewards save time or feed the next step (slow falling, beds for bombing, bottles, rockets, a shulker box, cables, blank patterns, coal); none is gear or raw power.
- New task types in `tools/build-quests.ps1`: `dimension`, `structure`, `advancement`, `gamestage`; items may carry SNBT (`id{...}`); command rewards take `silent` and `auto`.

## Commands
`/act6 selftest | credits <player> | victory <player> | check <player>` (permission 2). `selftest` prints `TEST PASS/FAIL` lines for the pure checks; `check` runs the crowning check at once.

## Tests
`tools/tests/act6.txt`: the selftest (legend detection, mythic and socket detection, pearl detection, chronicle order and book, gate recipe and gateway loaded), the Harbinger summoned awake with the gate tag, and a Harbinger missile exploding on a stone block that must survive. Run with `pwsh tools/smoke-server.ps1 -Tests`.

## Pitfalls met
- A script error inside a `ForgeEvents.onEvent` listener crashes the server: wrap the body in try/catch [measured].
- KubeJS exposes `level.dimension` and `entity.level` as properties; calling `level.dimension()` or `entity.level()` throws [measured].
- Rhino rejects a `const` declared inside a loop on its second pass ("redeclaration of var"): use `let` for locals [measured].

## Needs an in-game playtest
Crowning effects and lore on real Tinkers gear; whether Apotheosis affixes appear on Tinkers tools; the Fellowship message; the Harbinger's difficulty against a crowned team on an island, and that the guard keeps the island intact; the credits pacing and book; the gamestage tasks completing on their own.

## Expansion (P9, L10)
Research and sources: [research note](research/notes/2026-12-12-p9-l10-act6-endgame.md). Decisions D-095 to D-103.

- **AE2 add-ons** (D-095): ExtendedAE 1.4.18 (+ Glodium), MEGA Cells 2.4.6 (+ Cloth Config), AE2WTLib 15.3.3, all side both, no recipe changes; their EMC interface loot tables are emptied (`kubejs/data/{megacells,expatternprovider}/`). Optional quests in the ME row: "A Provider for Every Cast" (extended pattern provider), "One Terminal for Everything" (universal terminal), "A Million Bytes" (1M cell). Audit fragment `tools/audit/progression.d/l10.jsonc`: circuit cutter station, add-on entry items expected at act 6, the Harbinger's witherite block as an act 6 source.
- **End structures** (D-096): YUNG's Better End Island 2.0.6 (+ YUNG's API) and Moog's End Structures 2.2.0 (+ Moog's Structure Lib), defaults. The dragon fight and exit portal stay vanilla in behaviour; the outer End gains `mes:*` builds. Airships rejected (D-097).
- **Post-game** (D-098 to D-102): monument on victory, the endless Ascension gate, tiers and a public board, `/act6 chronicle`, boss scaling to party size, chapter "Ascension" and End bestiary pages. Details: [hub-endgame.md](hub-endgame.md). Shared helpers: `act6_end.js` exports `global.act6Core`; `act6_postgame.js` exports `global.act6Postgame` (gate position, monument, ascend, selftest).
- **Fine-mesh pass on the open risks.** Harbinger difficulty: now scaled to the party (D-100), noted in the Last Gate quest. Island guard: explosions stay covered, but Ignis and the Monstrosity ignore the mob-griefing check (`ignore_mobgriefing = true`), which matters now that the Ascension brings them home; requested from L8 (D-103). Credits pacing: unchanged (needs a client). Shulkers: the shell quest now teaches shulker duplication, which makes shells renewable in the shared End.
- **Commands** now: `/act6 chronicle [player]` and `/act6 ascensions` for everyone; `selftest`, `credits`, `victory`, `check`, `ascend`, `monument` at permission 2.

## Expansion (P10, L16)
The Draconic tier: awakened and chaotic Draconic Evolution, the draconic reactor as a co-op event, and AE2 feeding fusion. Research and sources: [research note](research/notes/2026-12-12-p10-l16-act6-draconic-end.md). Decisions D-155 to D-163. Draconic Evolution itself (jar, config, Act 5 draconium and fusion gates) belongs to L15 ([charter](expansion-p10.md#the-draconic-contract-l15-and-l16)); L16 adds no mod.

**Progression chains** (each enforced by a recipe or gate, expected at act 6 by `tools/audit/progression.d/l16.jsonc`, taught by a quest):

- Dragon kill (heart + draconium dust) → awakened draconium (fusion `starcrumbs:draconic/awakened_draconium_block`) → quest "The Awakening".
- End city shulker shells → wyvern core → wyvern injectors → the awakening tier → quest "Wyvern Fusion".
- Awakened draconium + blazing blood (Act 5, 1,500 °C) → Tinkers material `starcrumbs:awakened_draconium` → quest "Awakened Steel".
- Awakened draconium → the Last Gate key (one void core replaced, D-161) → quest "The Key of Six Acts".
- Chaos Guardian (islands every 10,000 blocks) → chaos shards → chaotic injector, chaotic core → reactor stabilizers and the Chaotic modifier → quests "The Chaos Guardian" to "The Draconic Reactor".
- ME autocrafting → draconic cores in bulk (16 per reactor) → Workshop "The Fusion Line" (D-162).

**Scripts and data.** `kubejs/server_scripts/act6_draconic.js` (fusion and Tinkers recipes, fluid tags, reactor tracking, the Long Burn, containment, chaos and awakening stages, `/act6 draconic selftest|watch|drill|status` at permission 2); `kubejs/startup_scripts/act6_draconic.js` (the molten fluid); `kubejs/startup_scripts/act6_island_guard.js` (reactor explosions keep damage, lose blocks); `kubejs/client_scripts/act6_purpose.js` (tooltips: how each item unlocks, what it is for); `kubejs/data/starcrumbs/tinkering/` (material and modifier), `kubejs/assets/starcrumbs/tinkering/materials/awakened_draconium.json` (render info); text in `tools/strings.d/l16.jsonc`. `act6_end.js` gains the chronicle milestones `awakened`, `chaos`, `reactor` and exports `recordFor` and `fireworks`.

**The event: the Long Burn** (D-159). Hold a reactor at 5,000 °C or more, shield at 10 % or more, two islanders within 48 blocks, for ten minutes straight; the server hears about it, the team counts burns, each member there gets two medium chaos fragments. Repeatable. A meltdown is contained 30 s in (D-160): the core and fuel are lost, the island is not.

**Quests.** Act VI rows y 18 (heart, wyvern, awakening, awakened steel, draconic cores, chaotic core, Chaotic), y 21 (Chaos Guardian, chaotic injector), y 23.5 to 25.5 (reactor, ignition, the Long Burn, Contained). Workshop band y 48 (`tools/quests/workshop.l16.jsonc`). Ascension row y 5 (Chaos Tithe, The Heart of the Island).

**Tests.** `act6 draconic selftest` (replaced recipes present and defaults gone, Tinkers material, modifier and fluid tag, the guard's reactor list) and, in `tools/tests/act6.txt`, a reactor core forced past hope that must be removed with its neighbour block intact, and the chaos crystal at 10000 80 0 in the shared End.

**Needs an in-game playtest.** Reactor numbers for the Long Burn (5,000 °C may be too easy or too hard to hold at a given output); the fusion line timing with a mechanical arm; the awakened material's look (runtime part textures from the render info); the chaos flight distance for a new team; Momentum and Enderference feel on a tier 4 tool.

## Review (P11, L22)
A playthrough review of Act 6, the finale and the Ascension, with fixes. Findings table, sources and dead ends: [research note](research/notes/2026-12-13-p11-l22-act6-finale-review.md). Decisions D-214 to D-220. No mod added.

**Fixed.**
- The Last Gate has a wave for each of the six acts, then the Harbinger (D-214, table in Mechanic 3); the Nether and End waves heal with golden apples.
- The End shelves of Apotheosis were unreachable: infused breath needs 40 eterna, and island shelves stop at 37.5. Botania now infuses dragon's breath (D-216).
- The island guard covers every gate mob, so gate blazes set no fires (D-218).
- The Ascension pays two void cores back every fifth wave (D-217); hub doc updated.
- The AE2 power quest asks for an energy acceptor built on a Create Addition capacitor (D-220).
- The chronicle records the Act IV gate (`ember`) and the Act V gate (`portal`) (D-219).
- Stale texts: one void core in the key, five acts in the finale.
- The audit now counts matter balls (AE2 condenser) as an Act 6 source; the MEGA 64M and 256M components were "never reachable" before (`tools/audit/progression.d/l22.jsonc`).

**Progression chains added** (D-215, `kubejs/server_scripts/act6_links.js`; inputs from Act 6 or before, audit at 0 skips):
- Draconium core (Act 5) → ME controller → quest "The Network Wakes".
- Create Addition capacitor → ME energy acceptor → quest "Spark of the Network".
- Create precision mechanism (Act 3) → molecular assembler → quest "Ask and It Is Made".
- Awakened draconium → MEGA 256M cell component → quest "A Million Bytes" (text).
- Botania dragonstone (Act 5) → reactor focus ring → quest "The Draconic Reactor".
- Dragon's breath + Botania mana → infused breath → end shelf → draconic end shelf → quests "The Dragon's Library" and "A Shelf with Teeth" (optional, y 1 to 2.5).

**Purpose text** (D-106): `kubejs/client_scripts/act6_purpose.js` with keys `starcrumbs.purpose.act6.*` and `starcrumbs.jei.act6.*` in `tools/strings.d/l22.jsonc`. It covers the void core, the gauntlet, dragon scales, the dragon head, shulker shells, witherite, ignitium, certus, dragon's breath, infused breath and ender slime crystals. JEI pages explain bed bombing, shulker splitting and where void cores come from. A gray line on the Last Gate and Ascension pearls states the Fellowship rule.

**Bestiary.** `tools/quests/bestiary.l22.jsonc` (y 69): the Ender Guardian and the Chaos Guardian.

**Tests.** `act6 selftest` adds: gate milestones in story order, seven Last Gate waves, the guard telling a gate blaze from a wild one, the five links present with their defaults gone, the infused breath recipe.

**Needs an in-game playtest.** The Forgemaster wave's difficulty for a crowned team; that a gate blaze's fireball no longer lights a wooden floor; Botania infusion of dragon's breath (a bottle item in a pool) and its mana cost; the purpose tooltips on the finale pearls.

## Boss trials (P14)
- The Frosted Prison (Maledictus) and the Abyssal Rift (the Leviathan) gateways (D-345), each paying a void core; the Ancient Factory's watcher and prowler join the Ascension (D-352).
