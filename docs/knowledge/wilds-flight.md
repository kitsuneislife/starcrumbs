> **Summary.** Flight for the Wilds before the End (lote Q2, D-481 and D-482). In Act 3 a player casts Tinkers' slimelytra (glide only, no armor, 222 durability) from a wing frame of brass, leather and feathers, and the Market sells flight rockets for emeralds once those wings exist. The real elytra, its Wings modifier on an armored chestplate and the legend stay in Act 6.

# Flight in the Wilds

kitsuneislife asked for a way to explore the Wilds by air before the End, and for rockets that do not need a creeper farm. The Wilds start about 1000 blocks out ([world-archipelago.md](world-archipelago.md)); lighthouses already carry a player there from Act II ([hub-wilds.md](hub-wilds.md)), but crossing between islands is slow bridge work.

## What the pack already had

| Source | What it gives | Act | Why not alone |
|---|---|---|---|
| Vanilla elytra | glide and rocket boost | 6 (End cities, D-028) | the End is sealed until Act 6 |
| Tinkers `tconstruct:wings` modifier | elytra flight on any Tinkers chestplate, 2 ability slots | 6 (its recipe takes an elytra) | needs the elytra |
| Tinkers `tconstruct:slime_wings` (slimelytra) | a chestplate tool: 222 base durability, 0 armor, 4 upgrade and 1 ability slot, the Wings trait, repaired with its slime or a phantom membrane | 6 (cast over a consumed elytra, 8 slime) | same |
| Botania flight tiara | creative flight on mana | late (needs gaia spirit) | far too late, and a different feel |
| Mystical Agriculture flight augment | creative flight | 5+ | same |
| Iron's Spells, Create jetpack | none shipped in the pack | | |

Facts read from the Tinkers 3.12.1 jar (`data/tconstruct/recipes/tools/armor/slimelytra.json`, `tools/modifiers/ability/wings.json`, the slime_wings tool definition) [measured].

## The design (D-481)

- **Act 3, glide only.** A wing frame (`starcrumbs:wing_frame`, shaped: feathers, leather and one Create brass sheet) replaces the elytra as the cast for Tinkers' own slimelytra recipe: the frame is consumed and liquid slime (Tinkers' own cost of 8 units) is poured over it in a casting basin (`kubejs/server_scripts/wilds_flight.js`). Brass waits for the Act 3 slime flux and the basin for the smeltery, so both items are Act 3 for the audit (`tools/audit/progression.d/q2.jsonc`).
- **Why it is weaker than the End elytra.** The slimelytra is the chestplate: it gives no armor, so a player in the Wilds trades protection for reach. It wears out (222 against the elytra's 432) and repairs with slime, which ties it to the slime islands and the smeltery. The End elytra still adds Wings to an armored Tinkers chestplate, and only that counts for the legend (D-037; `isLegendaryArmor` refuses the slimelytra, tested by `/act6 selftest`).
- **Quest.** "Slime Wings" in the Act 3 chapter (after the slime suit and brass), optional; it pays 16 flight rockets.
- **What it does not open early.** The End stays sealed until the Act 6 portal; the Nether keeps its own gate; the void is still the void, so a fall ends in Forgiving Void as before; lighthouses and Moog's Paths are unchanged; the Wings modifier and the elytra stay Act 6 (`modifier:tconstruct:wings` is still 6 in the audit).

## Rockets (D-482)

Paper and gunpowder are Act 1 sources for the audit (village barter and creepers), so rockets were never gated; what was missing was volume. Gunpowder before the Nether comes only from creepers; Botania's alchemy catalyst (flint into gunpowder, 200 mana) is Act 4, and Create's gunpowder filling is Act 4 too [measured, `audit.ps1 -ListAct`].

The lowest rung that works is a quest: the Market gets a repeatable offer, 16 flight-duration-1 rockets for 4 emeralds, unlocked by the stall and "Slime Wings" (`tools/quests/market.q2.jsonc`). It ties flight to the Market (an emerald sink, never a source) and to the Act 3 wings. No recipe changes: a cheaper rocket recipe would change every firework user (Create's schematicannon, Botania), and a reusable booster would need a new item and code.

## Open

- Gate rockets with the slimelytra to Act 4 instead (no Act 3 boost, glide only)? The current build allows rockets.
- Glide balance needs a client: speed with Flight 1 rockets and wear over a 1000-block crossing are [unverified in game].
