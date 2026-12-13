> **Summary.** Raw research map for P10 lote L12 (Act 2 automation: Create feeding Tinkers, Tinkers growth, the Workshop hub), 2026-12-12. Holds the depth audit of the act 2 mods, every candidate mod checked with its verdict, what was read in jars and recipe dumps, the dead ends and the decisions (D-115 to D-122). The built result is in [act2-smeltery.md](../../act2-smeltery.md#expansion-p10-l12) and [hub-workshop.md](../../hub-workshop.md).

# P10-L12 research notes: Act 2 automation

All versions are for Minecraft 1.20.1 Forge 47.4.x with Create 6.0.8 and Tinkers' Construct 3.12.1.231, the pack's pins. Recipe facts come from the KubeJS probe dump (`run/server/kubejs/probe/recipes.json`) of main at `9c01a1c` [measured].

## Depth audit: act 2 mods already in the pack

| Mod | Feature | Used before L12? | What L12 does with it |
|---|---|---|---|
| Tinkers' Construct | Smeltery melting mobs (entity melting) | Yes, the act's core loop | The Iron Tide makes it the night's engine: melts during the tide are counted per island |
| Tinkers' Construct | Reinforcements (iron, gold, seared, obsidian, emerald) and the five armor protection modifiers | Reachable by hand at the casting table; no quest mentioned them | Poured only by a Create spout; two quests and a Workshop milestone teach them |
| Tinkers' Construct | Magnetic modifier (compass) | Reachable; never taught | Now an electromagnet (copper spool + iron rod), taught by a quest |
| Tinkers' Construct | Cast tool parts (pick head, small blade) as items | Only inside tools | They are the bits of Create's drill and saw |
| Tinkers' Construct | Fluid tasks and pumping from the drain | Pump quest only | The spout line is fed by the smeltery drain |
| Tinkers' Levelling Addon | Improvable levelling | Yes (L6) | Unchanged; the Tide farm is where weapons level |
| Create | Spout (filling) | Reachable since D-094; no act 2 quest | Central machine: andesite alloy and reinforcements |
| Create | Mechanical drill and saw (stonecutting on a belt) | Reachable; no quest | Bits from the smeltery; the andesite engine milestone |
| Create | Deployer, mechanical arm | Act 3 (brass) | Left to act 3 (L13) |
| Create Crafts & Additions | Rolling mill (rods, wire), spools | Reachable in act 2; only the act 5 power quests used them | Copper spool and iron rod make the electromagnet |
| TCIntegrations | `engineers_goggles` modifier (goggles on helmets) | Reachable, untaught | Left as is; noted for a later polish quest |
| TCIntegrations | `mechanical_arm` modifier, brass material | Act 3 | Left to L13 |
| FTB Quests | Item task screens accept automation | Used by the Market contracts | Workshop milestones count held items, so a line can fill them |

## Candidates checked

| Candidate | Source | Version checked | Verdict |
|---|---|---|---|
| Create: Mechanical Extruder (oierbravo, LGPL-3.0) | [Modrinth](https://modrinth.com/mod/create-mechanical-extruder) | `1.20.1-1.6.11-6.0.6` (2025-08-30), built for Create 6.0.6; the page says 1.20.1 gets "only critical issues" | Left: a cobble generator with a drill and a saw already makes cobble, gravel, sand and (with the mixer) andesite; a second generator block adds breadth, not depth. |
| Tinkers' Things (SlimeKnights, MIT) | [Modrinth](https://modrinth.com/mod/tinkers-things) | 1.3.4 (2026-09-22) | Left: Modrinth lists only TConstruct as a dependency, but the jar's `META-INF/mods.toml` declares `modLoader="lowcodefml"` and a mandatory `jsonthings` `[0.9.9,)`, and Json Things is still CurseForge-only (same finding as P9, D-062). |
| Tinkers' Ponder | [Modrinth](https://modrinth.com/mod/tinkers-ponder) | 1.2 (MIT), client required, server unsupported | Left: client-only, so the headless smoke cannot check it; its jar bundles Flywheel `1.0.6-beta-266`, which would override Create's bundled Flywheel 1.0.5. Idea kept for a client session. |
| Engineers Materials | [Modrinth](https://modrinth.com/mod/engineers-materials) | 1.20.1-1.1.1 (MIT), 874 downloads | Left: tiny adoption; its brass material collides with TCIntegrations' brass and its goggles modifier with `tcintegrations:engineers_goggles`. |
| Tinkers' Gears | [Modrinth](https://modrinth.com/mod/tinkers-gears) | 0.4.1 for Create 6.0.6 | Left: the page calls it an early preview being split into parts. |
| Tinkers' Thinking | [Modrinth](https://modrinth.com/mod/tinkers-thinking) | 0.2.4 | Left: staffs, pails, paxel, knife; off the act 2 theme and overlapping existing tools. |

Result: no new mod (D-115). Pack size unchanged.

## What was read in the jars and the dump

- **Reinforcements** are `tconstruct:casting_table` recipes with a consumed `tconstruct:pattern` cast: iron 90 mb `forge:molten_iron`, gold 90 mb `forge:molten_gold`, obsidian 1000 mb `tconstruct:molten_obsidian`, seared 250 mb seared or scorched stone; emerald uses an `obsidian_pane` cast and 25 mb molten emerald. Their melting recipes return the same amounts, so a spout recipe with equal amounts cannot duplicate metal [measured in the dump; arithmetic inferred].
- **Protection modifiers** take five reinforcements per level (projectile iron, magic gold, fire seared, blast obsidian; Reinforced takes emerald) [measured].
- **Magnetic** (`tconstruct:tools/modifiers/upgrade/magnetic` and `.../magnetic_armor`): one compass, one upgrade slot, max level 5 on tools, level 1 on worn armor, `allow_crystal` [measured]. The replacement keeps every field and swaps the input.
- **Mechanical drill and saw** (`create:crafting/kinetics/mechanical_drill|saw`): `[" A ","AIA"," C "]` with an iron ingot in the middle [measured]. Tinkers parts carry their material in NBT key `Material` (`MaterialItem.MATERIAL_KEY` seen in the jar's class constants) [measured in the class constant pool; the exact string `Material` inferred].
- **Andesite alloy** has three routes already: crafting (andesite + nuggets), mixing (andesite + nugget) and the Tinkers casting basin (`tconstruct:compat/create/andesite_alloy_iron`, 10 mb molten iron) [measured]. A spout route with 10 mb keeps the same ratio.
- **Damage types**: Tinkers melting deals `tconstruct:smeltery_heat` (message id `tconstruct.smeltery_heat`) and `tconstruct:smeltery_magic` [measured in the jar's data].
- **Spawn rules**: `Monster.checkMonsterSpawnRules` (vanilla) checks difficulty, darkness (sky and block light) and a valid floor; the tide uses it so a pack only rises where a natural zombie could [vanilla code, inferred].
- **Moon phases** (vanilla `DimensionType.moonPhase`): `(dayTime / 24000) % 8`, 0 full, 2 third quarter, 4 new. P10 shares them out: the Slime Moon (L13, act 3) takes the full moon and the Arcane Convergence (L14, act 4) the new moon, so the Iron Tide moved to the third quarter, two nights after each full moon (coordinator request at merge time, 2026-12-13).
- **Market overlap**: `tools/quests/market.jsonc` already has repeatable act 2 contracts for 256 iron and 512 andesite alloy, so the Workshop holds one-time milestones only (D-121).

## Dead ends

- Andesite alloy as a Tinkers material through a datapack: possible on the server, but its render and part textures cannot be checked headless. Moved to [ideas.md](../../ideas.md).
- Spout-only andesite alloy: removing the hand recipes would strand a player before the smeltery; kept all routes and added the spout as the cheap one.
- A Workshop "contracts" row: the Market already does repeatable bulk orders; doubling them would print rewards.

## Decisions

D-115 (no new mod), D-116 (reinforcements poured by a spout), D-117 (electromagnet), D-118 (drill and saw bits), D-119 (spout andesite alloy), D-120 (Iron Tide), D-121 (Workshop layout and milestones), D-122 (Foundry needs the spout line). Text in [decisions.md](../../decisions.md).
