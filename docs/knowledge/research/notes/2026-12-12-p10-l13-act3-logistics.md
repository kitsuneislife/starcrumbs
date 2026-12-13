> **Summary.** Raw research for P10 lote L13 (2026-12-12): Act 3 brass logistics, trains between islands, and Botania × Create × Tinkers links. Verdict: no new mods. Create 6.0.8 already ships trains, postboxes and shops; Steam 'n' Rails and Create Big Cannons stay out. Islands are 8192 blocks apart, so the co-op train payoff is a Nether line (1024 blocks). This note holds the depth audit, the candidates, what the jars say, and the dead ends.

# P10 L13: Act 3 logistics, trains and cross-mod links (research notes, 2026-12-12)

Tags: [measured] means I read the jar, the probe dump, the config, the page or the API on 2026-12-12. [search] means a search snippet I did not open. [inferred] is my own reasoning. [unverified] means nothing confirmed it.

## Constraints that shaped the search
- The charter ([expansion-p10.md](../../expansion-p10.md)) asks for depth before breadth: at most 3 new content mods, and the pack should stay under about 115 mod files. Crafts & Additions stays the only power system.
- Islands are `"islandDistance": 8192` apart, the Skyblock Builder default [measured, `run/server/config/skyblockbuilder/world.json5`]. D-055 and [hub-coop.md](../../hub-coop.md) rely on that distance. The config belongs to the act 2 lote, not L13.
- The Nether keeps the vanilla 1:8 scale, so island portals are about 1024 blocks apart there [inferred from the vanilla coordinate scale].
- Before this lote the audit put every train part in Act 3, and the stock link and stock ticker in Act 2 [measured, `audit.ps1 -ListAct 3` on main's probe].

## Depth audit

What the pack already holds, what of it the quests used before L13, and what L13 did with the rest.

| Mod (version) | Used before L13 | Unused depth found | L13 action |
|---|---|---|---|
| Create 6.0.8 trains | Nothing taught; the parts were craftable | Track, station, controls, schedule, signals; trains cross portals (`create:train_portal`) and keep running in unloaded chunks | Rails row in Act 3 (sleepers, station, first train, conductor, signals, Nether line) |
| Create 6.0.8 logistics | Packager, frogport, stock link, stock ticker, factory gauge (item quests) | Postboxes hand packages to trains (`package_delivery` and `package_retrieval` schedule steps); table cloth shops; the "High Logistics" advancement for an automatic request | Parcel train quest; co-op shop and neighbour line; workshop "High Logistics" |
| Create advancements | None as tasks | `train`, `conductor`, `track_signal`, `train_portal`, `track_crafting_factory`, `factory_gauge`, `table_cloth_shop` [measured, `data/create/advancements`] | Used as quest tasks, so play proves the goal, not an item in the bag |
| Botania (1.20.1-456) | Pure daisy, pool, manasteel, runic altar, four runes | Livingrock slabs had no use outside building; manasteel nuggets had none | Sleepers are livingrock slabs; manasteel nuggets go into the precision mechanism |
| Tinkers' Construct 3.12.1 | Slime flux alloys (brass, pig iron); slime crystals only from blasting slime dirt | Pig iron nuggets had no use; slime crystals are the earthslime and skyslime materials and the sky staff, and nothing taught them | Pig iron nugget in every track; the King Slime drops crystals |
| TCIntegrations 2.0.26.0 | Present, never taught | Manasteel material with the `mana` trait (repair from a mana item in the inventory), livingwood and manastring parts, brass material; `mechanical_arm` and `engineers_goggles` modifiers from Create items [measured, jar data] | "Mana-Mended Steel" and "A Third Hand" quests |

## Candidates

| Mod | Source | Verdict | Why |
|---|---|---|---|
| Create: Steam 'n' Rails 1.7.4+forge-mc1.20.1 | https://modrinth.com/mod/create-steam-n-rails; Modrinth API `project/create-steam-n-rails/version`, release of 2026-12-06 [measured] | Left | Actively maintained and needs only Create. It adds handcars, conductors, switches, couplers and monorails, but none of that bridges 8192 blocks; the base trains already do the Act 3 job. Depth before breadth [inferred]. |
| Create Big Cannons 5.11.4 (Forge 1.20.1, Create 6.0.7+) | https://modrinth.com/mod/create-big-cannons [search, version page of 2026-05-30] | Left | Explosive shells against the island guard; no target worth shooting in a co-op skyblock; its own metals (cast iron, nethersteel) compete with the smeltery economy; performance notes on the page cover only its Sable integration [search]. Weight with no reason. |
| Create: Train Workshop | CurseForge page [search] | Left | Mail by train is already Create 6's postbox; the mod adds decoration. |

Third-party documentation used for the schedule steps: https://mintlify.wiki/Creators-of-Create/Create/mechanics/trains/scheduling [search; not an official source, checked against the jar's lang].

## What the jars and the dump say [measured]
- **Create lang** (`assets/create/lang/en_us.json`): the postbox ponder says to right-click a train station with the postbox and place it nearby; packages whose address does not match are taken as cargo, matching ones are dropped off; "just like trains, postboxes maintain their behaviour in unloaded chunks". Advancement texts: "All Aboard!" (assemble a train), "Conductor Instructor" (give a schedule), "Dimensional Commuter" (ride a train through a portal), "Track Factory" (more than 1000 tracks from one press), "High Logistics" (automatic package request), "Open for business" (sell with a table cloth).
- **Create recipes** (probe `recipes.json`): track is a sequenced assembly on `#create:sleepers` (stone, smooth stone and andesite slabs) with two iron-or-zinc nugget deployer steps and a press. The precision mechanism loops five times over cogwheel, large cogwheel and an iron nugget. The station is railway casing and a compass (2); controls are a lever, railway casing and a precision mechanism; signals are railway casing and an electron tube (4); schedules are an obsidian plate (Create's sturdy sheet) and paper (4).
- **Botania recipes**: two runic altar recipes (`botania:runic_altar` with a mana pearl, `botania:runic_altar_alt` with a mana diamond). Livingrock slabs come from crafting only (three livingrock, six slabs); no stonecutting recipe exists.
- **Tinkers**: `tconstruct:slimy_grass` tags cover earth, sky and ender grass on any dirt. Slime crystals feed the material recipes `tconstruct:tools/materials/earthslime` and `skyslime`, the earth and sky staffs, and nothing in the modifier recipes [measured; my first guess that they feed leaping and springing was wrong]. Pig iron nuggets had no recipe use besides the ingot.

## Design notes
- **Chains** (each a recipe, checked by the audit, taught by a quest):
  1. Botania livingrock slab (pure daisy) → Create train track.
  2. Tinkers pig iron nugget (slime flux alloy) → Create train track. One nugget per track keeps a 1000-track line at about 112 pig iron ingots [inferred, 1000 / 9].
  3. Botania manasteel nugget → Create precision mechanism → train controls, factory gauge, mechanical arm → the Tinkers Mechanical Arm ability.
  4. Create electron tube → Botania runic altar → the runes → the Nether Sigil.
- **The Slime Moon** reads the vanilla moon phase (day number divisible by 8). It serves each islander once per full moon, only on their own island, only near slimy grass with two blocks of air, and never when a king already lives within 48 blocks, so kings do not pile up [inferred from the code]. Slimes break no blocks, so the island guard needs no rule.
- **Trains between islands** go through the Nether. Overworld rails over 8192 blocks would need about 8000 tracks per neighbour and chunk loading the whole way [inferred]; the Nether line is an eighth of that and crosses portals, which Create supports.

## Dead ends
- A tag-based quest task for "any postbox" does not exist in the quest builder; the parcel train quest is a checkmark, and the tooltip names the postbox tag instead.
- Making slabs with a mechanical saw: there is no stonecutting recipe for livingrock slabs, so the workshop text uses mechanical crafters.
- Reducing `islandDistance` would make overworld lines possible, but it changes every new island's spacing and belongs to the act 2 owner and kitsuneislife; left as a question in D-126.
