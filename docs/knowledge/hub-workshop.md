> **Summary.** The Workshop hub chapter (P10, owned by L12, order 24, 2026-12-12): one row of automation milestones per act, each a goal only a running machine line can meet. Covers why it exists, the Act II row, the row layout by act (D-180) and what was checked. Decision D-121; the act 2 machines behind it are in [act2-smeltery.md](act2-smeltery.md#expansion-p10-l12).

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
The entry sits at (-3, 30), left of the rows; rows run top to bottom in act order (reordered in P11-L18, D-180) and left to right from x 0, spaced 2 to 2.5. Other lotes add their act's row by a fragment `tools/quests/workshop.l<n>.jsonc` with `{ "extends": "workshop", ... }` and `deps` on `workshop_open` plus their own act quest:
| Row (y) | Act | File |
|---|---|---|
| 30 | I | `workshop.l11.jsonc` |
| 33.5 | II | `workshop.jsonc` (owner) |
| 37 | III | `workshop.l13.jsonc` |
| 41.5 | IV | `workshop.l14.jsonc` |
| 44 | V | `workshop.l15.jsonc` |
| 48 | VI | `workshop.l16.jsonc` |

A new milestone goes on its act's row (extend it to the right), never in a band below Act VI, so the chapter keeps reading as one path from Act I to Act VI.

## Review (P11, L18)
The rows were out of act order: the entry and the Act II row sat at y 0, thirty rows above Act I. The entry moved to (-3, 30) and the Act II row to y 33.5, the band P10 had kept free for it; keys did not change, so progress is kept. The entry text is now a roadmap naming every act's milestones. Findings in [the L18 notes](research/notes/2026-12-13-p11-l18-act2-review.md).
## How it was checked
- `pwsh tools/build-quests.ps1` builds the chapter with no overlapping nodes [measured].
- The tide stage is granted by the same code the console test drives (`tools/tests/act2.txt`: forced tide, spawn pulse, melt counter); the 32-melt grant itself needs a real farm and players [unverified in game].
