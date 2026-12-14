> **Summary.** Charter for P9, the expansion of the six acts by six parallel lotes (L5–L10), one per act, each also owning one cross-cutting theme and hub. It fixes the themes, the mods each lote owns, the files each lote may touch, the reserved id ranges and the quality bar, so the lotes stay coherent and merge cleanly. Written by the orchestrator on 2026-12-12 from kitsuneislife's brief ("expand the acts, more fun, more tech and automation, fill the gaps, surprise me").

# P9 Expansion charter

## Why
The six acts are built (P2–P7) on 51 server mods. The spine works, but each act is thin: few mods, few side activities, and little that pulls players into automation. P9 makes every act richer without breaking the pillars in [vision.md](../vision.md):

1. **Tinkers stays the star.** No added mod gives tools or armor that beat Tinkers; where a mod adds tools (knives, rods, swords), hide or gate them and make Tinkers parts fit its tags instead.
2. **Resources come from play.** No sieves, no resource trees, no passive generators that print metal.
3. **Co-op.** Every lote adds at least one thing that is better with a friend.
4. **Every mod earns its place.** Budget: about 8 content mods per lote plus their libraries; the pack should stay under about 130 mod files.
5. **Readable.** Every new mechanic is taught by a quest, in English and Portuguese.

kitsuneislife asked for two directions on top: **fun** (cozy, playful, surprising things) and **technology and automation** (players should want machines, not only be allowed them). Each lote also does a **fine-mesh pass** on its act: gaps, unreachable items, weak quests, missing tests, open risks.

## The six lotes

| Lote | Act | Cross-cutting theme it owns | Hub it owns | Signature to surprise (proposal, the lote may find better) |
|---|---|---|---|---|
| L5 | 1 Spark | Cozy farming, cooking, fishing, seasons | **Seasons & Kitchen** (new, order 21) and `welcome` | The Island Almanac: season-aware festivals and a winter you prepare for |
| L6 | 2 Smeltery | Early automation, island life, Tinkers growth, co-op | **Co-op** (new, order 23) | Tools that grow with you, and island-to-island travel for friends |
| L7 | 3 Slime & Brass | New creatures, brass-era logistics | **Bestiary** (existing, owner of `bestiary.jsonc`) | Every new monster melts into something useful; bestiary tiers |
| L8 | 4 Nether | Magic depth, dungeons and loot | **Dungeons** (new, order 24) | Dungeon delves per key tier with bosses and trophies |
| L9 | 5 Blaze | Advanced tech, power and economy | **Market** (existing, owner of `market.jsonc`) | Island Contracts: repeatable bulk orders that reward automation |
| L10 | 6 End | Endgame tech, post-game | `finale` | A post-game worth playing: NG+ gate, monument, a sky fleet if it runs well |

### Candidate mods per lote
Candidates are a starting list, not orders. Each lote must verify Forge 1.20.1 and Create 6.0.8 compatibility, side, license and Modrinth availability (CurseForge-only only with a reason, D-003), and may drop a candidate or add another that fits its theme. A mod listed under one lote is **reserved** for it: no other lote adds it. A lote that adds an unlisted mod names it in its report; the orchestrator removes duplicates at the merge.

- **L5:** Farmer's Delight (and its Create automation, e.g. Create: Slice & Dice), Aquaculture 2 (fishing as a sieve-free trickle), Supplementaries (or Amendments), Comforts, a food-variety mod (Spice of Life: Carrot Edition or similar), Cooking for Blockheads or similar; Serene Seasons crop fertility for every new crop; Stardew HUD tuning.
- **L6:** Waystones (travel between islands), Sophisticated Backpacks / Storage (or Functional Storage), a Tinkers levelling or modifier addon (Tinkers' Levelling Addon, Tinkers' Things or similar), andesite-era Create addons (Create Connected, Copycats+, Create Deco or similar), Jade/JEI addons for readability.
- **L7:** Creature mods that suit islands and dungeons (Mowzie's Mobs, Born in Chaos, Friends & Foes or similar; no CurseForge-only Alex's), brass-era Create logistics addons, Botania or bee add-ons only if they respect "no waiting".
- **L8:** Iron's Spells add-ons, Artifacts (curios as dungeon loot, never better than Tinkers), structure mods that fit the real Nether (YUNG's Better Nether Fortresses or similar), Dimensional Dungeons and Lootr tuning, Apotheosis-on-Tinkers checks.
- **L9:** Create: Crafts & Additions or Create: New Age (pick one power system), Create: Enchantment Industry (liquid XP into Tinkers and Apotheosis), economy or contract tooling only if quests and KubeJS cannot do it.
- **L10:** AE2 add-ons (ExtendedAE, AE2 wireless terminals, MEGA Cells or similar), End content that keeps the shared vanilla End and the crafted portal (D-028, D-036), airships (Valkyrien Skies + Eureka, or Create: Aeronautics if it exists for 1.20.1) only if a performance check passes.

## Ownership (to merge cleanly)
| Shared thing | Rule |
|---|---|
| `tools/quests/<act>.jsonc` | Only its act's lote. New hubs: a new chapter file owned by its lote. |
| `tools/quests/bestiary.jsonc`, `market.jsonc`, `welcome.jsonc`, `finale.jsonc` | Owned by L7, L9, L5, L10. Others add quests through a fragment `tools/quests/<chapter>.<lote>.jsonc` with `"extends": "<chapter key>"`. |
| Bestiary node area (x free, y band) | L6 y 8 to 9.5; L7 y 11 to 15 (and existing nodes); L8 y 16.5 to 19; L9 y 20.5 to 22; L10 y 23.5 to 25. The builder fails on overlapping nodes. |
| Script text | `tools/strings.d/<lote>.jsonc` (same shape as `tools/strings.jsonc`, which stays frozen). |
| Audit map | `tools/audit/progression.d/<lote>.jsonc` (sources, expect, ignore_recipes, stations, crafting_types, skip_types, no_slot). `progression.jsonc` and the station table in `audit.ps1` stay frozen. |
| KubeJS | Each lote owns its act's existing scripts and may add `kubejs/server_scripts/actN_<topic>.js`, `startup_scripts/actN_<topic>.js`, `client_scripts/actN_<topic>.js`. Gates for new mods go in the lote's own scripts with ids `starcrumbs:gates/<mod>/<name>`. `mod_entry_gates.js` changes only for a mod of the lote's own act. `island_teams.js` belongs to L6. |
| Configs | A mod's config belongs to the lote that adds it. Existing: `sereneseasons`, `defaultoptions` and Stardew HUD to L5; `skyblockbuilder` config to L6 (the island templates in `tools/islands` to L5); `apotheosis`, `cataclysm`, `dimdungeons`, `mysticalagriculture` to L8; AE2 to L10. |
| Tests | `tools/tests/act<N>.txt` of its act (L5 creates `act1.txt`). |
| Docs | Own act doc (a new section `## Expansion (P9, L<n>)`), own hub doc `docs/knowledge/hub-<name>.md`, own research note `docs/knowledge/research/notes/2026-12-12-p9-l<n>-<slug>.md`, own section of [ideas.md](ideas.md), decisions in its reserved range under `## Decided` in [decisions.md](decisions.md). |
| Orchestrator only | `docs/status.md`, `docs/index.md`, `docs/roadmap.md`, `CHANGELOG.md`, `docs/log/`, this charter. Lotes report the lines for these. `index.toml` and `pack.toml` are regenerated with `packwiz refresh` at each merge. |

Reserved ranges: decisions L5 D-045–D-054, L6 D-055–D-064, L7 D-065–D-074, L8 D-075–D-084, L9 D-085–D-094, L10 D-095–D-104. Task ids `P9-L<n>-T<k>`. Branches `p9/l<n>-<slug>`.

## Quality bar (every lote)
- **Research first** (global rules, "Research before solving"): official pages, changelogs and issue trackers for each mod; how other skyblock and expert packs used it; Reddit and forum reports of bugs and balance. The research note keeps the full map: every source with link, what was taken or left, and dead ends.
- **Configure, don't just install.** For each mod: worldgen off where the void makes it meaningless, recipes gated to its act, overlap with Tinkers removed, seasons set for crops, loot placed in the right dungeon tier, performance options checked.
- **Integrate.** Each new mod connects to at least one existing system: Tinkers (materials, melting, casting, modifiers, tags), Create (processing, automation), seasons, the smeltery economy, quests.
- **Quests impeccable.** English and Portuguese (pt-BR, natural, not literal), every new mechanic taught with a concrete tip, rewards that save time rather than add raw power, sensible deps and layout, no dead ends, icons that exist.
- **Fine-mesh pass on the act.** Re-read the act doc's open risks and the audit report; fix or document every gap found; add console tests for new event handlers.
- **Gates before the last commit:** `pwsh tools/build-quests.ps1`, `packwiz refresh`, `pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests`, then `pwsh tools/audit/audit.ps1`: 0 crashes, 0 ERROR/FATAL lines from the lote's changes, all tests pass, 0 skips, 0 late or unreachable, 0 unmapped types.
