> **Summary.** Act 4 "Nether" as built (2026-12-12): a real Nether opens Tinkers T3 (cobalt, amethyst bronze, plate armor), Iron's Spells, Apotheosis sockets, a trimmed Mystical Agriculture, the first Gateways and the Cataclysm Nether bosses. Blazing blood is split off behind the blazing heart and the `blaze` stage, which the act gate, "The Nether wakes", grants to a whole island. Checked by the server smoke test, console tests and the progression audit; the heart drop, the ritual and the boss fights are not yet playtested [unverified in game].

# Act 4 "Nether" (as built)

## Theme: the Nether as a second island
The act starts when the act 3 gate unseals the portal (D-010). The Nether is real terrain (D-020): Skyblock Builder generates it with the default generator, so a portal lit on an island opens at x/8, z/8 and leads back home the same way. Everything the act needs that the island lacks comes from there, and the team brings it home to the smeltery.

| Resource | Where | Checked |
|---|---|---|
| Cobalt ore | `#minecraft:is_nether` (Tinkers) | console test: ore in 2 chunks [measured] |
| Nether quartz | vanilla ore | console test [measured] |
| Soulstone | Mystical Agriculture ore in the Nether | console test [measured] |
| Fortress, bastion | YUNG's Better Nether Fortresses (D-076), vanilla bastion | `locate` tests [measured] |
| Burning arena (Ignis), soul black smith (netherite monstrosity) | Cataclysm structures | `locate` tests [measured] |
| Crying obsidian | piglin bartering, ruined portals | vanilla [inferred] |
| Diamonds | cobalt ore byproduct in the smeltery (25 mB per raw ore, 100 mB per gem) | Tinkers default recipe, read in the dump [measured] |

## Tinkers T3
- **Cobalt** melts at lava heat; its molten diamond byproduct is the act's diamond source, so the gem cast (a quest reward) turns cobalt mining into diamonds without a new recipe.
- **Amethyst bronze** (copper + amethyst) needs amethyst, which a void island has none of. The **living geode** (D-023) is a casting basin recipe: 1000 mB of molten quartz poured over smooth basalt (consumed) gives a budding amethyst, which grows clusters on the island.
- **Lapis** (D-044): no void world has it, and enchanting needs it. A soul-fire fan (Create haunting) turns each amethyst shard from the living geode into one lapis; quest *Soul-Stained* teaches it before *Words of Power*.
- **Plate armor** upgrades with cobalt plates; slimesteel and pig iron come from act 3 (L1) and are used here as T3 materials.
- **Slot modifiers** stay at their Tinkers defaults: wither skeleton skulls (recapitated), music discs (harmonious, Cataclysm boss discs included), echo shards (soulbound, act 3 dungeon loot).

## Blazing blood split (D-021)
Blazing blood (1500 degrees) opens manyullyn, hepatizon and queen's slime, which belong to act 5, but blazes are everywhere in act 4. So:
- Tinkers' blaze entity melting and blaze head melting are removed.
- `modpack:blazing_heart` (KubeJS item) melts into 250 mB of blazing blood at 900 degrees, so lava melts the first one.
- A blaze drops a heart only when a player with the stage `blaze` kills it (`EntityEvents.death`).
- The audit lists the heart as an act 5 source (`tools/audit/progression.jsonc`). No Gateway, dungeon or boss loot table holds blazing blood or the heart [measured in the jars].

Act 5 (L3) builds on exactly two names: the item `modpack:blazing_heart` and the stage `blaze`.

## Gate: the Nether wakes (D-022)
The team forges a **Wakening Ember** (shaped: ignitium ingot from Ignis, four amethyst bronze ingots, two cobalt ingots, a ghast tear, crying obsidian) and uses it on a blaze spawner in a fortress. The script checks the dimension and the spawner's entity, stores the island in the server's persistent data (`blazeIslands`), grants `blaze` to every online member of the island and to the others at their next login, and answers with lightning, a title and four blazes. A second ember on an awake island is refused and not used up. Players with no island (or on the spawn island) wake only themselves.

## Mod integration
| Mod | Act 4 entry | Change |
|---|---|---|
| Iron's Spells + Construct's Casting | arcane essence, inscription table, scroll forge | blazes melt into molten cinder essence (D-025), cast into cinder essence for the alchemist cauldron; heated compacting makes cobbled deepslate for the scroll forge's polished deepslate (D-024) |
| Apotheosis | gems from Nether chests and bosses, gem dust | sigil of socketing made in threes with a ghast tear (D-027); sockets and affixes reach Tinkers gear through Tinkers' Integrations [unverified in game] |
| Mystical Agriculture | prosperity shards, infusion altar | eight crops kept, metal essences melt into the smeltery (D-026) |
| Gateways | basic gates (blaze, enderman, slime), emerald grove, overworldian nights: each needs blaze rods, an eye of ender or magma cream | the slime gate takes magma cream in place of an ender pearl, since its other inputs are act 2-3; other recipes kept; rewards are entity loot, none holds blazing blood or the heart. Endless blaze and hellish fortress stay act 5 (L3) |
| Cataclysm | Ignis, netherite monstrosity | gear recipes removed, infernal forge drop removed; ignitium feeds the ember (D-027) |
| Create | blaze burner | caught in an empty blaze burner; it heats the compacting basin |
| Dimensional Dungeons | advanced key | quest reward `/dimdungeons givekey advanced`; act 4 loot tables and room pools since P9 L8 (D-075, [hub-dungeons.md](hub-dungeons.md)) |

## Quests
Chapter `tools/quests/act4_nether.jsonc` (order 4, bilingual, 32 quests): crossing, Nether trade and fortress, cobalt and the gem cast, the living geode and amethyst bronze, the blaze burner and deep stone, Iron's Spells, Apotheosis, Mystical Agriculture, the bosses, the ember and the gate. The first quest depends on the act 3 gate `act3_slime_brass/seal`. New task types in `tools/build-quests.ps1`: `dimension`, `structure`, `gamestage`. The Bestiary gains an act 4 row (`a4_` keys): blaze, wither skeleton, piglin, magma cube, ghast.

## How it was checked
- `pwsh tools/smoke-server.ps1 -Fresh -AcceptEula -Dump -Tests` (2026-12-12): Done, 0 crashes, 0 KubeJS errors, all 12 console tests pass, 10 of them from `act4.txt` [measured]. IronsLib's patreon ping sometimes logs one network ERROR line (`iron431-patreon-service`, `ConnectException`); it is not from the pack and a rerun clears it.
- `tools/tests/act4.txt`: portal seal, structures located, ores counted without changing the world (`clone ... filtered` into the empty space above the roof), no heart without the stage, items registered.
- `pwsh tools/audit/audit.ps1`: 0 skips [measured]. After the merge with act 3 (sugar cane, so books) and soul-stained lapis (D-044), the enchanting table and simple reforging table are reachable in act 4: the audit shows 0 late or unreachable [measured].
- Not testable from the console: the positive heart drop (needs a player with the stage), the ember ritual, boss fights and Apotheosis affixes on Tinkers tools [unverified in game].

## Expansion (P9, L8)
Lote L8 of P9 ([expansion-p9.md](expansion-p9.md)) gave act 4 a real fortress, magic that feeds on boss trophies, Create automation for spells and act-bound dungeon loot. Research: [research/notes/2026-12-12-p9-l8-act4-dungeons-magic.md](research/notes/2026-12-12-p9-l8-act4-dungeons-magic.md). The dungeon side is in [hub-dungeons.md](hub-dungeons.md).

| Mod (version, side) | Role | Pack changes |
|---|---|---|
| YUNG's Better Nether Fortresses 1.20-Forge-2.0.6 + YUNG's API 4.0.6 (both) | replaces vanilla fortresses; each has a forced blaze spawner, fortress spawns and nether wart (D-076) | quest `fortress` and `act4.txt` locate `betterfortresses:fortress`; Apotheosis affix (35%) and gem (25%) rules for `betterfortresses:chests/*` in `config/apotheosis/adventure.cfg` |
| Artifacts 9.5.20 + Cloth Config 11.1.136 (both) | curios from dungeons only (D-077) | `config/artifacts/common.json5` (world chests, mobs, cows, archaeology, campsites off); `kubejs/data/artifacts/loot_tables/artifact.json` (no infinite food, strongest rarer); game rules in `kubejs/server_scripts/dungeons_loot.js` |
| Cataclysm: Spellbooks 1.2.9 + AzureLib 3.2.13 (both) | Ignis fragments, Ignis spell book and wizard armor, monstrous wizard hat (D-078) | `kubejs/server_scripts/act4_magic.js`: blades and elytra chestplates removed, ignitium template from 3 fragments + ignitium + netherrack; `kubejs/startup_scripts/act4_spellbooks_attributes.js` silences its laser beam attribute errors |
| Create: Wizardry 0.4.2 (both) | Create recipes for inks, runes, scrolls, mana and the Blaze Caster (D-079) | none; its Enchantment Industry recipes stay inactive unless that mod is added |

Quests: the act 4 fortress and boss texts now name the new fortress, the burning fragments and the horn's later use; the Dungeons hub (order 24) holds the delves, boss rematches and spell gear; the Bestiary gains the mimic.

Checked (2026-12-12): `/dungeons selftest` in `tools/tests/act4.txt` rolls each advanced table 200 times (items, no act 5+ item, an artifact), puts rare affixes on a random Tinkers pickaxe and rebuilds its stats, checks the spell recipes and the Artifacts game rules. Gate: `build-quests` 11 chapters, 236 quests; smoke `-Fresh -Dump -Tests` Done, 0 crashes, 0 ERROR/FATAL, 55 TEST PASS, 0 fail; audit 0 skips, 0 late or unreachable, 0 unmapped [measured]. The audit cannot read Create sequenced assembly steps, so three Create: Wizardry recipes are in `tools/audit/progression.d/l8.jsonc` ignore_recipes with their real inputs noted. Not testable from the console: Artifacts curios rendering, fortress visuals, AzureLib models, Create: Wizardry blocks in use, boss drops in a real fight [unverified in game].
