> **Summary.** The Workshop hub chapter (P10, owned by L12, order 25, 2026-12-12): one row of automation milestones per act, each a goal only a running machine line can meet. Covers why it exists, the Act II row, the layout bands for the other P10 lotes and what was checked. Decision D-121; the act 2 machines behind it are in [act2-smeltery.md](act2-smeltery.md#expansion-p10-l12).

# Workshop hub

## Why
Each act chapter teaches a machine once; nothing asked players to keep it running. The Workshop asks for throughput: amounts a hand cannot reach in a sitting, or an event a hand cannot keep up with. It opens after Act II's *Water Power* (the first Create rotation). Milestones are one-time and count items held or a stage; repeatable bulk orders stay in the Market's Island Contracts ([hub-market.md](hub-market.md)), so the two never pay twice for one factory.

## Quests (`tools/quests/workshop.jsonc`)
| Quest | Task | Needs | Reward |
|---|---|---|---|
| The Workshop | checkmark | Act II *Water Power* | 20 XP |
| The Andesite Engine (Act II) | hold 256 andesite alloy | *Bits from the Smeltery*, *The Spout Line* | large water wheel, 5 levels |
| The Poured Armory (Act II) | hold 20 iron reinforcements | *Poured Protection* | 8 obsidian panes (emerald reinforcement casts), 5 levels |
| Ride the Iron Tide (Act II, gear) | stage `act2_tide_rider`: 32 monsters melted by one island in one tide | *The Iron Tide* | copper spools and iron rods (two Magnetic levels), 8 levels |

Rewards are time savers, never raw power.

## Scripts
`kubejs/server_scripts/act2_automation.js` grants `act2_tide_rider` (and the Co-op `coop_tide_watch`) and calls FTB Quests' `StageTask.checkStages` so the quest completes at once.

## Layout for other lotes
Rows run left to right from x 2.5, spaced 2.5. Other lotes add their act's row by a fragment `tools/quests/workshop.l<n>.jsonc` with `{ "extends": "workshop", ... }`, `deps` on `workshop_open` plus their own act quest, in the bands of [expansion-p10.md](expansion-p10.md):
| Band (y) | Lote |
|---|---|
| 0 to 8 | L12 (act 2, owner rows in this file; its charter band 33.5 to 35.5 stays free) |
| 30 to 32 | L11 |
| 37 to 39 | L13 (act 3) |
| 40.5 to 42.5 | L14 (act 4) |
| 44 to 46 | L15 (act 5) |
| 47.5 to 49.5 | L16 (act 6) |

## How it was checked
- `pwsh tools/build-quests.ps1` builds the chapter with no overlapping nodes [measured].
- The tide stage is granted by the same code the console test drives (`tools/tests/act2.txt`: forced tide, spawn pulse, melt counter); the 32-melt grant itself needs a real farm and players [unverified in game].
