> **Summary.** The Wilds (P13 lote L27): what a chest on a wild island pays, how the swap picks the table, the relics and their Market prices, the guides that lead to wild structures, the optional `wilds` quest chapter and the album page. Rule: sideways, never ahead; exploring helps, staying home is never punished. Decisions D-273 to D-282; the Wilds lighthouses that carry players over the gap are D-390 to D-393. Built and gate-tested on a dedicated server; not yet playtested with the structure mods in [unverified in game].

# The Wilds: loot, relics and guides

Context: [world-archipelago.md](world-archipelago.md) (the world), [expansion-p13.md](expansion-p13.md) (the lotes). L24 builds the wild islands, L25 their spacing and waystones, L26 the Integrated structures. This lote decides what those structures pay. Research: [notes/2026-12-13-p13-l27-wilds-loot.md](research/notes/2026-12-13-p13-l27-wilds-loot.md).

## The rule (D-273, D-274)
A wild chest pays for the act of whoever opens it, and nothing from a later act:
- **Supplies of the opener's act**, cumulative: an Act III chest can hold Act I and II supplies too. More of what the act already has (bone meal and clay in Act I; iron nuggets, andesite alloy and a few emeralds in Act II; zinc, slime and manasteel in Act III; quartz, cobalt nuggets, lapis and enchanted books in Act IV; manyullyn and hepatizon nuggets in Act V; end stone, chorus and certus in Act VI).
- **Wild-only goods**, the same in every act: other biomes' saplings and flowers (cherry, jungle, acacia, dark oak, mangrove, azalea, tulips, pitcher pods, torchflowers), Farmer's Delight wild crops and dishes, decor (glazed terracotta, Create seats and glass, Farmer's Delight rugs, all dyes), music discs, pottery sherds, the globe banner pattern, goat horns, name tags and, in epic chests, armor trim templates.
- **Relics** to sell at the Market, and **guides** to the next structure.

What counts as "later": the progression audit. `tools/audit/audit.ps1` reads every `wilds/<tier>_act<N>.json` (following its parts and tags) as a source of act N; any `expect` item that becomes reachable earlier is a skip and fails the gate [measured: 0 skips]. Saplings or flowers that the recipe graph reaches only later through Botania or Mystical Agriculture transmutation are wild-only goods, not later-act items, because none of them opens a key item early. Two plants were left out because they did: bamboo and sugar cane both make `createaddition:straw` (Act III) [measured].

Optional mods (Supplementaries, Quark) reach the tables through item tags with `"required": false` entries (`kubejs/data/starcrumbs/tags/items/wilds/{decor,garden,pantry}.json`): until L26 adds them the tags are empty and roll nothing.

## Tables (D-282)
`tools/wilds/build-loot.ps1` is the one source; it writes `kubejs/data/starcrumbs/loot_tables/wilds/`. Edit the script, run it, then `packwiz refresh`, the smoke test with `-Dump` and the audit.

| Pool | Common | Rare | Epic |
|---|---|---|---|
| Supplies of the act (rolls) | 2–3 | 3–4 | 4–5 |
| Wild goods (rolls; garden / pantry / decor / curios / trims weights) | 1–2; 4/3/3/1/0 | 2–3; 3/3/3/2/0 | 3–4; 3/2/3/3/1 |
| Relic: common / rare / crown / nothing | 8 / 0 / 0 / 92 % | 15 / 6 / 0 / 79 % | 30 / 25 / 10 / 35 % |
| Guide (chart in Act I; chart or wayfinder from Act II) | 4 % | 10 % | 20 % |

`starcrumbs:wilds/dig` is a one-item table for brushed suspicious blocks: a sherd, a wind feather or starglass shard, the relic disc or the globe pattern.

## The swap (D-275, D-279)
`kubejs/server_scripts/wilds_loot.js`, on a right click or a break of a container in the overworld more than 1000 blocks from 0,0:

| Step | Rule |
|---|---|
| Which tables | Namespaces `integrated_villages` and `idas` (`WILD_NAMESPACES`; Dungeons Arise was not shipped, D-293), any id in `TIER_BY_ID`, and vanilla `minecraft:chests/*` and `minecraft:archaeology/*`. Others (this pack's `starcrumbs`, Dimensional Dungeons, any new mod) are left alone; a new namespace is logged once with `console.info` so L29 can add it. |
| Tier | `TIER_BY_ID` (explicit ids; **L29 fills it from L26's list**), then path patterns (`_treasure`, `_vault`, `_throne`, `_hoard` epic; `library`, `cartographer`, `_tomb`, `armorer`, `blacksmith`, `_armory` rare), else common. Fail closed: an unknown table never pays more than common. |
| Act | The opener's team: 1 plus the act gate quests done in order (`act1_spark/smeltery`, `act2_smeltery/foundry`, `act3_slime_brass/seal`, `act4_nether/wakes`, `act5_blaze/gate`), floored by the stages `nether` (4), `blaze` (5) and `end` (6). |
| Per player | A chest already on `starcrumbs:wilds/<tier>_act<N>` is re-pointed to the next opener's act. Lootr rolls once per player from the table it has when that player first opens it, so friends in different acts each get their own act's loot. A plain vanilla container unpacks once. |
| Brushed blocks | Always `starcrumbs:wilds/dig` (one item; a chest table would log a warning and give only the first item). |

The first wild chest gives the stage `wilds_chest` and an action-bar line.

## Relics and the curio dealer (D-276)
Five relics, item textures from `tools/art/wilds_art.py`, lore in `tools/strings.d/l27.jsonc`. They do nothing but sell. The Market's curio dealer (`tools/quests/market.l27.jsonc`, y 75.5–77.5) buys each once an hour, like the Island Contracts (D-087), and opens with the Market in Act II; a relic found in Act I waits.

| Relic | Tier | Sells (once an hour) | Emeralds each |
|---|---|---|---|
| Wind Feather | common | 4 for 4 emeralds | 1 |
| Starglass Shard | common | 4 for 6 emeralds | 1.5 |
| Clockwork Heart | rare | 1 for 8 emeralds | 8 |
| Moon Idol | rare | 1 for 10 emeralds | 10 |
| Crown of the Drifting King | epic | 1 for 20 emeralds | 20 |

Economy [inferred from the tables]: the cap is 48 emeralds an hour with all five offers, 16 % of the 302 an hour that every contract together allows and about the 42 an hour an Act II team reaches with contracts ([hub-market.md](hub-market.md)). Expected relic value per chest is about 0.1 emerald (common), 0.8 (rare) and 4.7 (epic), so a normal trip of a dozen chests is worth one or two sales, not the cap. Supplies add 1–2 emeralds at a low weight from Act II, the act where emeralds start. A team that never leaves home loses only this side income.

The dealer also sells the guides: Wayfinder (Village) 6, Wayfinder (Dungeon) 8, Weathered Chart 4 emeralds, no cooldown (a sink).

## Guides (D-277, D-278)
After FTB StoneBlock 4's dungeon compasses ([research](research/notes/2026-12-13-p13-l27-wilds-loot.md)): a needle leads you, the find is the reward. `kubejs/server_scripts/wilds_guides.js`:

| Guide | Use (overworld) | Becomes |
|---|---|---|
| Wayfinder (Village) | nearest `#starcrumbs:wilds/villages` | a lodestone compass aimed at it, named "Wayfinder · Wild village" |
| Wayfinder (Dungeon) | nearest `#starcrumbs:wilds/dungeons` | the same, for a dungeon |
| Weathered Chart | nearest `#starcrumbs:wilds/landmarks` | an explorer map with a red X |

- The search is `ServerLevel.findNearestMapStructure(tag, pos, 50, skipKnown = true)`, as the vanilla explorer maps: each guide points at a structure no guide has shown yet.
- While a bound guide is held, the action bar shows "Wild village · 734 blocks"; within 32 blocks it says "You found it" once and gives the stages `wilds_arrived` and `wilds_arrived_<kind>`; all three kinds give `wilds_cartographer`. Going past 1000 blocks gives `wilds_far`.
- Degrades gracefully: the structure tags (`kubejs/data/starcrumbs/tags/worldgen/structure/wilds/`) list the Integrated tags as optional entries (`#integrated_villages:villages`, `#idas:common` and others) plus `#minecraft:village`. Without the mods the tag is empty, the guide says "Nothing of that kind is in reach yet" and stays in the hand.
- Act: a lodestone compass is iron (Act II), so the wayfinders roll only in Act II+ tables and are sold at the Market; the audit `expect`s them at Act II (`tools/audit/progression.d/l27.jsonc`). The chart becomes a filled map, which no recipe turns back into iron, so it rolls in every act [inferred from the recipe dump: no recipe takes a filled map except cloning].

## The `wilds` chapter (D-280)
`tools/quests/wilds.jsonc`, order 20, every quest optional, rewards sideways.

| Quest | Task | Reward |
|---|---|---|
| The Wilds | checkmark | a Weathered Chart, xp |
| Past the Horizon | stage `wilds_far` | 8 firework rockets, xp |
| Finders Keepers | stage `wilds_chest` | xp |
| Neighbours Afar | structure `#starcrumbs:wilds/villages` | a bell, xp |
| X Marks the Spot | structure `#starcrumbs:wilds/landmarks` | globe banner pattern, xp |
| Into the Deep | structure `#starcrumbs:wilds/dungeons` | a name tag, xp |
| A Shelf of Souvenirs | checkmark (home with a story) | 4 item frames, xp |
| Seeds of Elsewhere | a sapling from `#starcrumbs:wilds/far_saplings` | bone meal, flower pots |
| A Song from Far Away | any music disc | note blocks, xp |
| Something for the Dealer | any relic (`#starcrumbs:wilds/relics`) | xp |
| Heavy Is the Head | the crown | host trim template, xp |
| Follow the Needle | stage `wilds_arrived` | a Weathered Chart, xp |
| A Full Map | stage `wilds_cartographer` | wayfinder trim template, xp |
| A Stone That Remembers | stage `wilds_waystone` (right-click a waystone past 1000 blocks; L29, D-297) | xp |

The structure quests complete only once their tags have content (after L26).

## Album page (D-281)
Page "The Wilds" / "As Terras Selvagens" in `tools/album/album.jsonc`: Past the Horizon (`wilds_far`), Finders Keepers (`wilds_chest`), Neighbours Afar and Into the Deep (the chapter's structure quests), The Curio Dealer (any relic sale), Follow the Needle (`wilds_arrived`), A Full Map (`wilds_cartographer`), and A Stone That Remembers (`wilds_waystone`, hooked by L29). L29 also adds two Together stickers and the page "The Archipelago" (D-298); the album total is in [little-star.md](little-star.md). An island that completed the 36-sticker album keeps its gold cover and constellation.

## Lighthouses (D-390 to D-393)
The Wilds start about 1000 blocks from the hub, so nobody went. Four lighthouse islets now stand just past the ring of home islands, light up at night where neighbours can see them, and their waystones carry a player over the gap.

| Site | Centre (x, z) | Stripes | Dock faces | Between the slots |
|---|---|---|---|---|
| North Light | 128, -336 | red | south | (0,-1) and (1,-1) |
| East Light | 336, 128 | blue | west | (1,0) and (1,1) |
| South Light | -128, 336 | green | north | (0,1) and (-1,1) |
| West Light | -336, -128 | orange | east | (-1,0) and (-1,-1) |

- **Placement.** Box: centre ±8 on x and z, y 60 to 84; the grass is at y 64, as on the islands. 151 blocks from the two ring-1 island middles, 218 from ring 2, 360 from 0,0 [measured by arithmetic; `/lighthouses selftest` checks rings 1 to 3 against the configured island distance]. The sites live in `kubejs/startup_scripts/lighthouse_guard.js`; the template in `tools/islands/lighthouse.txt` (`pwsh tools/build-island.ps1 -Name lighthouse -Js` writes `kubejs/server_scripts/islands/lighthouse.js`). `lighthouses.js` places one site every 2 s after start, once per world (`server.persistentData.lighthouses`); in a world older than 10 minutes it leaves a box with blocks in it alone and logs it (an operator runs `/lighthouses repair <site>`).
- **The tower.** Tuff, cobble and hanging roots under the islet; stone-brick base, a concrete tower striped in the site colour and white, a ladder inside, windows, a gallery with a fence rail and paper lanterns, a lamp room of 21 redstone lamps behind glass, a dark-oak roof and a lightning rod. Outside: a dock with lantern posts, a waystone on a chiseled plaza, a glowing sign ("North Light / Its stone sails / to the Wilds"), a bench, a hay bale and Serene Shrubbery flowers.
- **Light.** Every 5 s the lamps follow the sky: lit from day time 12500 to 23500 and in rain. They are set without block updates, so nothing powers them; a neighbour update would turn one off until the next 5 s check. At night two end-rod rays turn around the lamp room (one turn in 8 s, 27 blocks long), sent to players within 160 blocks.
- **The door (D-391, D-392).** The Wilds quest "The Lighthouse Keeper" (after the Act 1 smeltery gate) completes on a visit and gives `lighthouse_keeper`; Littlestar then says the one line "The lighthouse woke! Its stone goes far." Each lighthouse waystone is Global ("North Light"…), so the hub waystone lists them. With the stage, using it without sneaking teleports to the cached landing; sneaking opens the normal menu. Stages: `lighthouse_trip`, `lighthouse_<site>`, `lighthouse_all`, and `wilds_far_shore` on the ground past 2500 blocks.
- **Care.** As the hub: players cannot break, place within 4 blocks or use blocks except the waystone and doors; explosions skip the box; fire is put out; missing blocks are restored when a player is within 64 blocks, at most every 10 minutes per site, and a replaced waystone is set up again.
- **Hooks (D-393).** Star Shower stars at the landing, the curio dealer's wild-sapling offer, "All Four Lights", "The Far Shore", and two Archipelago stickers.
- **Commands (op).** `/lighthouses selftest`, `go <site>` (a trip without the stage or cooldown), `repair <site>`, `landing <site>`.
- **Unchecked in game** [unverified]: how the lamp room and beam look from a home island at night; whether the lamps stay lit; the landing search's chunk loading near r 1050 (one chunk a second, on the main thread); a waystone placed by `/setblock` registering as Global; the right-click cancel keeping the waystone menu shut; islets of the stepping-stone lote overlapping a box (the box is cleared before placing).

## Tests
`tools/tests/p13-l27.txt`: `/wilds selftest` rolls each of the 18 tables 200 times (every roll gives loot; no item the audit expects in a later act), checks the dig table gives one item, the tier classifier, the re-pointing and the 1000-block rule; `/wilds guides_selftest` checks the three structure tags load, locating answers, and the compass and chart carry their target.

Gate on 2026-12-13 (`smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests`, then `audit.ps1`): server started, 0 crash reports, 0 ERROR/FATAL lines, every wilds test passes, audit 0 skips and 0 late items [measured]. The one failing test, `hub floor is missing under the spawn` (`tools/tests/hub.txt`), comes from the hub work and is not touched by this lote.

## Open risks
- The swap tables and tiers were checked by L29 against L26's shipped structures (D-293): `WILD_NAMESPACES` is `integrated_villages` and `idas`, and the explicit ids in `TIER_BY_ID` win over the patterns [measured by `/wilds selftest`].
- `findNearestMapStructure` is synchronous, as with cartographer maps; a search for vanilla villages in a world where none can generate may take a moment on a slow server [inferred].
