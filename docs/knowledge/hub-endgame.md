> **Summary.** The post-game after the Finale (P9 lote L10): the victory monument, the Ascension (an endless Gateways trial that calls back Ignis, the Netherite Monstrosity and the Harbinger), team tiers and a public board, chronicle sharing, boss scaling to party size, and AE2 megaprojects. Chapter `tools/quests/ascension.jsonc`; script `kubejs/server_scripts/act6_postgame.js`. Decisions D-098 to D-102.

# Endgame hub: Ascension

## The loop
1. **Monument** (D-098). When the Last Gate completes, `/act6 victory` raises a purpur pillar, a dragon head and a glowing sign (team name, "closed the Last Gate", the day) where the pearl was used. It only fills air within 3 blocks of that spot, and tells the summoner if there was no room; `/act6 monument <player>` (permission 2) retries.
2. **The key** (D-099). `gateways:gate_pearl{gateway:"starcrumbs:ascension"}`, recipe `starcrumbs:ascension`: dragon's breath, two void cores, a witherite ingot (the Harbinger's block gives 9) and an ignitium ingot. The Fellowship check of the Last Gate applies (`finaleGate` in `act6_end.js`).
3. **The Ascension** (`kubejs/data/starcrumbs/gateways/ascension.json`, `gateways:endless`).

| Waves | What comes |
|---|---|
| every wave | 2 wither skeletons, 2 blazes, 2 endermapteras; +12 % health and +5 % damage per wave (up to 40), one more wither skeleton every 2 waves (up to 15) |
| 5 | Ignis (`starcrumbs_ascension`) |
| 10 | Netherite Monstrosity, plus an elytra |
| 15 | the Harbinger, awake, plus a dragon head |
| 20 | a silence armor trim template |
| every 5th | `/act6 ascend <summoner>` (one tier), 4 shulker shells and 2 void cores (P11 L22, D-217: the key pays itself back) |
| every 10th | 4 medium chaos fragments (P10 L16) |

   Rules as the Last Gate (player damage only, leash 40, mobs removed on failure); failure gives Weakness for 1 minute.
4. **Tiers**. Opening an Ascension pearl starts a run (counter 0). Each tier adds to the run and the team's total; the best run is the team's Ascension. Stages `ascended_1` to `ascended_4` go to online members and are re-synced at login; the first tier records the chronicle milestone `ascension`. A new best is broadcast.
5. **Board and chronicle** (D-101). `/act6 ascensions` lists teams by best run (then total); `/act6 chronicle [player]` prints a team's chronicle and Ascension line. Both need no permission.

## Fair fights (D-100)
`EntityEvents.spawned` scales a `cataclysm:the_harbinger`, `ignis` or `netherite_monstrosity` tagged `starcrumbs_last_gate` or `starcrumbs_ascension`: max health x0.6 alone, x0.8 for two, x1.0 for three, +0.15 per player past three (non-spectators within 48 blocks), then tags it `starcrumbs_scaled` so a reload does not scale it twice. Wild bosses keep their stock health.

## Chapter "Ascension" (order 31)
Row 1: The Monument (checkmark) → The Key That Comes Back (pearl, NBT) → Ascension I to IV (stage tasks; rewards XP, two totems, an enchanted golden apple, a dragon egg). Row 2, optional: Tell the Others (`/act6 chronicle`), The Board, The Assembler Matrix (ExtendedAE), Endless Cobblestone (MEGA bulk cell), 256 Million, A Shell Farm (64 shells; shulker duplication). Row 3, optional (P10 L16, D-162): Chaos Tithe (four medium chaos fragments, paid every 10th wave), The Heart of the Island (1,000,000,000 FE; a reactor goal).

## Data
World data `act6` (server persistent data): `gates.<team>` = last pearl position, `ascension.<team>` = `run`, `best`, `total`, `name`. Solo players without an FTB team are keyed by UUID.

## Tests
`act6 selftest` adds: the party factor, tiers per wave count, sign-safe team names, run/best/total counters and the board on a fake team, the monument at fixed coordinates (pillar, head, sign), the Ascension recipe and gateway loaded. `tools/tests/act6.txt` adds: a gate Harbinger and an Ascension Ignis tagged `starcrumbs_scaled`, a wild Harbinger left alone, the new commands parsing, and `locate structure mes:enderwatch_tower` from the End.

## Needs an in-game playtest
The difficulty curve past wave 10 and whether wave 20 is reachable for a crowned trio; the monument's look and the sign text; Ignis and Monstrosity terrain damage on the island until D-103 is applied; that endless-gate rewards fire on every fifth wave as configured.
