> **Summary.** The progression audit computes, from every recipe in the running pack, the earliest act where each item, fluid, Tinkers material and modifier becomes reachable, and flags anything that skips ahead of the progression map. It runs headless in seconds. No act is done until the audit shows no skips up to that act. The first run (2026-12-12) found and closed two free-iron routes in Act 1 and gave the design inputs for Acts 2 to 5 listed below.

# Progression audit

## Why
Two hand-picked recipe changes (the flint stonecutter and the stone cauldron) each opened an infinite iron route through Tinkers melting, which nobody would notice until a player found it. Recipes in a pack interact, so the check has to cover all of them and run again after every mod or script change.

## How to run
```
pwsh tools/smoke-server.ps1 -Dump
pwsh tools/audit/audit.ps1
```
- `-Dump` adds `tools/audit/dump.js` to the test server for that run only. After every script has run, it writes `run/server/kubejs/probe/recipes.json` (every live recipe as JSON), `tags.json` (item tags used by recipes) and `entity_tags.json` (entity tags used by recipes) [measured: 3,291 recipes, 425 item tags, 23 entity tags], plus `items.json`, every registered item with its rarity, block flags and data-pack item tags, for `tooltip_frames.ps1` (D-421) [measured 2026-12-14: 8,265 items, 1,556 item tags].
- `audit.ps1` writes `run/audit-report.md`: skips with the cheapest recipe chain behind each one, late or unreachable key items, and everything reachable in one act (`-ListAct 2` for another). It exits 1 when there is a skip.
- The map is `tools/audit/progression.jsonc`. It holds the sources per act (island, kit, mob drops, fishing, dimensions), the expected act of key items, and `ignore_recipes` (each with the reason it is not a real route).

## Model and limits
- A recipe is usable in act N when every input slot has an alternative reachable by N and its station is reachable by N. Stations are mapped per recipe type: furnace, stonecutter, Melter, smeltery controller, casting table and basin, part builder, tinker station. Melting above 1000 °C also needs blazing blood. Fluids are matched by name, so `tconstruct:molten_iron` and `#forge:molten_iron` are one node.
- The smeltery controller counts as an act 2 source: building it is the Act 1 gate, and alloys and mob melting are Act 2 content.
- Quantities are ignored. Finite or very slow routes are listed in `ignore_recipes` with the reason, so an ignore is never silent.
- Non-recipe sources (loot tables, trades, mob drops) are only as good as the `sources` lists. They were reviewed by hand on 2026-12-12; see the findings below.
- Create recipe types are mapped to their machines (crushing wheel, millstone, saw, press, press + basin, mixer + basin, deployer, spout, item drain, mechanical crafter, encased fan; haunting also needs a soul campfire). A recipe with a heat requirement also needs a blaze.
- Compound ingredients (`forge:intersection` and similar) count every nested item as an alternative. This can only make an item look earlier than it really is, never later.
- Tinkers material ingredients (P11-L23): an ingredient of type `tconstruct:material` counts as its material (`material:<id>`), and a material tag stays unresolved, so a fake storage block cast from any metal no longer makes the Tinkers anvil an act 1 craft. A composite material (`tconstruct:material_fluid` with an `input`, such as slimeskin from leather or blazewood from bloodshroom) needs its base material; before, that slot never matched.
- Act 3-6 mods (P4-T0) are mapped too: Botania (apothecary, pure daisy, mana pool, runic altar, terra plate, elven trade; mana is a synthetic node `audit:mana`, and a GoG alternation recipe is read as its base recipe), Mystical Agriculture (infusion and awakening altars, crop components resolved to their item), AE2 (inscriber with named slots, charger, in-world transform), Iron's Spells (alchemist cauldron), Apotheosis (enchanting table, salvaging table, smithing sockets) and Cataclysm (fusion anvil, amethyst altar). Entity loot added by loot modifiers (Iron's cinder essence) is not modeled. See [mods-acts3-6.md](mods-acts3-6.md).

## Findings, 2026-12-12
Act 1 (fixed, now 0 skips up to act 1) [measured]:
- **Free iron from the stone cauldron.** Tinkers melts a cauldron into 7 iron ingots, and our cauldron is smooth stone. Fixed by removing `tconstruct:smeltery/melting/metal/iron/cauldron`.
- **Free iron from the flint stonecutter.** Tinkers melts a stonecutter into 1 iron ingot. Fixed by recreating that melting recipe without the stonecutter (`starcrumbs:melting/iron_from_rails_and_pistons`).
- **Random island biome.** Skyblock Builder put each island in a random non-ocean biome. Mushroom fields would have no hostile mobs (no bones or string), desert no rain, snowy biomes permanent snow. Fixed: every island and the hub sit in plains (`config/skyblockbuilder/dimensions.json5`); the spawn biome reads `minecraft:plains` in a fresh world [measured].
- Accepted trickles: the kit bucket melts into 3 iron once; tripwire hooks from fishing junk melt into iron at roughly 250 catches per ingot [inferred from vanilla fishing odds]; zombies drop an iron ingot 2.5% of the time [vanilla loot table]. All three are slow, and they fit the Act 2 theme of metal from monsters.
- The wandering trader needs emeralds, and emeralds are not reachable in Act 1, so its trades open nothing early [inferred].

Inputs for later acts (not fixed yet; each belongs to that act's phase):
- **Act 2 copper has no source.** Drowned are the planned copper mobs, but they spawn only in river and ocean biomes, and the islands are plains. Options: a river ring around each island through `centeredBiomes`, a copper drop or melting for another mob, or a Create route.
- **Act 2 gold has no source.** Gold melting needs piglins, which live in the Nether (Act 4), yet rose gold is planned for Act 3.
- **Emeralds arrive in Act 2** through witch melting into molten emerald. That unlocks the wandering trader, which sells slime balls (Act 3). Gate one or the other.
- **The Act 4/5 split does not hold.** Blazes are in the Nether (Act 4), so blazing blood, manyullyn and queen's slime are all reachable in Act 4. Either merge the two acts or gate blaze melting.
- **Netherite** is reachable in Act 4 by vanilla means; its expectation was moved to Act 4.
- Slime (Act 3), the ender slime (Act 6) and amethyst bronze have no sources yet, as planned (slime islands and later dimensions).

## Findings, 2026-12-12 (Act 2, after Create)
Fixed, now 0 skips up to act 2 [measured]:
- **Create recipe types were read as hand crafting**, which put soul sand (haunting), and through it gold, quartz and iron, into act 1. Fixed by mapping every Create type to its machine (18 skips down to 5, all in acts 4 and 5).
- **Create machines looked unreachable**: stripped logs are an axe action (added to act 1 sources); belts need kelp (a leather recipe added); the crushing wheel needs a mechanical crafter, which needs brass (expectation moved to act 3).
- **Endless slime in act 2** through Create dough and lime dye. Recipe removed.
- **Iron nuggets from gravel washing** would make the encased fan a sieve. Replaced with a flint-only washing recipe.
- Act 2 copper and gold now come from drowned and storm-made zombified piglins (D-009); rose gold and emerald moved to act 2 by design.

Resolved later: slime, zinc and brass by the act 3 slime meadow and Freezing Pit; the act 4/5 split by the blazing heart (D-021).
## Findings, 2026-12-12 (Acts 3–6, after the merge)
0 skips, 0 late or unreachable, 0 unmapped types over all six acts [measured]. What the merge found:
- **A duplicated `"5"` key** in `sources` (one block per lote) made `ConvertFrom-Json` keep only the second, so the blazing heart vanished and the act 5 alloys showed unreachable. Merged into one block.
- **No lapis in a void world**, while act 4 enchanting and the act 5 terra plate need it. Lapis now comes from soul-stained amethyst (D-044); the map expects lapis and the enchanting table in act 4.
- One ignored recipe: the default Gateways slime gate (reason in `ignore_recipes`).
