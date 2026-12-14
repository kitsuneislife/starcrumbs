> **Summary.** The Bestiary hub as built (P9 L7, 2026-12-12; boss trials and Wilds wildlife P14, 2026-12-13): an optional chapter with one page per monster and kill tiers at 10, 50 and 250. This doc lists every creature the pack adds (Friends & Foes, Mowzie's Mobs, Mutant Monsters, Cataclysm and Iron's bosses, Quark), with its act, its spawn rule and what it melts into; the full per-mod inventory is the [creature audit](research/notes/2026-12-13-creature-audit.md), and the boss roster (Q4, 2026-12-14) maps every boss to its quests and album sticker. Checked by the server smoke test and console tests; spawns in a live world are [unverified in game].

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
- y 27 (P14, D-340): the boss trials in act order: Umvuthi (x 0), the Sculptor (x 2), the Dead King (x 4), Tyros (x 6), the Ancient Remnant (x 8), Scylla (x 10), the Guardian of Gaia (x 12), Maledictus (x 14), the Leviathan (x 16). Each page opens with the act quest that brings its materials.
- Q4 (D-440 to D-444, `bestiary.q4.jsonc`): the Ignited Revenant at y 6, x 18 (after the Wither); the Factory Machines (watcher and prowler) at y 25.5, x 10; the **Boss Hunter** capstone at y 30, x 8. See [Boss roster](#boss-roster-q4).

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
| Mutant skeleton | Mutant Monsters | 4 | Nether and the Wilds past 1000 blocks in the wild (weight 0.05 % of vanilla, D-353); Chemical X anywhere | Molten zinc, 10 mb per 2 | Drops skull and bones; the armor recipes are removed. |
| Mutant enderman | Mutant Monsters | 4 | Nether and the Wilds in the wild (D-353); Chemical X anywhere | Liquid ender, 25 mb per 2 | A dropped endersoul hand becomes 4 ender pearls (dupe fix). |
| Mutant zombie | Mutant Monsters | 4 | Nether and the Wilds in the wild (D-353); Chemical X anywhere | Molten iron, 10 mb per 2 | Drops the hulk hammer. |
| Mutant creeper (and creeper minion) | Mutant Monsters | 4 | Chemical X only | Molten glass, 50 mb per 2 | Drops a creeper shard. |
| Mutant snow golem | Mutant Monsters | 4 | Chemical X only | Powder snow, 100 mb per 2 | |
| Spider pig | Mutant Monsters | 4 | Chemical X only | Venom, 25 mb per 2 | |
| Koboleton | L_Ender's Cataclysm | any | Wilds deserts (Cataclysm's own spawn rule: dry, hot, sandy, not badlands) | Molten gold, 5 mb per 2 | Was already live (found by the P14 audit) |
| Crab, penguin, moobloom, mauler, glare | Friends & Foes | any | Wilds only: crab on beaches and mangroves (weight 4), penguin on snowy beaches and stony shores (4), moobloom in flower forests in spring and summer (4), mauler in deserts, badlands, savannas (2, 3, 4), glare in dark forests (3, griefing off) (D-348) | Blood (Tinkers default); the moobloom like a cow | |
| Naga, foliaath, umvuthana, Elokosa howler | Mowzie's Mobs | any | Wilds only, by vanilla biome tag: naga on beaches at night (rate 10), foliaath in jungles (20), umvuthana in savannas (3), howler in forests at night (3) (D-349) | Venom; earth slime; molten gold, 10 mb per 4; liquid soul (25 mb per 2) | Masks stay trophies; the naga fang dagger has no recipe |
| Foxhound, wraith | Quark | 4 | Nether: foxhound in wastes and basalt deltas (weight 10) and soul sand valley; wraith in soul sand valley (D-354) | Molten quartz, 25 mb per 2; liquid soul, 50 mb per 2 | Shiba (passive) tames in Wilds mountains (weight 8) |
| Umvuthi | Mowzie's Mobs | 2 | The Sun Grove gateway (D-341) | Does not melt (gate boss) | Sol Visage trophy |
| Sculptor | Mowzie's Mobs | 3 | The Sculptor's Call, blown in the overworld (D-342) | Does not melt | Test pays zinc, pig iron, manasteel |
| Dead King | Iron's Spells | 4 | The Bone Court gateway (D-343) | Does not melt | Necronomicon, blood staff |
| Tyros | Iron's Spells | 4 | Iron's Citadel in the Nether, among bastions (D-347) | Does not melt | No scythe in loot |
| Ancient Remnant, Scylla | L_Ender's Cataclysm | 5 | The Cursed Sands and The Storm Spire gateways (D-344) | Do not melt | |
| Guardian of Gaia | Botania | 5 | Botania's ritual (D-347) | Does not melt | |
| Maledictus, Leviathan | L_Ender's Cataclysm | 6 | The Frosted Prison and The Abyssal Rift gateways (D-345) | Do not melt | Each gate pays a void core |
| Watcher, prowler | L_Ender's Cataclysm | 6 | Ascension extras (D-352) | Do not melt | |

Melting recipes live in `kubejs/server_scripts/creatures_melting.js` (ids `modpack:entity_melting/creatures/<id>`). The Friends & Foes illusioner joins `forge:illagers` and the moobloom `tconstruct:meltable/farm_animals`, so both melt like their vanilla kin. Gate-only creatures (trial minions and bosses) do not melt: their gate pays (D-066).

## Boss roster (Q4)

Every boss the pack's jars register, read from their `en_us.json` entity names (Cataclysm 3.16, Mowzie's 1.8.2, Iron's 3.16.4, Friends & Foes 5.0.7, Cataclysm: Spellbooks 1.2.9) [measured 2026-12-14]. Each boss has a quest that asks for the kill, a Littlestar sticker on the boss pages of her album whose line is her reaction (D-440), and is one task of the Boss Hunter. Rewards are the quests' own; the bosses' drops come on top.

| Boss | Act | Home (decision) | Kill quests | Sticker (page) |
|---|---|---|---|---|
| Umvuthi | II | Sun Grove gate (D-341) | `bestiary/p14_umvuthi` (8 rose gold) | `boss_umvuthi` (Boss Fights) |
| Ferrous Wroughtnaut | III | Wrought Chamber gate (D-067) | `bestiary/c_wroughtnaut`, `coop/l7_back_to_back` | `boss_wroughtnaut` |
| Frostmaw | III | Frozen Throne gate (D-067) | `bestiary/c_frostmaw`, `coop/l7_cold_shoulder` | `boss_frostmaw` |
| King Slime | III | Slime Moon on the home farm (D-130) | `act3_slime_brass` repeatable, `bestiary/c_king_slime` | `slime_moon` (Sky & Stars) |
| Sculptor | III | Sculptor's Call (D-342) | `bestiary/p14_sculptor` (crafts the call) | `boss_sculptor`, at his arrival (D-441) |
| Wildfire | IV | F&F citadel, Nether | `bestiary/c_wildfire` | `boss_wildfire` |
| Ignis | IV | Burning Arena, Nether; Altar of Fire (D-091) | `act4_nether/ignis`, `act5_blaze` together, `dungeons/ignis_rekindled`, `bestiary/l23_ignis` (8 emeralds) | `boss_ignis`; `rematch` (Legends) |
| Netherite Monstrosity | IV | Soul Black Smith, Nether | `act4_nether/monstrosity`, `dungeons/monstrosity_rematch`, `bestiary/l23_monstrosity` (8 emeralds) | `boss_monstrosity`; `rematch` |
| Tyros | IV | Iron's Citadel, Nether (D-347) | `bestiary/p14_tyros` | `boss_tyros` |
| Dead King | IV | Bone Court gate (D-343) | `bestiary/p14_dead_king` | `boss_dead_king` (Bigger Fights) |
| Wither | IV | Summoned in the Nether (D-227) | `bestiary/l23_wither` (8 emeralds) | `boss_wither` |
| Ancient Remnant | V | Cursed Sands gate (D-344) | `bestiary/p14_remnant` | `boss_remnant` |
| Scylla | V | Storm Spire gate (D-344) | `bestiary/p14_scylla` | `boss_scylla` |
| Guardian of Gaia | V | Botania ritual (D-347) | `bestiary/p14_gaia` | `boss_gaia` |
| Ender Dragon | VI | The End | `act6_end/dragon` | `boss_dragon` |
| Ender Guardian | VI | Ruined Citadel, End (D-043) | `act6_end/guardian` (its gauntlet), `dungeons/guardian`, `bestiary/l22_ender_guardian` (16 emeralds) | `boss_ender_guardian` |
| Chaos Guardian | VI | Draconic chaos islands | `act6_end/chaos`, `bestiary/l22_chaos_guardian` (16 emeralds) | `boss_chaos_guardian` |
| Maledictus | VI | Frosted Prison gate (D-345) | `bestiary/p14_maledictus` | `boss_maledictus` (The Biggest) |
| Leviathan | VI | Abyssal Rift gate (D-345) | `bestiary/p14_leviathan` | `boss_leviathan` |
| Harbinger | finale | The Last Gate; Ascension wave 15 (D-099) | `finale/last_gate`, `bestiary/harbinger` (16 emeralds) | `boss_harbinger` |
| Watcher and Prowler | post-game | Ascension extras (D-352) | `bestiary/q4_machines` (16 emeralds) | `boss_machines` |
| All of the above | post-game | | `bestiary/q4_boss_hunter` (32 emeralds, an advanced dungeon key, 10 levels) | `boss_hunter` |

Every trial page also earns "Uninvited Guests" (Legends); one quest may now earn two stickers (D-444). Event tie-ins: the King Slime rises only on the Slime Moon, Ignis and the Monstrosity return in the Dungeons rematches and in Ascension waves 5 and 10, and the Comet of Comet Night keeps its own Sky sticker.

Not on the roster, and why (D-443):
- Mini-bosses inside a trial (kobolediator, wadjet, aptrgangr, coralssus, the umvuthana raptor) and the ender golem: they are waves or guards of a boss already listed; the golem and the Ignited Revenant keep their own Bestiary pages.
- Warden and Elder Guardian: no home. Ancient cities and monuments are off (D-250) and the deep dark is the void's Open Sky biome (D-245).
- Netherite Ministrosity (a pet from the netherite effigy), the legacy ancient ancient remnant and old netherite monstrosity (off, D-355); Cataclysm: Spellbooks registers only summons, no boss.
- The Mimic (Artifacts) is a dungeon chest monster with its own pages, not a boss.

## Turned off
- Friends & Foes: barnacle, illusioner and rascal spawns (D-355); illusioner shack, illusioner training grounds and iceologer cabin structures; the zombie horse trap (crash, D-071). Config: `config/friendsandfoes.json`.
- Mowzie's Mobs: every structure; the bosses and the bluff have empty biome lists (they come by gate or call). Config: `config/mowziesmobs-common.toml`.
- Quark: crabs, forgotten, stonelings and toretoises (D-354, D-355). Cataclysm: amethyst crab, deep-ocean wild spawns, legacy duplicates. Tinkers: terracube (D-355).
- Mutant Monsters: configs unchanged; world spawns are cancelled outside the Nether and the Wilds, and the mutant creeper and snow golem only come from Chemical X (`kubejs/server_scripts/creatures_spawns.js`, D-353).

## How it was checked
- `/creatures selftest` (in `tools/tests/act3.txt`) checks the spawn rule, every melting recipe, all eight gate pearl recipes and gateways, the Sculptor's call, the removed armor and weapon recipes and the island guard on a called Sculptor [measured by the smoke test]. `tools/tests/p14-creatures.txt` checks the Leviathan and Sculptor test loot and the Nether citadel.
- Console tests: an iceologer survives only in winter; an endersoul hand item becomes 4 pearls; the Wroughtnaut and Frostmaw keep `active` from the gateway NBT; both boss loot tables drop the helm and iron, or blue ice, and never the axe or the crystal [measured by the smoke test].
- `/creatures selftest` also checks that every boss has an album sticker, that a trial page earns both its boss sticker and "Uninvited Guests", and that the first Ignis kill earns his (Q4).
- Needs a client: the gateway fights, the lantern's look at night, an iceologer patrol in a real winter, the hulk hammer's power, the quest book layout.

## Review (P11, L19)

The Act 3 pages after the L19 review (2026-12-13, [notes](research/notes/2026-12-13-p11-l19-act3-review.md)):
- The blaze page depends on `act3_slime_brass/seal`, like the other Act IV creatures (D-188).
- Boss pages pay items that feed the act: the Ferrous Wroughtnaut gives a precision mechanism, the Frostmaw 16 zinc ingots, the King Slime 2 sky slime crystals (each with its 3 levels).
- The King Slime rises only near islanders at home (D-187), so its page is earned on the player's own farm.
