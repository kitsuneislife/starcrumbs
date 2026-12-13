> **Summary.** Raw review map for P11 lote L22: Act 6 "End", the finale and the Ascension post-game, played through in thought against the scripts, quest chapters, gateway data and the probe dump. It covers the findings table, the recipe links checked, the mod depth notes, the sources read and the dead ends. The outcome is recorded in [act6-end.md](../../act6-end.md#review-p11-l22) and D-214 to D-220.

# P11 L22 review: Act 6, finale, Ascension

Baseline before any change [measured, smoke 2026-12-13 09:59]: 204 `TEST PASS`, 0 `TEST FAIL`, 0 crash reports, 0 ERROR/FATAL lines, audit 0 skips, 0 late or unreachable, 0 unmapped.
After the changes [measured, smoke 2026-12-13 10:27]: 214 `TEST PASS`, 0 `TEST FAIL`, 0 crash reports, 0 ERROR/FATAL lines; audit 0 skips, 0 late or unreachable, 0 unmapped.

## Method
I walked the act as a team would play it: threshold, dragon, outer islands, the legendary forge, AE2, the Citadel, the Draconic tier, the Fellowship, the Last Gate, the epilogue, then the Ascension. For each step I read the quest text, the script or recipe behind it (probe dump `run/server/kubejs/probe/recipes.json`), and the jar data the step depends on (Cataclysm loot tables, Apotheosis enchanting stats, Gateways classes, Create Enchantment Industry lang). Every claim below is tagged.

## Findings

| Id | Area | Severity | Finding | Fix or reason left |
|---|---|---|---|---|
| F1 | Last Gate | break | The gate promises "one wave per act", but Act V "Blaze" had no wave: wave IV mixed Nether and blazes and wave V was the End [measured, `last_gate.json`]. The finale texts listed five acts. | Seven waves: Spark, Smeltery, Slime, Nether (wither skeletons, piglin brutes, hoglins), Blaze (the Forgemaster, blazes, magma cubes), End, then the Harbinger. Finale texts rewritten. D-214. |
| F2 | Last Gate | friction | Six fights in a row with no healing between them; only the "Where It Began" reward stocked food [measured]. | The Nether and End waves each give two golden apples; the Blaze wave 300 XP. D-214. |
| F3 | Apotheosis | break | Infused breath needs 40 eterna (`apotheosis:enchanting/infused_breath`), and the CEI infuser needs the same stats (eterna 80 in its own unit) [measured]. Shelves a void world can build stop at 30 (hell and sea shelves) or 37.5 (deepshelves need sculk); the 40 shelves need warden tendrils, and no warden or sculk source exists in the pack [measured: no recipe outputs either; inferred: no ancient city in a void world]. So the End shelves, the top of Apotheosis enchanting, were out of reach. | Botania mana infusion over an alchemy catalyst: dragon's breath → infused breath, 20,000 mana, one per bottle (the table gives three). D-216. Two optional quests teach it. |
| F4 | Island guard | friction | The guard denied griefing only for `cataclysm:` mobs. Gate blazes (Last Gate and every Ascension wave) shoot small fireballs, and a fireball sets fire through the mob griefing rule, so a gate fight could burn a wooden island [inferred from vanilla `SmallFireball`]. | Every mob carrying the Gateways key `gateways.owner` in its persistent data counts too [measured in `GatewayEntity.class`]. D-218. |
| F5 | Ascension | friction | Each Ascension pearl costs two void cores, but no Ascension wave paid any back; ender golems live only in the Citadel. The quest said "a good run drops enough to pay for the next one", true for witherite and ignitium only [measured]. | Every fifth wave also pays two void cores. Quest text says a run that reaches wave 15 pays for the next. D-217. |
| F6 | AE2 | friction | The power quest asked for a vibration chamber (burns fuel) while Create Addition FE is the island's power since Act 5 [measured]. | The quest asks for an energy acceptor, whose recipe now takes a C&A capacitor; the chamber is mentioned as the fallback. D-220. |
| F7 | AE2 / Draconic | missed potential | AE2 and the reactor parts were built from AE2 and vanilla items only: nothing from Create, Botania or Act 5 Draconic [measured]. | Five recipe links (D-215), see "Recipe links". |
| F8 | Purpose text | missed potential | No D-106 lines for the End items outside Draconic: void core, gauntlet, dragon scale, dragon head, shulker shell, witherite, certus, dragon's breath [measured: no client script names them]. | `kubejs/client_scripts/act6_purpose.js`: gold "Act 6:" lines, dark aqua "Used for:" lines, three JEI pages (bed bombing, shulker splitting, where void cores come from) and a gray Fellowship line on the two finale pearls. |
| F9 | Chronicle | missed potential | The credits jumped from the foundry to the End: neither the Act IV gate (the Wakening Ember) nor the Act V gate (the frame of twelve) had a line [measured, MILESTONES]. | Milestones `ember` (stage `blaze`) and `portal` (stage `end`), polled with the legend check; skipped when a later milestone is already recorded, so old worlds keep story order. D-219. |
| F10 | Bestiary | missed potential | No pages for the two End guardians [measured]. | `bestiary.l22.jsonc`: the Ender Guardian and the Chaos Guardian, y 69. |
| F11 | Quests | polish | "Hearts of the Golems" said two void cores go into the key; one does since D-161 [measured]. | Text rewritten (one for the key, two per Ascension, refunded every fifth wave). |
| F12 | Docs | polish | `act6-end.md` still listed six waves and two void cores in the key [measured]. | Rewritten in the Review section; Mechanic 3 table updated. |
| F13 | Bestiary | polish | Ignis and the Netherite Monstrosity (Act 4 and 5 bosses, back in the Ascension) have no pages. | Left: other acts' bosses; for L23. |
| F14 | Ascension | friction | Each pearl needs a dragon's breath, so a team that never bottled enough must respawn the dragon (four crystals) [measured]. | Left: one fight yields many bottles and the optional "Call It Back" quest teaches respawning [inferred]. |
| F15 | Ascension | missed potential | Team tiers stop at IV (wave 20); past it a run only feeds the board. | Left as an idea (ideas.md, Act 6 review). |
| F16 | Tooltips | polish | The ignitium "Used for:" line names the Wakening Ember (Act 4) and the Ascension pearl; an Act 4 lote may add its own line. | Kept; for L23 to merge if both appear. |
| F17 | Audit | polish | The MEGA 64M and 256M components were "never reachable" in the audit: their recipes need matter balls, which come from the AE2 condenser block, not a recipe [measured]. | `ae2:matter_ball` is an Act 6 source in `tools/audit/progression.d/l22.jsonc`; both components expected at act 6. |

Counts: 2 break, 5 friction (one left), 5 missed potential (one left), 5 polish (two left). [measured from this table]

## Recipe links
Each input was checked to come from Act 6 or earlier; the audit keeps 0 skips [measured after the change, see act6-end.md].

- Draconium core (Act 5, `modpack:act5/draconium_core`) → ME controller (`modpack:act6/links/controller`), bottom centre.
- Create Addition capacitor (Act 5 power) → ME energy acceptor (`modpack:act6/links/energy_acceptor`), in place of the copper ingot.
- Create precision mechanism (Act 3) → molecular assembler (`modpack:act6/links/molecular_assembler`), in place of the crafting table.
- Awakened draconium ingot (Act 6) → MEGA 256M cell component (`modpack:act6/links/cell_component_256m`), in place of four matter balls.
- Botania dragonstone (Act 5, Alfheim trade) → reactor focus ring (`modpack:act6/links/reactor_focus_ring`), in place of two diamonds.
- Dragon's breath + Botania mana (Act 3) → infused breath (`modpack:act6/links/infused_breath`) → Apotheosis end shelves.

Considered and left: manyullyn in the reactor stabilizer frame (six per frame on top of the chaotic fusion; too heavy for a part already gated by chaos shards); Tinkers dragon scales in Iron's dragonskin and End items in the ender rune (Iron's belongs to the Act 4 lote; noted for L23).

## Mod depth
- **Apotheosis**: the End shelves (endshelf, pearl endshelf, draconic endshelf, max eterna 45 to 50) were unused and unreachable (F3); now reachable and taught. Tinkers With Enchants lets Tinkers tools take those enchantments [measured: mod in `mods/`].
- **Gateways**: the Last Gate now uses `gateways:experience` and per-entity modifiers (the Forgemaster's gear set) like the Act 5 Ancient Forge.
- **Create Enchantment Industry**: its infuser reads the same Apotheosis stats, so it does not bypass F3 [measured, ponder text "Infuser also requires bookshelf support"].
- **AE2**: P2P tunnels, quantum bridge, spatial anchor and the condenser stay unused; the island runs on one network per team and the quests already cover wireless, spatial IO and MEGA cells. Left.

## Sources read
- Cataclysm 3.31 jar: `loot_tables/entities/{ender_golem,ender_guardian,ignis,netherite_monstrosity,the_harbinger}.json` (one void core per golem; Ignis three ignitium; the Harbinger one witherite block).
- Gateways to Eternity 4.2.6 jar: `GatewayEntity.class` (wave mobs get the persistent key `gateways.owner`), `NormalGatewayEntity.class`.
- Apotheosis 7.4.8 jar: `data/apotheosis/enchanting_stats/*.json` (max eterna per shelf).
- Create Enchantment Industry 2.5.4b jar: `lang/en_us.json` (infuser ponder), infusing recipe in the probe dump.
- Probe dump: Tinkers modifier recipes (Shulking, Unbreakable, Wings, Draconic, Shiny), AE2 and MEGA recipes, Draconic reactor parts, Botania elven trade and mana infusion.

## Dead ends
- Lowering the Apotheosis infusion requirement: rejected, because quanta and arcana reachable at 30 eterna are not measured, and a wrong number would still leave the recipe unreachable. The Botania route is deterministic.
- Gate mobs dropping void cores in the Ascension: ender golems at Ascension strength would turn every fifth wave into a Citadel; a fixed reward is clearer.
