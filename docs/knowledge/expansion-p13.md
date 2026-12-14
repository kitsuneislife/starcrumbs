> **Summary.** Charter for P13 "The Archipelago" (D-242, approved by kitsuneislife 2026-12-13): five parallel lotes (L24–L28) turn the void overworld into close player islands around the hub and wild floating islands full of Integrated structures, rivers and life, with exploration loot that pays sideways, never ahead; then L29 integrates and tunes. Design: [world-archipelago.md](world-archipelago.md); research: [research/notes/2026-12-13-world-archipelago.md](research/notes/2026-12-13-world-archipelago.md).

# P13 The Archipelago: charter

## kitsuneislife's brief (2026-12-13)
- Customize world generation into something fun, dynamic and interesting, without breaking the progression.
- Players are born on **their own islands, close to each other**: friendship and community.
- The **Integrated** line (Villages, Dungeons and Structures, Dungeons Arise, Cataclysm) for very pretty, well-integrated structures that mix decoration with Create.
- Wild islands with structures and dungeons; their loot gives specific side resources that **help explorers and never punish those who stay home**.
- **Waystones** make exploration worth it. Drink a lot from **FTB StoneBlock 4**: a central hub, a travel network, compasses that lead to dungeons, discovery as a reward.
- Make the world **enchanting without shaders**, taking ideas from the Khaojee Enchanted Visuals pack (lush 3D grass and foliage, falling leaves, birds and bugs, fresh entity animations, connected paths, ambient sound, rain particles, water wakes). Rivers, floating things, biomes that look alive; **Dynamic Waters** for rivers and waterfalls.
- He expects something **really good**: high visual bar, polish everywhere (see the "polish details always" preference).

## The world in one picture
- **The Commons:** hub at 0,0; every team's island in a ring around it about 256 blocks apart; pure void between, no wild mobs, the island guard as today.
- **The Wilds:** past about 1000 blocks, floating islands of many land biomes, big enough for villages, towers and dungeons; rivers that fall off island edges as waterfalls; birds, fireflies, falling leaves.
- **The rule of the Wilds:** nothing there is needed to finish an act; everything there is worth the trip. Wild loot pays more of the opener's current act, wild-only goods (decor, seeds, saplings, foods, maps, relics for the Market, Littlestar stickers), never the next act's items.

## Lotes (wave 1, parallel)
| Lote | Branch | Theme | Owns |
|---|---|---|---|
| L24 | `p13/l24-terrain` | Terrain, biomes, water, hub fix | `kubejs/data/minecraft/worldgen/**` and `kubejs/data/starcrumbs/worldgen/**` (or a datapack folder it chooses and documents), biome tags `#starcrumbs:wilds` and `#starcrumbs:open_sky`, ore/geode/monster-room removal, vanilla structure off-list, `config/skyblockbuilder/dimensions.json5`, `templates.json5`, `templates/`, `tools/islands/`, biome and flora mods, Dynamic Waters, Lithostitched, `tools/world/` (map preview), doc `world-terrain.md` |
| L25 | `p13/l25-commons` | The Commons: neighbours and travel | `config/skyblockbuilder/world.json5` (new), `spawn.json5`, `permissions.json5`, `inventory.json5`, `island_teams.js`, first-join island, plains `fillbiome` at home, home-radius rules (D-178 in act 2, D-187 in act 3 scripts: small localized edits), raids off, Nether link test, Waystones config (wild and village waystones, D-055 revision), co-op fragment `tools/quests/coop.l25.jsonc`, doc `world-commons.md` |
| L26 | `p13/l26-structures` | Wild structures | Integrated API, Integrated Villages, Integrated Patches, IDAS, Integrated Dungeons Arise (stretch), their dependencies (Supplementaries, Amendments, Moonlight, Quark and Zeta with modules trimmed), structure biome tags pointing at `#starcrumbs:wilds`, spawn rates, villager trades (VillagersTradingPlus or MoreJS), iron golem drops, spawner contents, recipes those mods add (audit), doc `wilds-structures.md` |
| L27 | `p13/l27-wilds-loot` | Meaning of the Wilds | `kubejs/data/starcrumbs/loot_tables/wilds/**`, `kubejs/server_scripts/wilds_*.js`, relic items (startup script, textures via `tools/art/`), Market relic offers `tools/quests/market.l27.jsonc`, new hub chapter `tools/quests/wilds.jsonc`, StoneBlock-style compasses/explorer maps to structures, **all** Littlestar album additions of P13 (`tools/album/album.jsonc`), doc `hub-wilds.md` |
| L28 | `p13/l28-ambience` | Enchanting without shaders | client-side visual, animation, particle and sound mods; resource packs and their default order; `config/` of those mods; `defaultconfigs` and `default-options` entries they need; performance budget check; doc `ambience.md` |

**Wave 2:** L29 `p13/l29-integration` starts from main after all five merge: real structure loot-table ids into L27's map, structure density on L24's terrain, map previews, Chunky pregeneration settings, a spark profile of a flight through the Wilds, the full gate, `integration-review.md` section, and the screenshot checklist for kitsuneislife.

## Contracts between lotes
- **Biome tags (L24 → L26, L27):** `#starcrumbs:wilds` = every land biome a wild island can have; `#starcrumbs:open_sky` = the empty-sky biome(s). L26 points every structure it adds at `#starcrumbs:wilds` only. L27 may use them in loot conditions.
- **Commons radius (L25 → L24, L27):** islands are `islandDistance` 256 apart; the Commons ends at 1000 blocks from 0,0. L24's terrain keeps that disc empty; L27 swaps only chests found farther than 1000 blocks from 0,0 (and in the overworld).
- **Loot tables (L26 → L27):** L26 lists in its report every chest loot table id its structures use, grouped by structure and a suggested tier (common, rare, epic). L27 builds the swap on namespace patterns plus an explicit map, so L29 only fills ids.
- **Stickers:** L24, L25, L26, L28 put sticker ideas in their report; L27 adds the album entries it can hook now and marks the rest `"planned": true`.

## Ownership and reserved ranges
- Decisions: D-242 (orchestrator, the P13 go), L24 D-243–252, L25 D-253–262, L26 D-263–272, L27 D-273–282, L28 D-283–292, L29 D-293–302.
- Task ids `P13-L<n>-T<k>`; branches as in the table.
- Hub fragment bands (`tools/quests/<chapter>.l<n>.jsonc` with `"extends"`): L25 y 72–74, L27 y 75.5–77.5. L27 owns the whole `wilds` chapter.
- Text, audit maps, tests: `tools/strings.d/l<n>.jsonc`, `tools/audit/progression.d/l<n>.jsonc`, `tools/tests/p13-l<n>.txt`, research note `docs/knowledge/research/notes/2026-12-13-p13-l<n>-<slug>.md`, own section `## P13 L<n>` in [ideas.md](ideas.md).
- Mods: `packwiz modrinth add` only (CurseForge only when a mod is not on Modrinth, noted); check side and Forge 1.20.1; never hand-edit `index.toml`; `packwiz refresh` before each commit that changes pack files (the orchestrator refreshes again at merge).
- Shared files with small localized edits only, under a comment naming the lote: `kubejs/server_scripts/mod_entry_gates.js`, `tools/strings.jsonc`, `tools/audit/progression.jsonc`, `kubejs/config`, act scripts (L25 radius edits).
- Orchestrator only: `docs/status.md`, `docs/index.md`, `docs/roadmap.md`, `CHANGELOG.md`, `docs/log/`, `docs/vision.md`, this charter, [world-archipelago.md](world-archipelago.md), `progression-chains.md`.

## Quality bar (every lote)
- kitsuneislife's standards: research before building (sources and dead ends in the research note), the smallest complete change, verified claims tagged [measured]/[inferred]/[unverified], English in every artifact, Portuguese only in pt text.
- Pillar 6: every new mod is configured to its full potential and tied to at least two existing systems, or it stays out; write the tie in the lote doc.
- Purpose tooltips (D-106): locked items one gold line "Act N: how to unlock it"; intermediates one dark aqua line "Used for: ..."; hidden mechanics a JEI information page. Portuguese "Ato N:" and "Serve para:".
- Performance is a feature: a lote that adds worldgen or client load says what it costs and how it was kept small.

## Gates
`pwsh tools/build-quests.ps1`, `packwiz refresh`, `pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests` (one server at a time on this PC; the script waits on a mutex), then `pwsh tools/audit/audit.ps1`: 0 crashes, 0 ERROR/FATAL lines from pack scripts, all tests pass, 0 skips, 0 late or unreachable items. A worktree copies `run/cache` from the main checkout before its first smoke run. Terrain changes need `-Fresh`.

## Outcome (2026-12-13)
All six lotes merged into main; the merged gate passed (smoke 358 tests, 0 fail, 0 errors; audit 0 skips) [measured]. Results, measurements and the screenshot checklist: [integration-review.md](integration-review.md) section "P13 integration (L29)". Dynamic Waters was tried and dropped (L24, [world-terrain.md](world-terrain.md): it needs ground that drains to a sea); Integrated Dungeons Arise, Amendments and Integrated Catalcysm were dropped (L26, D-267).
