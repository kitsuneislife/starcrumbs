> **Summary.** The Seasons & Kitchen hub (P9, lote L5, 2026-12-12): the Island Almanac script, four repeatable seasonal festivals, the kitchen line (Farmer's Delight, the Tinkers dagger as knife, Slice & Dice) and fishing (Aquaculture 2), plus how seeds reach a void world. Decisions D-045 to D-052; research map in [research/notes/2026-12-12-p9-l5-act1-cozy.md](research/notes/2026-12-12-p9-l5-act1-cozy.md).

# Hub: Seasons & Kitchen

The chapter `seasons_kitchen` (order 21, `tools/quests/seasons_kitchen.jsonc`) sits between the Wilds and the Bestiary (D-313). The Welcome quest *seasons* points to it. It opens in Act 1 and keeps giving goals in every later act, because each festival comes back every in-game year.

## The Island Almanac (D-047)

`kubejs/server_scripts/seasons_almanac.js`, every 100 ticks and at each login:

| Does | How |
|---|---|
| Reads the season | `SeasonHelper.getSeasonState(overworld)` from Serene Seasons |
| Announces a new season | title and chat line from `starcrumbs.almanac.<season>.*` (tools/strings.d/l5.jsonc) |
| Warns before winter | at late autumn (sub-season 8, eight days before winter): "Before the frost" |
| Season stages | each player holds exactly one of `season_spring`, `season_summer`, `season_autumn`, `season_winter` |
| Festival stage | `festival_<season>` for players whose FTB team has not held this season's festival |
| Records festivals | `FTBQuestsEvents.completed` on the four festival quest ids saves team id and season serial, and takes the stage back |
| Test hook | scoreboard `starcrumbs_almanac`: `#season` 0-3, `#sub` 0-11, `#serial` |

State lives in `server.persistentData.almanac` (`season`, `sub`, `serial`, `festivals` {team id: serial}). The first reading of a new world is not announced. The festival quest ids are hard-coded (SHA-256 of `starcrumbs:quest/seasons_kitchen/festival_<season>`): renaming those keys breaks the script.

## Quests

| Line | Quests | Notes |
|---|---|---|
| Almanac | *almanac* (root, checkmark) | Seasons, crop speed, greenhouse, where seeds come from; gives potatoes, beetroot seeds, onions |
| Seasons | *first_spring*, *first_summer*, *first_autumn*, *before_frost*, *first_winter* | Stage tasks from the Almanac; seasonal seeds as rewards (pumpkin seeds only here and in boxes); *before_frost* asks for a carrot, potato and beetroot crate |
| Festivals (repeatable) | Spring Picnic (2 egg sandwiches, 4 baked potatoes), Summer Barbecue (4 barbecue sticks), Harvest Supper (apple pie, 2 pumpkin pies), Winter Feast (roast chicken block) | Each needs its festival stage, consumes the dishes, summons a wandering trader guest (despawns after a day) and gives bone meal and 3 levels |
| Kitchen | *cutting_board* → *dagger* (needs Act 1 *first_tool*) → *cooking_pot* (needs Act 2 *iron*) → *slicer* (needs Act 2 *gears*) | The pot, stove and skillet need iron, so cooked meals are Act 2 |
| Variety | *variety* (optional) | Spice of Life: Carrot Edition milestones |
| Fishing | *worm_farm* (needs Act 1 *fishing*) → *fillets* | Worms are bait for iron rods and better (Act 2) |
| Straw (P10 L11) | *straw* (canvas and rope, after *cutting_board*) → *rich_soil* (optional) | Canvas and rope build Create sails and pulleys in Act 2 (D-105); algae compost (D-108) |

Every festival dish can be made in Act 1 from seasonal crops, eggs and campfire cooking; none needs iron. The Harvest Supper's sugar comes from beetroot on the cutting board (D-165).

## Kitchen and knives (D-046)

- `tconstruct:dagger` is in `#forge:tools/knives` (cutting board) and `#farmersdelight:tools/knives` (straw, ham, leather drops; the slicer's `sliceanddice:allowed_tools`). `kubejs/server_scripts/seasons_kitchen.js`.
- Farmer's Delight flint, iron, golden, diamond and netherite knives and the metal fillet knives have no recipe and are hidden in JEI (`kubejs/client_scripts/seasons_jei.js`).
- The wooden and stone fillet knives stay: they are the cheap first knife and the only way to fillet fish (the fillet recipe wants a vanilla tiered tool).

## Fishing (D-048)

- Plains islands get Aquaculture's freshwater fish and junk.
- `kubejs/data/aquaculture/loot_tables/box/{box,lockbox,treasure_chest}.json` replace the stock boxes with seeds, saplings, bone meal, mob drops, xp bottles and music discs. No metal, gem, coal, slime, sugar cane or bucket.
- Removed recipes: tin can to iron nugget, goldfish to gold nugget, jellyfish to slime ball, every neptunium recipe; `config/aquaculture-common.toml` also turns off neptunium and Neptune's Bounty.
- P10 L11 (D-108): `kubejs/data/aquaculture/loot_tables/gameplay/fishing/junk.json` drops the tin can and the goldfish from the junk roll (both hidden in JEI); algae composts into organic compost. Every junk item has a "Used for" tooltip ([act1-spark.md](act1-spark.md#expansion-p10-l11)).

## Seeds (D-049)

| Crop | Season (Serene Seasons tags) | Source |
|---|---|---|
| Wheat | summer, autumn | kit, grass |
| Carrot, potato | spring (carrot also autumn) | grass 4% roll, boxes, quests |
| Beetroot | autumn | grass, boxes, *almanac* |
| Cabbage | autumn, winter | grass, boxes, *first_autumn*, *before_frost* |
| Tomato, rice | summer | grass, boxes, *first_summer*, *cooking_pot* |
| Onion | spring, autumn | grass, boxes, zombies (FD), quests |
| Pumpkin | autumn | boxes, *first_autumn* |
| Sweet berries | spring | boxes |

Out of season every crop still grows at one sixth of the speed (D-050); glass within 16 blocks above a crop makes a greenhouse.

## Configs

| File | What |
|---|---|
| `config/sereneseasons/fertility.toml` | Written out with the defaults we rely on (D-050) |
| `config/aquaculture-common.toml` | Neptunium off (D-048) |
| `defaultconfigs/solcarrot-server.toml` | +1 heart at 10, 20, 35, 50, 70 foods (D-051) |
| `kubejs/server_scripts/sky_hud.js` | Corner HUD: season and day, clock, weather, emeralds, moon events (D-238, replaced Stardew HUD) |

## Review (P11, L17)
Reviewed with Act 1 on 2026-12-13 ([act1-spark.md](act1-spark.md#review-p11-l17), [research note](research/notes/2026-12-13-p11-l17-act1-review.md)).
- **The Harvest Supper was out of reach (D-165).** It needs four sugar and three apples; Act 1 sugar came only from witches and rare lockboxes, apples only from oak leaves. Now beetroot (autumn) cuts into one sugar on the cutting board with a knife or the Tinkers dagger (`starcrumbs:seasons/sugar_from_beetroot` in `seasons_kitchen.js`; Slice & Dice copies it for the slicer), and fishing boxes roll 1 to 2 apples (weight 3). The festival text names both sources.
- **New optional quest *sugar_beet*** (8,-4, after *first_autumn* and *cutting_board*): four sugar, rewarded with three apples.
- **Text.** *cutting_board* names tree bark (an axe on a log placed on the board) for compost and paper; *rich_soil* no longer promises mushrooms before Act III; *dagger* mentions the kama.
- **Tags.** The Tinkers kama joins `farmersdelight:tools/knives` for straw only (D-167); fish bones join `tconstruct:bones` (D-166).
- **Tests.** `/act1 selftest` checks the beet sugar recipe and both tags.

## Tests

`tools/tests/act1.txt`: the Almanac reads winter, late autumn and spring after `/season set`, counts season changes, and the three fishing box tables drop loot with no iron, gold, diamond, emerald, coal, slime, sugar cane, quartz or bucket.

## Needs a client launch

Corner HUD layout and season display, JEI hiding, title and chat text of the Almanac, the festival quest flow with a real team (stage grant, consume, stage removal, repeat next season).
