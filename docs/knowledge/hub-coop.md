> **Summary.** The Co-op hub chapter (P9-L6, order 25, 2026-12-12): quests only two or more players can finish, visits between islands, waystones and sharestones that link them, the storm night and going further together. Covers the stages, the scripts that grant them, the layout bands for other lotes and what was tested. Decision D-059; mods D-055.

# Co-op hub

## Why
Every island is a team (Skyblock Builder team mirrored into an FTB Teams party by `kubejs/server_scripts/island_teams.js`), and the act chapters already share progress. This chapter rewards what a solo player cannot do: hosting and visiting, linking islands, splitting a job during a storm, and crossing into new dimensions side by side.

## Quests (`tools/quests/coop.jsonc`)
| Quest | Task | Stage source |
|---|---|---|
| Better Together | checkmark, after Act II's Hungry Smeltery | - |
| Open House | checkmark; the reward runs `/skyblock team allowVisit true` | - |
| Guest | visit another island with `/skyblock visit <team>` | `coop_visitor` |
| Host | someone from another island visits yours | `coop_host` |
| A Stone That Remembers, Waystone | craft a warp stone, then a waystone | - |
| Twin Stones (signature) | two sharestones: one at home, one on a friend's island | - |
| Storm Night | a pig turns into a zombified piglin while one islander is within 48 blocks of it and another stands within 5 blocks of a smeltery controller | `coop_storm_night` |
| Tide Watch (P10-L12) | two islanders within 64 blocks when their smeltery melts the Iron Tide's 32nd monster (`kubejs/server_scripts/act2_automation.js`, D-120) | `coop_tide_watch` |
| Copy That (P11-L18, optional) | craft a schematic table and a schematicannon: copy a friend's build with the schematic and quill, print it at home (D-179) | - |
| Into the Fire, Party of Two, The Far Shore | two islanders within 32 blocks in the Nether, a pocket dungeon, the End | `coop_together_nether`, `_dungeon`, `_end` |

Rewards are time savers (warp scrolls, ender pearls, homeward pearls, fire resistance), never raw power.

## Scripts
- `kubejs/startup_scripts/coop_events.js`: `SkyblockVisitEvent` (Skyblock Builder fires it before its own checks, so the handler skips own-team visits and closed islands unless the visitor is op, like the command does) and `LivingConversionEvent$Post` (pig to zombified piglin). The conversion handler also adds 1 to `#storm_gold` on the `starcrumbs_l6` scoreboard, which the console test reads.
- `kubejs/server_scripts/coop_hub.js`: every 100 ticks, pairs players of the same island in the three dimensions above.
- Each stage add calls FTB Quests' `StageTask.checkStages` so the quest completes at once.

## Travel between islands
Islands sat 8192 blocks apart until P13; since L25 they sit 256 apart in the Commons (D-253, [world-commons.md](world-commons.md)), so neighbours can bridge across and the co-op quests of `coop.l25.jsonc` reward it. `/skyblock visit` has a 3600-tick cooldown and only reaches islands whose team opened visits. Waystones (D-055) are the lasting link: a waystone you touched on a friend's island brings you back any time, and same-colored sharestones link for everyone. Waystones never cross dimensions, so the Nether and End seals still hold.

## Layout for other lotes
This file uses x 0 to 8, y -2 to 4.5 (*Copy That* at 6, 4.5). Other lotes add co-op quests with a fragment `{ "extends": "coop", ... }` in their own band, with `deps` on `together`:
| Band (y) | Lote |
|---|---|
| 6.5 to 8 | L5 (seasons, kitchen) |
| 9.5 to 11 | L7 (creatures) |
| 12.5 to 14 | L8 (dungeons, magic) |
| 15.5 to 17 | L9 (power) |
| 18.5 to 20 | L10 (AE2) |

Since P11-L23 (D-229) the fragments sit in rows by act instead of by lote: Act III at y 7 (L7 *Back to Back*, *Cold Shoulder*; L13 *Neighbour Line*, *Open for Business*), Act V at y 9.5 (L9 *Forge Party*). The L13 pair had been placed at y 37, far below the chapter. A new co-op quest joins its acts row; the band table above is history.

## Review (P11, L18)
The chapter rewarded visiting and linking islands but not sharing what an island built; *Copy That* adds that with Create's schematics, already act 2 (D-179). The Iron Tide no longer follows a visitor to a host's island (D-178). The P10 fragment coop.l13 sits at y 37, far below the other bands; it belongs to its lote, so the move is left to L23. Findings in [the L18 notes](research/notes/2026-12-13-p11-l18-act2-review.md).

## How it was checked
- `tools/tests/act2.txt`: the conversion handler counts a lightning-made zombified piglin [console-tested].
- Not tested in a console: the visit handler, the Tide Watch pair and the storm night itself (all need real players), the together checks, the Open House command as a player. They need a two-player client session [unverified in game].
