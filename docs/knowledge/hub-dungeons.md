> **Summary.** The Dungeons hub (P9 lote L8): Dimensional Dungeons tiers per act, their loot (act-bound, D-017 and D-075), the Cataclysm bosses that pay keys, Artifacts as dungeon curios, Apotheosis affix loot as Tinkers salvage, and Lootr per-player chests. Quests: `tools/quests/dungeons.jsonc` (order 24). Research: [research/notes/2026-12-12-p9-l8-act4-dungeons-magic.md](research/notes/2026-12-12-p9-l8-act4-dungeons-magic.md).

# Dungeons hub

## Tiers, acts, bosses and loot
| Tier | Act | First key | Repeat key | Loot table | Highlights |
|---|---|---|---|---|---|
| Basic | 3 | `act3_slime_brass/dungeon_portal` | Market (24 emeralds), Basic Delve (2 homeward pearls) | stock `chestloot_basic_*`, `chestloot_lucky` (act 3 items) | mimics from Artifacts replace some lucky chests (10% when no lucky loot) |
| Advanced | 4 | `act4_nether/advanced_key` (8 nether wart) | Advanced Delve (bell + 2 pearls), Ignis or Monstrosity rematch, Market from act 5 | `kubejs/data/dimdungeons/loot_tables/chests/chestloot_advanced_{easy,hard}.json`, `chestloot_crazy.json` | cobalt, quartz, ghast tears, blaze rods, arcane essence, prosperity shards, gem dust, enchanted books, affixed gear, gems, artifacts |
| Burning theme | 5 | `act5_blaze/deep_key` | Burning Delve (bell + 2 pearls + 4 blaze rods), Market (40 emeralds) | basic tables (theme dungeons are BASIC type in DD) | act 5 mobs; loot stays act 3 (request to L9: own table) |
| Ender Guardian | 6 | `act6_end/guardian` | none | Cataclysm drops | the gauntlet goes into the key to the Last Gate (D-043) |

Bosses: Ignis and the Netherite Monstrosity (act 4) pay an advanced key per repeat kill. Ignis drops burning knowledge fragments (Cataclysm: Spellbooks) for the ignitium template, the Ignis spell book and, after netherite (act 5), Ignis wizard armor. The monstrous horn plus a netherite mage helmet makes the monstrous wizard hat (act 5). Cataclysm gear stays removed (D-027, D-078).

## Rules
- **Act-bound loot (D-017, D-075).** The advanced tables hold only act 4 items. `/dungeons selftest` rolls each table 200 times and fails on act 5+ items (shulker boxes, totems, netherite, End items, keys, key chargers). Rooms that embed act 5/6 blocks are removed in `config/dimdungeons-common-r207.toml`: `beacon_2` (basic and advanced), `redore_1`, `redore_3`, `endportal_1/2`, `spawner_6`, `large_garage`.
- **Artifacts (D-077).** Dungeons only: the advanced tables roll `artifacts:artifact` (weight 2 easy, 4 hard), crazy chests always add one, mimics drop one. `kubejs/data/artifacts/loot_tables/artifact.json` overrides the pool (no everlasting beef or rooted boots; the strongest have lower weights). `config/artifacts/common.json5` turns off mob equipment, cow drops, archaeology and campsites. `kubejs/server_scripts/dungeons_loot.js` sets the balance game rules on server start.
- **Affix loot (D-080).** `apotheosis:random_affix_item` entries name the Nether affix entries explicitly (DD's dimension has none of its own); salvage at a salvaging table, reforge Tinkers tools at a simple reforging table. The selftest proves affixes land on a built Tinkers tool and survive `rebuildStats`.
- **Salvage feeds the farm (P10 L14, D-137).** Rare material keys imperium essence and epic material supremium essence; the act 4 quests `rare_salvage` and `supremium` depend on `salvage` and `epic_salvage`. YUNG fortress chests now also roll Iron's Nether loot (D-140).
- **Lootr (D-082).** Defaults: every DD chest is per player; keys make fresh dungeons, so no refresh.

## Quests (`dungeons`, order 26)
| Key | Row | Kind | Pays |
|---|---|---|---|
| `intro` | 0 | checkmark after `act3_slime_brass/dungeon_portal` | 20 xp |
| `basic_delve` | -2 | repeatable, 2 homeward pearls | basic key per teammate |
| `advanced_delve` | 0 | repeatable, bell + 2 pearls | advanced key per teammate |
| `salvage`, `reforge` | 0 | Apotheosis materials, simple reforging table | gem dust, 5 levels |
| `epic_salvage` | 0 | optional, epic material (P10 L14: the key to supremium essence, D-137) | 16 gem dust |
| `ignis_rekindled`, `monstrosity_rematch` | 2 | repeatable boss kills | advanced key per teammate |
| `ignis_book`, `monstrous_hat` | 2 | optional spell gear | 5 levels each |
| `burning_delve` | 4 | repeatable, bell + 2 pearls + 4 blaze rods | burning key per teammate; its chests pay act 5 loot (D-093) |
| `guardian` | 6 | optional, Ender Guardian kill | 5 levels |

The Bestiary gains `l8_mimic` (`tools/quests/bestiary.l8.jsonc`, row 16.5).

## How it was checked
See [act4-nether.md](act4-nether.md), "Expansion (P9, L8)".

## Review (P11, L20)
The hub held up: dependencies, rewards and acts match the loot (13 quests, no change in keys or layout). Two edits came from the act 4 review ([act4-nether.md](act4-nether.md#review-p11-l20)):
- `monstrous_hat` and the Ignis wizard armor now truly wait for act 5: Create: Wizardry's netherite deploying recipes, which skipped the netherite template, are gone (D-195), so the quest's `act5_blaze/netherite` dependency matches the recipes.
- `reforge` says what builds the simple reforging table, which now takes a Tinkers cobalt ingot (D-196).
