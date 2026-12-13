> **Summary.** The Bestiary hub as built (P9 L7, 2026-12-12): an optional chapter with one page per monster and kill tiers at 10, 50 and 250. This doc lists every creature the pack adds (Friends & Foes, Mowzie's Mobs, Mutant Monsters), with its act, its spawn rule and what it melts into. Checked by the server smoke test and console tests; spawns in a live world are [unverified in game].

# Bestiary hub

Quests: `tools/quests/bestiary.jsonc` ("intro" opens the chapter after the act 2 smeltery). Decisions D-065 to D-072 in [decisions.md](decisions.md); research in [the L7 notes](research/notes/2026-12-12-p9-l7-act3-creatures.md).

## Layout
- y -1.5 to 7.5: the original pages (tier I, 2 to 20 kills) for vanilla mobs, by act.
- y 11: tier II (50 kills) for zombie, drowned, skeleton, spider, creeper, slime, stray. Opens with Act 3 (`act3_slime_brass/slime_seed`; the stray with `zinc`), when machines start running the farms.
- y 12.5: tier III (250 kills) for the same mobs, each after its tier II.
- y 13.75: pages for the new creatures of acts 1 to 3. y 15: pages for act 4 and later.
- Other lotes own y 8 to 9.5 (L6), 16.5 to 19 (L8), 20.5 to 22 (L9), 23.5 to 25 (L10).
- y 6 continues with the Nether bosses: Ignis (x 12) and the Netherite Monstrosity (x 14), P11-L23 (D-230), each a second kill after its act 4 quest, so the Dungeons rematches have a page; then the Wither (x 16, D-227), the act 4 source of nether stars, with a warning to summon it in the Nether.
- y 25.5: the Ender and Chaos Guardians (P11-L22) under the ender golem, moved from y 69 in P11-L23 (D-229).

Tier rewards are raw materials of the same mob (iron, copper, bone meal, string, gunpowder, slime, zinc), and a creeper head at 250 creepers; nothing skips an act.

## New creatures

| Creature | Mod | Act | Spawn rule in this pack | Melts into (per damage) | Notes |
|---|---|---|---|---|---|
| Lantern | Mowzie's Mobs | 1 | Plains biomes, at night (Mowzie's default rate); islands are plains | Potion of night vision, 50 mb per 2 | Drops glowing jelly. |
| Copper golem | Friends & Foes | 2 | Built by players: copper block, carved pumpkin, lightning rod | Molten copper, 10 mb per 4 | Drops copper; presses copper buttons. |
| Iceologer | Friends & Foes | 3 | Plains (`friendsandfoes:has_iceologer`), at night near players, **winter only** (KubeJS) | Powder snow, 50 mb per 2 | Always drops a totem of freezing, the key to the Frozen Throne. Its cabin is off. |
| Ferrous Wroughtnaut | Mowzie's Mobs | 3 | Only from the Wrought Chamber gateway | Does not melt (boss) | Drops the wrought helm and 3 to 5 iron blocks; the gate adds 16 brass. No axe. Helm breakable. |
| Frostmaw | Mowzie's Mobs | 3 | Only from the Frozen Throne gateway, after 6 strays | Does not melt (boss) | Drops 8 to 16 blue ice (and a music disc in rain); the gate adds 2 powder snow buckets. No ice crystal. |
| King Slime | vanilla slime, named (P10 L13) | 3 | Only under the Slime Moon (every full moon), near a player on their own slime farm (KubeJS, D-130) | Like any slime | The king drops 4 earth and 2 sky slime crystals and 8 slime balls; its splits are plain slimes. The page (y 13.75) and the repeatable act 3 quest read the stage `act3_slime_king`. |
| Wildfire | Friends & Foes | 4 | Its citadel in the real Nether (F&F default) | Cinder essence, 25 mb per 2 | Drops crown fragments for the Wildfire Crown. |
| Grottol | Mowzie's Mobs | 4 | Nether only, on base Nether stone, rate 5 | No melting recipe (a shy, harmless crab; its diamond is the prize) | A diamond on a pickaxe kill (Mowzie's default). |
| Mutant skeleton | Mutant Monsters | 4 | Nether only in the wild (weight 0.05 % of vanilla); Chemical X anywhere | Molten zinc, 10 mb per 2 | Drops skull and bones; the armor recipes are removed. |
| Mutant enderman | Mutant Monsters | 4 | Nether only in the wild; Chemical X anywhere | Liquid ender, 25 mb per 2 | A dropped endersoul hand becomes 4 ender pearls (dupe fix). |
| Mutant zombie | Mutant Monsters | 4 | Chemical X only (world spawns cancelled outside the Nether) | Molten iron, 10 mb per 2 | Drops the hulk hammer. |
| Mutant creeper (and creeper minion) | Mutant Monsters | 4 | Chemical X only | Molten glass, 50 mb per 2 | Drops a creeper shard. |
| Mutant snow golem | Mutant Monsters | 4 | Chemical X only | Powder snow, 100 mb per 2 | |
| Spider pig | Mutant Monsters | 4 | Chemical X only | Venom, 25 mb per 2 | |

Melting recipes live in `kubejs/server_scripts/creatures_melting.js` (ids `modpack:entity_melting/creatures/<id>`). The Friends & Foes illusioner joins `forge:illagers` and the moobloom `tconstruct:meltable/farm_animals`, so both melt like their vanilla kin if a player ever spawns one (their natural spawns are off).

## Turned off
- Friends & Foes: barnacle, crab, glare, illusioner, mauler, moobloom, penguin and rascal spawns; illusioner shack, illusioner training grounds and iceologer cabin structures; the zombie horse trap (crash, D-071). Config: `config/friendsandfoes.json`.
- Mowzie's Mobs: every structure and biome spawn except the lantern (plains) and grottol (Nether): Frostmaw, Umvuthi, Wroughtnaut, Sculptor, Umvuthana, Naga, Foliaath, Elokosa and Bluff have empty biome tags. Config: `config/mowziesmobs-common.toml`.
- Mutant Monsters: configs unchanged; world spawns are cancelled outside the Nether by `kubejs/server_scripts/creatures_spawns.js`.

## How it was checked
- `/creatures selftest` (in `tools/tests/act3.txt`) checks the spawn rule, every melting recipe, the two gate pearl recipes, the removed armor recipes and both gateways [measured by the smoke test].
- Console tests: an iceologer survives only in winter; an endersoul hand item becomes 4 pearls; both bosses keep `active` from the gateway NBT; both boss loot tables drop the helm and iron, or blue ice, and never the axe or the crystal [measured by the smoke test].
- Needs a client: the gateway fights, the lantern's look at night, an iceologer patrol in a real winter, the hulk hammer's power, the quest book layout.

## Review (P11, L19)

The Act 3 pages after the L19 review (2026-12-13, [notes](research/notes/2026-12-13-p11-l19-act3-review.md)):
- The blaze page depends on `act3_slime_brass/seal`, like the other Act IV creatures (D-188).
- Boss pages pay items that feed the act: the Ferrous Wroughtnaut gives a precision mechanism, the Frostmaw 16 zinc ingots, the King Slime 2 sky slime crystals (each with its 3 levels).
- The King Slime rises only near islanders at home (D-187), so its page is earned on the player's own farm.
