> **Summary.** The Commons (P13 lote L25, D-253 to D-261): player islands 256 blocks apart in a spiral around the hub, each new player on their own island a few seconds after the first join, plains climate at home, home-radius rules at half the island distance, neighbour safety (no raids, a Wither that cannot break a neighbour's island, Nether portals that lead home), waystones in the Wilds and villages, and co-op across the sky. Part of the Archipelago ([world-archipelago.md](world-archipelago.md), [expansion-p13.md](expansion-p13.md)); raw sources in [research/notes/2026-12-13-p13-l25-commons.md](research/notes/2026-12-13-p13-l25-commons.md).

# The Commons

## Spacing and fit (D-253)
`config/skyblockbuilder/world.json5` sets `islandDistance` 256 and keeps every other generated default. Skyblock Builder places islands on a square spiral of grid slots: the hub takes (0,0), teams take (1,0), (1,1), (0,1), (-1,1), (-1,0), (-1,-1), (0,-1), (1,-1), then ring 2 and so on; slot centre = grid x 256 [measured, `Spiral`, `IslandPos`]. The spark island's middle is the slot centre + 6.

| Teams | Ring | Distance of the island middle from 0,0 |
|---|---|---|
| 1 to 8 | 1 | 250 to 371 |
| 9 to 24 | 2 | 506 to 733 |
| 25 to 29 | 3 (sides) | 774 to 931 |
| 30 on | 3 (corners), 4 | 1095 and more |

So **24 teams fit with their whole 128-block home inside 1000 blocks of 0,0, and 29 have their middle inside** [inferred from the measured formula]. Team 30 is the first in the Wilds; `commons.js` logs a warning when an island lands past 936 (1000 minus the 64-block plains half). A co-op pack rarely passes 8 islands.

Never change `islandDistance` in a world that has islands: Skyblock Builder stores grid slots and multiplies them by the current value on load, so every centre would move away from its blocks [measured, `IslandPos`].

## Your own island on first join (D-254)
`kubejs/server_scripts/commons.js`: 15 seconds after a player's first login (so the hub greeting plays first), a player with no island runs Skyblock Builder's own `/skyblock create` as themselves, which teleports them, gives the starter kit (per team, `inventory.json5`) and fires the mod's hooks. A per-player flag (`commonsBorn`) makes it happen once: a player who later leaves their island is not given another. Littlestar says "Home!" and the chat explains how to share a friend's island: the friend invites, the player runs `/skyblock leave` (pockets drop on the old island) then `/skyblock accept <island>` (Skyblock Builder refuses `accept` while the player has an island [measured, `AcceptCommand`]).
- The Welcome `claim` quest now says this and keeps `/skyblock create` as a silent fallback reward for anyone without an island; `createOwnTeam` stays true (D-005).
- `island_teams.js` needs no change: it mirrors whatever Skyblock Builder holds, so the new island gets its FTB party once.
- Cost: an island left behind keeps its spiral slot (`deleteTeamsAutomatically` is false, and leaving it on keeps builds safe).

## Home climate (D-255)
Each island (however it was made: first join, quest, command) gets `fillbiome ... minecraft:plains` over 96 x 96 blocks around its template origin (-42 to +53), every height, in 32-block boxes, once. The result is checked with `execute if biome` at the corners, middle, floor and ceiling; it retries 3 times and then logs an error. One island per 5 seconds, so a world with many islands does not stall. On the void overworld this only sets the climate (snow, grass colour, seasons); once L24 makes the overworld real terrain (`Default: true`), it keeps the home biome plains as D-007 wants.

## Home radius (D-256)
"Home" is half the island distance (128 blocks), read from `global.commonsHomeRadius()` in `commons.js`, so a home never reaches a neighbour. Used by the Iron Tide (`act2_automation.js`, was 512, D-178) and the Slime Moon kings (`act3_slime_brass.js` `a3OnOwnIsland`, was 1024, D-187). Checked and unchanged: the Debris Board and gate monument at the hub (D-089, D-098, no distance), gateways and the island guard (overworld-wide, no distance), Littlestar's `HOME_RANGE` 96 (inside 128), co-op pairs within 32 blocks.

## Neighbour safety (D-257, D-258)
- **Raids off** (`gamerule disableRaids true` on every server start): a raid is a village event, and with islands 256 apart a bad omen on one island would send waves past the next.
- **Wither guard** (`kubejs/startup_scripts/commons_guard.js`): a Wither remembers the island cell it was summoned in; while it (or its skull) is over another island cell of the Commons, it breaks no blocks (mob griefing denied, explosion block list cleared). It still fights and still hurts players. Its own cell and the Wilds stay vanilla. D-227 still says to summon it in the Nether.
- **Explosions and mob griefing** in general stay vanilla: a creeper is local, and each island is 256 blocks from the next.
- **Nether link**: see below.

### Nether link (D-258)
Island middles 256 apart are 32 apart in the Nether. Going in, vanilla takes the closest existing portal within a 16-block square of x/8, z/8 and builds a new one only when there is none; coming back it searches 128 blocks. Measured on the smoke server with pigs (they travel only to an existing portal), `tools/tests/p13-l25.txt`:
- **Portals at the island middles** (A at x -250, B at x 6): B's target is 32 blocks from A's Nether portal, out of reach, so B gets its own [measured, case 1].
- **Portals built 64 blocks toward each other** (A' at x -186, B' at x -58): B's target is 15 blocks from A's Nether portal, so vanilla brings B's traveller out of **A's** portal, and the way back from there leads to A's island [measured in the Wilds, case 3, where the fix is off].
- **The fix** (`commons_guard.js`): the traveller's overworld x, z is remembered on departure; on arrival in the Nether, if the portal they came out of maps to another island cell of the Commons, vanilla's own `PortalForcer.createPortal` opens a portal at their true x/8, z/8 and moves them into it (players get an action-bar line). Later trips find that nearer portal first, and its way back leads to their own island [measured, case 2: the pig comes out of a new portal within 8 blocks of its target, not A's, and a pig sent back through it lands at B'].
- Out of the Commons (the Wilds) portals stay vanilla.

## Travel: waystones (D-259)
`config/waystones-common.toml`: `frequency` 25 (wild waystones on), `spawnInVillages` and `forceSpawnInVillages` true, `generatedWaystonesUnbreakable` true (breaking a found one would give a free Act II waystone), `dimensionalWarp` still `DENY`, warp-stone recipe and free XP unchanged. `kubejs/data/modpack/forge/biome_modifier/l25_waystones_wilds_only.json` removes all six wild waystone features from every biome that is not `#modpack:wilds` (L24's tag), so none appear in the Commons. Until L24 merges, the tag does not exist and the modifier removes them everywhere.

**Hub waystone (done in L29, D-296):** the hub template holds one `waystones:waystone` two blocks east of the spawn point. On the first start `kubejs/server_scripts/waystones.js` names it "The Commons" and makes it Global, with no operator in creative, so every player can warp home to the hub from any waystone, warp stone or scroll. Its origin is "village", so it cannot be broken. `/archipelago selftest` (`tools/tests/p13-l29.txt`) checks it after a fresh start.

## Co-op across the sky (D-260)
Neighbours are close enough to bridge, so lines between islands run in the overworld (the Nether line of D-126 now serves fortresses and bastions; the co-op "Neighbour Line" follows the Parcel Train). `tools/quests/coop.l25.jsonc` (band y 72) adds three quests, stages from `commons.js` every 5 seconds:
- **Neighbours** (`coop_neighbours`): stand within 24 blocks of another island's middle. Cake.
- **Bridge Builders** (`coop_bridge`): stand or ride on something within 24 blocks of the midpoint between your island and a neighbour's (1.5 island distances at most), not flying. 32 scaffolding.
- **Lights Across the Sky** (`coop_lights`): the same at night with block light 10 or more. 8 lanterns.

## Tests
`tools/tests/p13-l25.txt`, run by `pwsh tools/smoke-server.ps1 -Tests`: island distance and home radius, raids off, two operator-made islands exactly 256 apart and both turned to plains, `/commons plains` on a desert square (middle, floor, ceiling, outside untouched), the Wither guard on its own, the next and a Wilds cell, and the three Nether cases. Command `/commons` (op): `selftest`, `island <name>`, `plains <x> <z>`, `born <player>`.

## Checked in L29
On real terrain (L24 merged), the L25 tests pass: the plains square, the first-join island on its template and the three Nether cases [measured, smoke `-Tests`]. Wild waystones: `/archipelago selftest` counts Waystones features per biome after the biome modifiers; none in the open sky, so none in the Commons [measured]. Village waystones: Waystones' own village feature targets vanilla pools, which Integrated Villages replaces, but Integrated Villages and IDAS place waystones of their own (2 in an airship village, the Tinker's Workshop and a castle) [measured]; they count as wild waystones for the quest (D-297).
