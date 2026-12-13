> **Summary.** The vertical integration review of the whole climb (P11 lote L23, 2026-12-13), run after the six act reviews (L17 to L22) merged. It reads the six acts and the hubs as one game: what each act hands to the next, where an item arrives too early or never, and whether the hubs, events and texts follow the act order. Decisions D-224 to D-233; findings table and evidence in [the L23 notes](research/notes/2026-12-13-p11-l23-integration-review.md).

# Integration review (P11, L23)

## The climb, act by act

Each act hands the next one a material, a machine and a reason to leave. The [progression](progression.md) table holds the plan; this is what the pack does after P11 [measured on the gate run of 2026-12-13 unless marked].

| Act | Tinkers tier | What it hands to the next act | Gate (story) |
|---|---|---|---|
| 1 Spark | T0 | Seared bricks, a part builder, a farm in the seasons, paper from tree bark, the first fallen stars | The team builds a smeltery: "the furnace is hungry" opens Act II |
| 2 Smeltery | T1 | Mob-melted iron, copper, gold, rose gold and emeralds; Create's andesite tier; the Market and its contracts | The foundry (pump, mixer, plate armor, spout line), and "something sticky is waiting" |
| 3 Slime & Brass | T2 | Slime and slimesteel, brass, Botania mana, the basic dungeon key, trains | The Nether Sigil, assembled on a belt, unseals the portal |
| 4 Nether | T3 | Cobalt, amethyst bronze, Iron's spells, Apotheosis gems, ignitium from Ignis, the Wither's nether star | The Wakening Ember brings blazing blood home |
| 5 Blaze | T4 | Manyullyn, hepatizon, knightslime, blazewood, terrasteel, Draconic power, the frame of twelve eyes | The Act V gate grants the `end` stage |
| 6 End | T5 | Dragon scales, shulker shells, ender slime, awakened draconium, AE2 | The Last Gate, then the Ascension |

**Hubs follow the acts.** Each hub reads top to bottom (or left to right) in act order and each quest opens with the act quest it depends on: the Workshop rows sit at y 30, 33.5, 37, 41.5, 44 and 48; Co-op now has Act III at y 7 and Act V at y 9.5; the Bestiary has one row per act, with the Nether bosses closing row y 6 and the End guardians under the Act VI row; Market offers and Island Contracts each keep one row per act.

**Events own a moon phase each.** Star Shower phase 1 (Act I), Iron Tide phase 2 (Act II), Slime Moon phase 0 (Act III), Arcane Convergence phase 4 (Act IV), Comet Night phase 7 (Act V). No two share a night. The two that spawn mobs near an island are guarded to the player's own island (D-178, D-187); the Star Shower and the Convergence place and break nothing; the comet core breaks nothing either.

**Rewards grow with the climb.** Quest XP per chapter: Act I 11 levels, Act II 35, Act III 84, Act IV 120, Act V 143, Act VI 177 (plus raw XP). Contract payouts: 8 to 12 emeralds in Act II, 12 to 24 in Act III, 20 to 24 in Act IV, 16 to 32 in Act V, 32 in Act VI.

## Decisions

- **D-224 One purpose script per act, all on the D-106 keys.** The act 3 lines moved from `modpack.tip.act3.*` and the Draconic lines from `modpack.tip.l16.*` to `modpack.purpose.act3.*` and `modpack.purpose.act6.*`, text unchanged; `act6_draconic.js` (client) merged into `act6_purpose.js`; the ignitium line moved to the Act 4 script.
- **D-225 Act III Botania gear leaves the pack** (the act 3 half of D-204): manasteel tools and armor, the livingwood bow and the crystal bow.
- **D-226 The salvaging table takes a Tinkers pick head and small axe head**, not vanilla iron tools.
- **D-227 The Wither is the Act IV source of nether stars.** The beacon, the Apotheosis augmenting table and the Gaia ritual (pylons and terrasteel in Act V) follow from it. It gets a bestiary page that says to summon it in the Nether.
- **D-228 Ichor turns earth slime seeds and saplings into their blood kind** in a spout, so bloodshroom grows and blazewood can be cast (Act V).
- **D-229 Hub fragments sit in their act's row**, never in a lote band far from the chapter.
- **D-230 Ignis and the Netherite Monstrosity get bestiary pages.**
- **D-231 A shared root command never carries the operator check**; each top-level sub-command does.
- **D-232 The blaze gate pearl and the advanced key are sold from Act IV.**
- **D-233 The audit reads Tinkers material ingredients as materials** and composite materials as needing their base material.

Full text and reasons in [decisions.md](decisions.md).

## Checked and kept

- **Brass in Act IV (D-185).** The smeltery route makes brass in Act III; the heated mixer route needs Act III slime and an Act IV blaze burner, so it opens nothing early and blocks nothing [measured, audit].
- **Iron's ender rune** comes from four ender pearls in a mixer (Act IV); ender spells fit the act of the first pearls. **Dragonskin** drops from the Ender Dragon (Act VI) and feeds the dragonskin spell book and the Tinkers dragon scale material.
- **Act transitions.** Every gate quest grants or names the next act's first step and ends on a line that pulls forward.
- **Paper (D-056).** Farmer's Delight tree bark makes paper in Act I; D-056's aside about sugar cane is outdated, the decision stands (dated note in decisions.md).

## Left open

- A comet can fall over a player visiting another island (it follows the grounded player); it breaks no blocks, so a shared fight is acceptable.
- The Gaia ritual has no quest; it is reachable in Act V and left for a later lote ([ideas.md](ideas.md)).
- Player-facing checks still need a client: tooltips, JEI hiding, quest layout.
