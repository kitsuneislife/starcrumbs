> **Summary.** Raw research for P10 lote L14 (Act 4, magic as a tech input): the depth audit of the act 4 magic mods, the holes it found (no mithril in a void world, Mystical Agriculture and Iron's gear outclassing Tinkers, Iron's Nether loot missing YUNG fortresses), the chains and the event chosen, and the dead ends. Decisions D-135 to D-142 in [decisions.md](../../decisions.md); the design in [act4-nether.md](../../act4-nether.md#expansion-p10-l14).

# P10 L14: Act 4 magic as a tech input (2026-12-12)

Tags: [measured] = read in a jar, a config, the recipe and tag dump (`run/server/kubejs/probe`) or a fetched page; [inferred] = judgement; [unverified] = an unopened search summary or not tried in game.

## How it was before
- Act 4 already had a magic row: arcane essence (gate recipe), the scroll forge, cinder essence from melted blazes, Apotheosis gems and sockets, eight Mystical Agriculture crops, the Ignis spell path (P9 L8). The audit on main: 0 skips, 0 late or unreachable, 0 unmapped, 3481 act 4 nodes [measured].
- The mods met each other mostly through the smeltery. Botania, Create: Wizardry's liquid mana and Apotheosis salvage did not feed any other mod [measured in the dump].

## Depth audit
| Feature | Used today? | What P10 L14 does with it |
|---|---|---|
| Iron's mithril (ingot, upgrade orbs, weave, rings) | no: mithril ore and arcane debris do not generate in the void world; the audit reached upgrade orbs only through its sequenced-assembly blind spot [measured] | smeltery alloy of cobalt, arcanium and liquid mana (D-136) |
| Construct's Casting mithril Tinkers material (tier 4, 1350 durability, netherite mining, traits sorcerous / mana upgrade / mana protection) | no (no mithril) [measured, jar `tinkering/materials`] | cast at 950 degrees in act 4 (D-136) |
| Construct's Casting arcanium (melted arcane ingot) | as a material only | the alloy's second input |
| Create: Wizardry liquid mana (heated mixing, 4 arcane essence + water) | arcane ingot filling, blank runes, cauldron assembly | now needs Botania mana powder (D-135); feeds the mithril alloy; Workshop pull (D-141) |
| Create: Wizardry mithril nugget (rings) | no: only from crushed mithril ore [measured] | a mechanical saw cuts a mithril ingot into nine (D-136) |
| Botania mana powder (mana infusion of gunpowder, redstone, glowstone or sugar) | no consumer outside Botania | half of liquid mana (D-135) |
| Apotheosis salvaging: common to mythic materials | reforging only | rare and epic materials key Mystical Agriculture tiers 4 and 5 (D-137) |
| Apotheosis gem cutting, spawner modifiers (26), infusion enchanting | yes, act 4 enchanting row | unchanged |
| Mystical Agriculture essence tiers (imperium for gold seeds, supremium) | 4 lower essence + crystal, no gate | + rare / epic material (D-137) |
| Mystical Agriculture gear (inferium to awakened supremium tools, weapons, armor) and 56 augments | reachable in act 4; supremium armor with augments outclasses Tinkers [measured, inferred for the balance] | recipes removed, hidden in JEI (D-138); MA 7 has no gear toggle in `mysticalagriculture-common.toml` [measured] |
| Mystical Agriculture soul extraction (33), soulium spawner (19), enchanter (39), awakening (19) | soulstone source only | unchanged; awakening only made gear, now gone |
| Iron's crafted melee weapons (amethyst rapier, boreal blade, spellbreaker, twilight gale, frosted helve, autoloader crossbow) and the two repairs (legionnaire flamberge, hellrazor) | reachable; L8 removed only Cataclysm: Spellbooks' blades (D-078) | removed and hidden (D-138); staffs, mage armor, rings, books stay |
| Iron's Nether loot modifier (`additional_nether_loot`: arcane essence 75%, scroll 60%, rune 15%, curio 7.5%) | targets vanilla `nether_bridge` and bastion tables only, so YUNG fortresses (D-076) never got it [measured, jar `loot_modifiers`] | a pack loot modifier adds YUNG's six fortress chest tables (D-140) |
| Iron's spell griefing | `spellGriefing = false` in the world server config [measured] | nothing to guard |
| Gateways (pearl gates, `GateEvent` Opened/Completed on the Forge bus) | acts 3, 5, 6 | not used for the event: `open_gateway` needs a player placer, so no console test (act 5 note) [measured] |
| Moon phase (vanilla, `day % 8`) | not used | the Arcane Convergence (D-139) |
| Artifacts, Dimensional Dungeons | P9 L8 tables and rules | unchanged; dungeon salvage now matters to farming |

## Chains chosen
1. Botania mana powder → liquid mana (Create: Wizardry heated mixer): `modpack:act4/mana_from_powder`.
2. Liquid mana + molten cobalt + molten arcanium → molten mithril → upgrade orbs, Wizardry rings (saw nuggets) and mithril Tinkers parts: `modpack:act4/mithril_alloy`, `/mithril_material`, `/wizardry_mithril_nuggets`.
3. Apotheosis rare / epic material (salvaged dungeon and fortress gear) → imperium / supremium essence → gold seeds and the top farmland: `modpack:act4/imperium_essence`, `/supremium_essence`.

Each is enforced by a recipe (the stock one removed), checked by the audit (`tools/audit/progression.d/l14.jsonc` expect) and by `/act4 selftest`, and taught by an act 4 quest.

## Event candidates
| Candidate | Taken/left |
|---|---|
| An "Arcane Rift" gateway of Iron's spellcasters | left: cannot be opened from the console, so no test; the event would cost a crafted pearl, not arrive by itself |
| A mana storm that drops falling blocks | left: unsafe for islands |
| Arcane Convergence on new-moon nights (moved off the full moon, which the L13 Slime Moon owns) (announced, monster essence drops, one island claim per moon paying arcane salvage) | taken: free, repeatable every 8 days, testable with `time set`, touches no block or mob |

## Sources and searches
- Jars read [measured]: `irons_spellbooks` (loot modifiers, loot tables, entity list), `constructs_casting-2.2.5` (material definitions, stats, traits, modifiers), `GatewaysToEternity-1.20.1-4.2.6` (command and event classes), `YungsBetterNetherFortresses-1.20-Forge-2.0.6` (chest tables).
- Recipe and tag dump of main (9993 recipes) with a scratch query script [measured].
- Search "Iron's Spells mithril skyblock no ore alloy": no pack solving it; Arcane Debris was replaced by mithril ore in current Iron's versions ([minecraft-guides arcane debris](https://www.minecraft-guides.com/mod/irons-spells-and-spellbooks/wiki/arcane-debris/), [mithril](https://www.minecraft-guides.com/mod/irons-spells-and-spellbooks/wiki/mithril/)); an addon, [Create Iron's Spells Recipe](https://www.curseforge.com/minecraft/mc-mods/create-irons-spells-recipe), lists an incomplete mithril ingot for sequenced assembly [unverified, not opened]. Left: a new mod for one recipe.
- Search "Mystical Agriculture supremium armor overpowered disable gear": the [Modrinth page](https://modrinth.com/mod/mystical-agriculture) mentions a gear section in the config; the 1.20.1 config here has none [measured], so the recipes go by KubeJS.

## Dead ends
- `mind.recall` for earlier magic decisions: the companions MCP failed to connect this session.
- Construct's Casting's own arcanium alloy needs `#constructs_casting:arcanium_base`, which holds only `minecraft:barrier` [measured]: arcanium comes from melted arcane ingots.
- An FTB fluid task cannot be met with a Wizardry mana bucket (no bucket item in the dump [measured]): the liquid mana quests use a Task Screen, as the Market contracts do.

## Decisions
D-135 to D-142 in [decisions.md](../../decisions.md).
