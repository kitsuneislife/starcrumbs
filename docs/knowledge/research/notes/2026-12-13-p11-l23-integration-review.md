> **Summary.** Raw review map for P11 lote L23: the vertical integration review of the six acts and the hubs after L17 to L22. It lists every finding with its severity and what was done, the probes behind them, and what was checked and left. The stable result lives in [integration-review.md](../../integration-review.md); decisions D-224 to D-233.

# P11 L23 review: integration across the acts

Baseline before any change [measured, smoke 2026-12-13 on base `38c8a4b`]: 247 `TEST PASS`, 0 `TEST FAIL`, 0 crash reports, 0 ERROR/FATAL lines; audit 0 skips, 0 late or unreachable, 0 unmapped, 781 act 1 nodes.
After the changes [measured, smoke 2026-12-13 11:17, `-Fresh -Dump -Tests`]: 252 `TEST PASS`, 0 `TEST FAIL`, 0 crash reports, 0 ERROR/FATAL lines; audit 0 skips, 0 late or unreachable, 0 unmapped, 780 act 1 nodes.

## Method
I read the climb as one game rather than six chapters: each act's gate quest and the first quest of the next, every recipe that crosses an act (the audit's act per item, plus probes for items the audit could not place), the reward and payout curve, every hub chapter's rows against the act order, the five moon events and their guards, the Portuguese and English texts for terms that drifted between lotes, the D-106 tooltip keys, and every server script for duplicate command roots and block-scoped `const`.

Tools (scratch, not kept): a quest-text dump per chapter, a layout dump per hub (x, y, deps), a recipe query over `run/server/kubejs/probe/recipes.json`, a Portuguese term scan, a `const` scan of nested blocks, a command root scan, and an audit probe that added `expect` lines for items with no act.

## Findings

| Id | Area | Severity | Finding | Fix or reason left |
|---|---|---|---|---|
| F1 | Recipes | break | Blazewood (Tinkers' Act V wood) casts from bloodshroom planks, but nothing grew bloodshroom: the blood slime sapling and grass seeds had no recipe and no loot [measured, probe]. | Ichor fills earth slime seeds and saplings into their blood kind in a spout (D-228); expects for blazewood and its material in Act V. |
| F2 | Recipes | break | The nether star had no mapped source, so the beacon, the augmenting table and the Gaia ritual read as unreachable [measured, probe]. The only loot is the Act VI End ship treasure. | The Wither (Act IV skulls and soul sand) is the source, mapped in the audit and given a bestiary page that says to summon it in the Nether (D-227). |
| F3 | Audit | friction | The audit ignored `tconstruct:material` ingredients, so the fake storage block (any metal) made the Tinkers anvil an Act I craft, and composite materials (slimeskin, enderslimeskin) never matched their base [measured]. | Material ingredients and `material_fluid` inputs are read as materials (D-233). Act I nodes 781 to 780. |
| F4 | Recipes | friction | Botania's manasteel tools, armor, livingwood bow and crystal bow were still craftable in Act III, a second tool line beside Tinkers that no quest or recipe used (the Act III half of D-204) [measured]. | Recipes removed and hidden in JEI; manaweave robes and the glass pickaxe kept (D-225). |
| F5 | Recipes | missed potential | The salvaging table (Act IV gate, D-087) took a vanilla iron pickaxe and axe, the one vanilla tool in the pack's recipes [measured]. | A Tinkers pick head and small axe head (D-226). |
| F6 | Economy | friction | The Market sold the basic blaze gate pearl at the foundry: live blazes, rods and burners in Act III, which the audit cannot see because gateways are not recipes [measured]. | Moved to the Act IV row after `blaze_rods` (D-232). |
| F7 | Economy | friction | The advanced key opened in the Market's Act V row, though Act IV hands one out and advanced dungeons hold Act IV loot (D-075) [measured]. | Moved to the Act IV row after `advanced_key` (D-232). |
| F8 | Hubs | friction | Co-op fragments sat in lote bands far from their act: the L13 pair at y 37, the L9 quest at y 15.5; the L22 End guardians at y 69 in the Bestiary [measured, layout dump]. | Moved to their act rows (D-229). |
| F9 | Hubs | polish | Ignis and the Netherite Monstrosity had quests and Dungeons rematches but no bestiary page (L22 F13). | Pages at the end of the Nether row (D-230). |
| F10 | Robustness | break | `/act2`, `/act3`, `/act4` and `/act5` are registered by several scripts each, with `.requires` on the root. Brigadier merges the roots and keeps the first requirement, so the operator check depended on load order [measured, root scan]. | Each top-level sub-command carries its own check (D-231, pitfalls.md). |
| F11 | Robustness | friction | Five `const` declarations inside loops or nested blocks of handlers (star shower, draconic injector, forge board, island teams); Rhino can throw on the second pass [measured, const scan]. | Changed to `let`. The star shower second iteration was at risk; the tests run with no player, so it never showed. |
| F12 | Terms | friction | Portuguese drift: "piscina de mana" beside "poço de mana", "ender" in lower case for the material, "pérola do Fim", and "End" left untranslated in three gate texts [measured, term scan]. | Unified to "poço de mana", "Ender" and "o Fim" (Botania's and Minecraft's own Portuguese terms). "piscina funda" in Act II is a water pool and stays. |
| F13 | Tooltips | polish | Act III and the Draconic tier used their own key shapes (`modpack.tip.act3.*`, `modpack.tip.l16.*`) and Act VI had two client scripts; the ignitium line lived in the Act VI script [measured]. | D-106 keys, one script per act, ignitium in Act IV (D-224). Text unchanged. |
| F14 | Docs | polish | D-056 says the Improvable modifier needs no book because paper needs Act III sugar cane, but Farmer's Delight bark makes paper in Act I [measured, probe]. | Dated note on D-056; the decision stands. |
| F15 | Events | polish | The comet follows a grounded player, so a player visiting another island draws the comet there [inferred, reading `cometCheck`]. | Left: the comet core breaks no blocks and the cooldown is per island, so it is a shared fight, not damage. |
| F16 | Botania | missed potential | The Gaia ritual is reachable in Act V but no quest names it. | Left as an idea (ideas.md, L23). |

**Counts:** break 3 (F1, F2, F10), friction 7 (F3, F4, F6, F7, F8, F11, F12), missed potential 2 (F5, F16), polish 4 (F9, F13, F14, F15).

## Checked and kept
- **Act transitions.** Each gate quest names the next act and grants its stage; the first quest of each act depends on the gate. No transition leaves the player without a next quest [measured, quest dump].
- **Moon calendar.** Star Shower 1, Iron Tide 2, Slime Moon 0, Convergence 4, Comet Night 7: no collision [measured]. Tide and Slime Moon spawn within 512 and 1024 blocks of the player's island (D-178, D-187); the comet logs per island; the shower and convergence place nothing.
- **Reward curve.** Quest XP per act chapter 11, 35, 84, 120, 143, 177 levels; contract payouts rise from 8 to 32 emeralds [measured].
- **Brass and D-185.** The mixer route (slime and a heated mixer) is Act IV, but smeltery brass is Act III, so brass stays Act III [measured, audit].
- **Ender rune.** Four pearls in a mixer (Act IV) or ender essence casting; fits the first pearls.
- **Dragonskin.** An Ender Dragon drop (Act VI), used by the dragonskin spell book and the Tinkers dragon scale material; already tied in.
- **Workshop hub.** Rows already follow the act order (D-180).

## Dead ends
- The audit throws on a duplicate `expect` key, so the probe ran on a copy of `audit.ps1` with the throw relaxed; the copy and probe map were deleted after each run.
- A recipe query anchored with `^...$` matched nothing (ids sit inside longer lines); unanchored works.

## Gate
`build-quests` (15 chapters, 444 quests, 1658 lang keys), `packwiz refresh`, the smoke above and the audit: all green. The five new checks (`integration_selftest` in acts 3, 4 and 5) pass. Blazewood, its material and the blood slime sapling and seeds are reachable in Act V and not by Act IV [measured, `-ListAct`]. Not covered: tooltips, JEI hiding and quest layout need a client.
