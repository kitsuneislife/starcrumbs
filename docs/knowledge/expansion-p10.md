> **Summary.** Charter for P10, the second expansion: six parallel lotes (L11–L16), one per act, that add few but strong mods, wire the mods into each other as a progression chain (advance in one mod to progress in another), push technology and automation, add one memorable event per act, and give every item a visible purpose. It reuses the P9 model ([expansion-p9.md](expansion-p9.md)) and states only what changes. Written by the orchestrator on 2026-12-12 from kitsuneislife's brief.

# P10 Expansion charter

## kitsuneislife's brief (2026-12-12)
- Another expansion round: **few mods, but high quality**, each adding a lot of content.
- **More technology and automation**, integrated with what exists.
- **Cross-mod progression**: advance in one mod to progress in another. His example: Draconic Evolution without its armor and tools, whose draconium feeds Tinkers, and whose fusion altars gate recipes behind an expensive craft plus real power.
- Quests that guide all of it; fun events; a fun progression.
- More quality of life, integration and polish; give the player a **reason** for each thing instead of "just throwing things in".
- Configure everything well and **use each mod to its full potential** (new pillar, below).

## The new pillar: depth before breadth
Added to [vision.md](../vision.md) as pillar 6 and to `AGENTS.md`: before adding a mod, use what the pack already has. A new mod enters only when no existing mod can deliver the experience, and then it must be configured to its full potential and tied to at least two existing systems. Every lote starts with a **depth audit** of the mods its act already ships: list the features no quest, recipe or system uses yet, and put the best of them to work.

## What every lote delivers
On top of the P9 quality bar (still in force, see [expansion-p9.md](expansion-p9.md#quality-bar-every-lote)):

1. **Depth audit** of its act's existing mods (table in its research note: feature, used today?, what P10 does with it).
2. **Progression chains:** at least three links where progress in one mod is the key to another (a mod's product is required in another mod's recipe, machine or Tinkers part). Each link is enforced by a recipe or gate, checked by the audit, and taught by a quest. Report each link as one line `A (thing) → B (what it unlocks)`; the orchestrator compiles them into `progression-chains.md`.
3. **Automation pull:** at least one goal of the act that is only practical with machines (a repeatable contract, a bulk recipe, a machine-only intermediate), and a Workshop hub quest for it.
4. **One event:** a memorable, repeatable happening tied to the act's theme (like P9's summer storms, festivals, Magma Tide), announced in chat, taught by a quest, safe for the island guard, with a console test.
5. **Purpose everywhere:** every item the act gates or adds says why it exists. Locked items get a tooltip line "Act N: how to unlock" and every new intermediate a line "Used for: …", via the lote's own client script and `tools/strings.d/<lote>.jsonc` (English and Portuguese).
6. **Quality of life and polish** found while playing the act in thought: missing recipes, tedious steps, unclear quests, JEI noise from hidden items.
7. **Few mods:** at most three new content mods per lote (libraries do not count), each with its research row; zero is a valid answer. The pack should stay under about 115 mod files.

## The six lotes

| Lote | Act | Theme | Hubs it owns | Candidate mods (start list, verify each) |
|---|---|---|---|---|
| L11 | 1 Spark | Onboarding, purpose and quality of life; the cozy loop pays into tech | `welcome`, `seasons_kitchen` | Sophisticated Storage (pairs with the backpacks already shipped), a Fuzs QoL mod already backed by Puzzles Lib (Easy Anvils, Easy Magic), Comforts |
| L12 | 2 Smeltery | Early automation: Create feeding Tinkers, Tinkers growth | `coop`, **`workshop`** (new) | Create: Mechanical Extruder (Create-native stone generator), Tinkers' Things or another Tinkers addon |
| L13 | 3 Slime & Brass | Brass logistics, trains between islands, Botania × Create | `bestiary` | Create: Steam 'n' Rails (sky rails between islands, co-op), Create Big Cannons only after a performance check |
| L14 | 4 Nether | Magic as a tech input: Iron's Spells, Botania, Apotheosis and Mystical Agriculture feeding each other and Tinkers | `dungeons` | none preferred; one magic add-on only if the depth audit shows a hole |
| L15 | 5 Blaze | Power and **Draconic Evolution** (see contract) | `market` | Draconic Evolution (+ Brandon's Core, CodeChicken Lib), 3.1.2 for Forge 1.20.1 on Modrinth |
| L16 | 6 End | Awakened and chaotic Draconic tier, the reactor, AE2 automating it all | `finale`, `ascension` | an AE2 energy bridge (Applied Flux or similar) only if AE2 must drive Draconic machines |

A mod named under a lote is reserved for it. Create Crafts & Additions stays the only power system (D-085 range, P9 L9); no lote adds a second one.

## The Draconic contract (L15 and L16)
L15 owns the mod, its jar, its config and its Act 5 content; L16 owns its Act 6 content in its own scripts. Both work in parallel, so this contract is fixed now:

- **Removed:** every Draconic tool, weapon, bow, staff, armor piece and their upgrades (all tiers): recipes removed, items hidden from JEI. Tinkers stays the star (pillar 1). L15 also judges the rest (dislocators, magnet, mob grinder, generator, grinder, energy infuser, crafting injectors) against the pillars and Waystones.
- **Kept and given a role:** draconium ore, dust, ingot and block; the energy core with its pylons and stabilizers (the island power bank); fusion crafting (core + injectors).
- **Draconium enters in Act 5** from play (Nether mining, a boss or a dungeon tier; never a passive source), becomes a **Tinkers material** (datapack: material, stats, traits, melting into a molten fluid, casting) at Act 5 strength, and feeds the Act 5 alloys.
- **Fusion crafting is the gate machine:** from Act 5 the key recipes need a fusion craft whose injectors need Forge Energy from Create Crafts & Additions. L15 moves the crafted End portal path (act5 end seal) behind one fusion craft.
- **Act 6 is L16's:** awakened draconium (fusion, needs Act 6 materials such as dragon or shulker parts), chaotic shards from the chaos guardian (keep its End island worldgen if it fits the shared vanilla End, D-028), Tinkers materials or modifiers from both, and the **draconic reactor** as a co-op event: building and stabilizing it together, with its explosion contained by the island guard. L16 writes its own fusion recipes in `kubejs/server_scripts/act6_draconic.js`.
- **Config keys L15 must leave for L16:** the chaos guardian and its island enabled, the reactor enabled, the awakened and chaotic items present. If L16 needs another key changed, it names it in its report; the orchestrator applies it at the merge.
- Fusion and energy recipe types must be mapped in the audit (`tools/audit/progression.d/<lote>.jsonc`, `stations`/`crafting_types`).

## Ownership
The P9 ownership table still holds ([expansion-p9.md](expansion-p9.md#ownership-to-merge-cleanly)) with these changes:

| Shared thing | Rule |
|---|---|
| Hub chapter files | Owned as in the table above. Others add quests through `tools/quests/<chapter>.l<n>.jsonc` with `"extends"`. |
| Hub fragment bands (every hub, including `workshop`) | L11 y 30–32, L12 y 33.5–35.5, L13 y 37–39, L14 y 40.5–42.5, L15 y 44–46, L16 y 47.5–49.5. A hub's owner may also use free space in its own file. |
| `tools/quests/workshop.jsonc` | Created as a stub by the orchestrator (order 25, the automation hub: one row of milestones per act); L12 owns and fills it. |
| Draconic Evolution | L15 (mod, config, Act 5); L16 (Act 6 content in its own scripts), per the contract. |
| Text, audit maps, tests, docs | Same as P9: `tools/strings.d/l<n>.jsonc`, `tools/audit/progression.d/l<n>.jsonc`, `tools/tests/act<N>.txt`, own act doc section `## Expansion (P10, L<n>)`, own hub doc, research note `docs/knowledge/research/notes/2026-12-12-p10-l<n>-<slug>.md`, own section of [ideas.md](ideas.md). |
| Orchestrator only | `docs/status.md`, `docs/index.md`, `docs/roadmap.md`, `CHANGELOG.md`, `docs/log/`, this charter, `progression-chains.md`. |

Reserved ranges: decisions L11 D-105–D-114, L12 D-115–D-124, L13 D-125–D-134, L14 D-135–D-144, L15 D-145–D-154, L16 D-155–D-164. Task ids `P10-L<n>-T<k>`. Branches `p10/l<n>-<slug>`.

## Gates
As in P9: `pwsh tools/build-quests.ps1`, `packwiz refresh`, `pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests` (one server at a time; the script queues on a mutex), then `pwsh tools/audit/audit.ps1`: 0 crashes, 0 ERROR/FATAL lines from the lote's changes, all tests pass, 0 skips, 0 late or unreachable items, 0 unmapped recipe types.

## Outcome (2026-12-13)
All six lotes merged into main; record in [log/2026-12-13.md](../log/2026-12-13.md) and the chain map in [progression-chains.md](progression-chains.md).
- Three lotes put their night event on the full moon. The merge gave each its own phase: full moon for the Slime Moon (act 3), third quarter for the Iron Tide (act 2), new moon for the Arcane Convergence (act 4). A new night event must take a free phase; the free phases are listed in progression-chains.md.
- L15 and L16 both mapped Draconic fusion crafting in the audit. The mapping is kept once, in `progression.d/l15.jsonc` (D-163).
- The lotes styled their purpose tooltips four different ways. The merge aligned them all to D-106: a gold unlock line, a dark aqua "Used for:" line, a gray mechanic line, and "Serve para:" in Portuguese.
- Portuguese terms are now consistent: the End is "Fim", ender items are "do Ender", and Draconic items are "draconium", because the mod ships no pt_BR names.
- Lesson for a P11: give each lote its event slot (moon phase, season) in the charter, and paste the tooltip pattern into every brief.
