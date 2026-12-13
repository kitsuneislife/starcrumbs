> **Summary.** Act 5 "Blaze" as built (2026-12-12, lote L3 of phase P6): blazing blood fires the forge to 1500 °C, a Create loop makes more blood from lava, the Tier 4 alloys pour, two custom gateways supply magma and ancient debris, Botania reaches terrasteel and Alfheim, and the team forges a twelve-frame End portal that stays sealed until the act gate. Also the Market chapter. Checked by the smoke test, console tests and the audit; not yet playtested [unverified in game].

# Act 5 "Blaze" (as built)

## Contract with Act 4
Act 4 (lote L2) removes blaze entity melting and adds the KubeJS item `modpack:blazing_heart`, which melts into blazing blood and drops only for players with the stage `blaze` (granted by the Act 4 gate). This act builds on those names and implements neither. Until the Act 4 chapter exists, the Act 5 chapter depends on `act2_smeltery/foundry`; relink it to the Act 4 gate when L2 lands.

The opening quest asks for a bucket of blazing blood (not the heart), so the chapter loads cleanly with or without L2's item.

## Original mechanics
1. **Blood Calls Blood.** Create mixing, superheated: 50 mb blazing blood + 1 blaze rod + 100 mb lava → 250 mb blazing blood (`modpack:act5/blood_calls_blood`). Blood is needed to start, so the first blood is still a heart; a rod cast from 100 mb blood closes the loop, so the net gain is 100 mb blood per cycle paid in lava and a blaze cake's worth of superheat. It automates the Act 4 hand step (hunting blazes for hearts) [inferred from recipe numbers].
2. **Magma Tide** (`kubejs/data/modpack/gateways/magma_tide.json`). A small gateway of magma cubes (sizes 2 to 4, three waves) with `player_damage_only: false`, so cubes may die in a smeltery: a cube melts into 25 mb `forge:magma`, cream into 250 mb [Tinkers data, measured in the dump]. Rewards magma cream and magma blocks. It feeds queen's slime (90 cobalt + 90 gold + 250 magma at 1150 °C). Pearl: magma blocks, magma cream and a blazing blood bucket.
3. **The Ancient Forge** (`kubejs/data/modpack/gateways/ancient_forge.json`). The sieve-free source of ancient debris: three waves of magma cubes, wither skeletons and blazes, then "the Forgemaster" (a piglin brute with +80 health, +8 armor, a golden axe). Rewards 6 ancient debris per win (1 + 1 + 4) and a netherite upgrade smithing template; failure is a fiery explosion that breaks no blocks. Pearl: hepatizon, magma blocks, gold blocks and a blazing blood bucket. Since D-020 the Nether is real, so debris can also be mined and bastions hold templates, but this gate is the steady source; vanilla smithing copies the template with diamonds and netherrack. Each win counts on the Debris Board (D-089).
4. **The Twelve-Eyed Gate.** End portal frames are craftable (`[' P ','OHO','OOO']`: ender pearl, hepatizon, obsidian; `modpack:act5/end_portal_frame`). The team builds the ring of twelve; the vanilla portal forms when the last eye seats. Eyes refuse to seat without the stage `end` (see the End seal below).
5. **Steeped in Blood** and **Knightslime before the End.** Heated mixing: earth slime ball + 50 mb blood → 250 mb ichor (no Nether islands grow ichor slime), which opens cinderslime. Alloy: 90 cobalt + 250 sky slime + 250 molten ender + 250 molten obsidian → 180 knightslime at 1150 °C, so knightslime does not wait for ender slime (Act 6).

## Tier 4 Tinkers
| Alloy | Inputs (mb) | Temp | Where the inputs come from |
|---|---|---|---|
| Manyullyn | 270 cobalt + 90 molten debris → 360 | 1200 | cobalt (Act 4), debris (Ancient Forge) |
| Hepatizon | 180 copper + 90 cobalt + 100 molten quartz → 180 | 1400 | Act 2 copper, Act 4 cobalt and quartz |
| Queen's slime | 90 cobalt + 90 gold + 250 magma → 180 | 1150 | Magma Tide |
| Knightslime | stock: ender slime; here: sky slime + molten ender + obsidian | 1150 | Act 3 sky slime, ender pearls |
| Cinderslime | 90 gold + 250 ichor + 250 scorched stone → 180 | 1050 | ichor from blood, scorched bricks |
| Netherite | 40 debris + 20 gold → 10 | 1250 | Ancient Forge |

Fuel: blazing blood, 50 mb per burn, 1500 °C [Tinkers data, measured]. Quests check Tier 4 parts by NBT (`Material:"tconstruct:manyullyn"` on a large plate, hepatizon on a broad blade), then a cleaver. Netherite on Tinkers is a modifier: the upgrade template plus an ingot.

## Create, Botania, gateways, dungeons, bosses
- **Create:** precision mechanisms (sequenced assembly, needs brass and deployers from Act 3), the mechanical arm, the netherite diving helmet (sees in lava). Blaze cakes superheat the burner.
- **Botania:** the terra plate takes manyullyn, the four elemental runes, the rune of mana and a manasteel block (`mod_entry_gates.js`, kept as built in P4-T0). Terrasteel, the Tinkers Terra and Terrestrial modifiers (Tinkers' Integrations), the Alfheim portal, elementium and the Orechid follow.
- **Gateways:** the endless blaze and hellish fortress gates take manyullyn (`mod_entry_gates.js`, kept). Gate names follow Gateways' scheme, id with `:` as `.` (`modpack.magma_tide`), in `tools/strings.jsonc`.
- **Dungeons:** "The Burning Key" takes 8 hepatizon (consumed) and gives the team an advanced key and a theme-1 key (blazes, brutes, wither skeletons): `/dimdungeons givekey advanced {p}` and `/dimdungeons givekey basic {p} 1`, elevated, one claim per team.
- **Bosses (optional):** a team rematch with Ignis, called back with burning ashes (D-091; the first kill and the monstrosity are act 4 quests). Their arenas are Nether structures, so they depend on how Act 4 generates the Nether [unverified].

## The End: real dimension, sealed
- `config/skyblockbuilder/dimensions.json5`, End block: `"Default": true` (it was `false`, which voids structures and outer islands). The End now has the dragon island, outer islands and End cities. Console tests run `locate structure minecraft:end_city` and `locate biome minecraft:end_highlands` from the End on a fresh world: both pass [measured].
- `kubejs/startup_scripts/act5_end_seal.js`: (1) a right click with an eye of ender on an empty frame is cancelled unless the player has `end`; (2) `EntityTravelToDimensionEvent` to `minecraft:the_end` is cancelled for players without `end`, and for other entities unless a player with `end` is within 8 blocks. Messages `modpack.end.eye_refused` and `modpack.end.sealed`.
- The gate quest runs `/kubejs stages add {p} end` for whoever claims it. `kubejs/server_scripts/act5_blaze.js` makes the stage belong to the island: when any member has it, the island id goes into `server.persistentData.act5EndIslands`, and every other member gets the stage at login or within 5 s while online, with the message `modpack.end.opened`.

## Market (P3-T6)
`tools/quests/market.jsonc`, order 22. Repeatable quests that take emeralds (witches melt into emerald in Act 2). Rows by act; each offer depends on the act quest that opens it.

| Offer | Price | Opens with |
|---|---|---|
| Name tag, saddle, globe banner pattern | 6, 10, 8 | `act2_smeltery/hungry` |
| Basic dungeon key (team), blaze gate pearl | 24, 16 | `act2_smeltery/foundry` |
| Advanced key, burning key (team) | 32, 40 | `act5_blaze/deep_key` |
| Netherite upgrade template | 48 | `act5_blaze/ancient_forge` |
| Rib armor trim, Pigstep | 16, 20 | `act5_blaze/white_hot` |

No coin mod and no raw power: keys, rare templates and cosmetics only. Acts 3, 4 and 6 add their own rows.

## Quests
`tools/quests/act5_blaze.jsonc`, order 5, 32 quests (9 optional). Rows: blood and the loop, alloys, Tier 4 gear and netherite, late Create, Botania Terra; gateways, dungeon key and bosses above; the gate (gear) on the right needs the eyes, the frames, queen's slime, precision mechanisms and terrasteel. `tools/build-quests.ps1` gained item `nbt` (tasks and rewards, weak NBT match), task `consume`, quest `repeatable`, and command reward `team`.

## Tests and audit
- `tools/tests/act5.txt`: a pig in an End portal with no staged player stays in the overworld; End cities and outer islands exist; reward command forms parse (`kubejs stages`, `dimdungeons givekey`, `title` with a translate component, `playsound`). Gateways cannot be opened from the console (`open_gateway` needs a player: a NullPointerException in Gateways 4.2.6 [measured]); a clean load shows as "Registered 9 gateways" in `latest.log` [measured].
- `tools/audit/progression.jsonc`: Act 5 source `minecraft:netherite_upgrade_smithing_template` (gateway rewards are not modelled), and expectations for knightslime, cinderslime and ichor at Act 5. They are unreachable in this lote only because Act 3 and 4 sources (sky slime, brass, blaze burner) are missing. `minecraft:end_portal_frame: 5` waits until blazing blood is Act 5 (today it would skip on that same cause).

## Open risks and playtest checks
- The pig test shows the seal holds, but no negative control (a staged player) runs in the console [inferred].
- Do Magma Tide cubes reach the smeltery interior and melt there? Depends on gate placement [unverified in game].
- The terra plate multiblock needs lapis blocks: they come from soul-stained amethyst in act 4 (D-044).
- Ignis and the Monstrosity only spawn where Act 4's Nether generates their structures [unverified].
- Gate quest balance (debris per Ancient Forge run, 6) and Market prices need a playtest.

## Expansion (P9, L9)
Lote L9 of P9 added power, liquid experience, the Debris Board, the Island Contracts and a fine-mesh pass. Decisions D-085 to D-092; sources in the [research note](research/notes/2026-12-12-p9-l9-act5-power-market.md); Market tables in [hub-market.md](hub-market.md).

### Mods
| Mod | Version | Side | Role |
|---|---|---|---|
| Create Crafts & Additions | 1.3.3 (Modrinth) | both | FE power: alternator, electric motor, accumulator, connectors, tesla coil, rolling mill, liquid blaze burner (D-085) |
| Create: Enchantment Industry | 2.5.4b (Modrinth) | both | liquid experience, mechanical grindstone, Blaze Enchanter and Forger, printer (D-088) |
| Create: Dragons Plus | 1.11.9 (Modrinth) | both | library required by Enchantment Industry; adds freezing and ending fan processing, fluid hatch, blaze upgrade template |

No generator prints metal: the alternator only converts rotation, and the rolling mill's rods and wires melt back to exactly the metal they took (45 mb per rod or wire) [measured from the recipe dump].

### Recipe changes (`kubejs/server_scripts/act5_power.js`)
- Alternator, electric motor and tesla coil: the andesite alloy in their mechanical crafting becomes a manyullyn ingot (D-085). The accumulator, connectors, spools and rolling mill stay Act 3 (brass casing, capacitors), useful only once power exists.
- `createaddition:compat/tconstruct/*` removed: no Tinkers alloy in a Create basin (D-086).
- Blazing blood in a straw burner: 1000 mb, 12000 ticks, superheated; straws also roll from sugar cane (D-090). With Blood Calls Blood returning 200 mb net per cycle, one mixer feeds its own burner many times over [inferred from the recipe numbers; untested in game].
- Enchantment Industry: no super enchanting template; the printer takes a manyullyn ingot; `defaultconfigs/create_enchantment_industry-server.toml` caps levels at vanilla maximum, respects incompatibility, printing costs 1.5x (D-088). The Apotheosis integration machines are untouched: they already need Apotheosis materials (gem dust, mythic material, nether star).
- The spout takes leather instead of dried kelp (no kelp in the sky; the act 2 belts already use leather). Without it the printer and every liquid experience line were unreachable in the audit. Create: Wizardry's `cei_*` mixing recipes (rare, epic and legendary ink) switch on with Enchantment Industry; they feed Iron's Spellbooks inks from arcane essence and experience nuggets, act 4 materials, and the audit places them without skips.

### Debris Board (`kubejs/server_scripts/act5_forge_board.js`)
The Ancient Forge's completion reward runs `/act5 forge_win <summoner>` (gateway command rewards run at permission 2). Wins live in `server.persistentData.act5ForgeBoard` keyed by island id; a `text_display` tagged `modpack_forge_board` floats 4 blocks above the hub spawn with the top 8 islands, redrawn on each win and on server load. `/act5 forge_board` redraws it; `/act5 selftest` checks the ranking and every L9 recipe change. Strings in `tools/strings.d/l9.jsonc`. A win with an islander within 32 blocks of the summoner also gives everyone there the stage `coop_forge_party`, the Co-op hub's "Forge Party" quest (`tools/quests/coop.l9.jsonc`, band y 15.5).

### Burning dungeons (`kubejs/server_scripts/act5_dungeon_loot.js`, D-093)
Theme 1 dungeon chests swap from the act 3 basic tables to `kubejs/data/modpack/loot_tables/chests/act5_burning_{easy,hard}.json` on first open: blaze rods, magma cream, blaze cakes, blazing blood, gold and quartz blocks, emeralds and books (easy); manyullyn, netherite scrap, blaze cakes, burning ashes, diamonds, treasure books, rare to mythic affixed gear and gems, artifacts (hard). `/act5 dungeon_selftest` rolls both 200 times, checks for act 6 items and tests the swap rule. The Market's key offers point to the Dungeons hub delves.

### Quests
- `act5_blaze.jsonc` row y 15: Spin to Spark (alternator), A Burner That Drinks (straw), Lightning on Tap (tesla coil, optional), Experience, Bottled (grindstone; gives the blaze upgrade template), The Blaze Enchanter.
- Fine mesh: Ignis is the team rematch (D-091); the duplicate monstrosity quest is gone (act 4 has it, and its text promised the removed Infernal Forge); The Ancient Forge text no longer claims there are no bastions and points to the Debris Board; Portuguese terms aligned (D-092).
- `tools/build-quests.ps1` gained quest `cooldown` (→ `repeat_cooldown`, seconds) and task types `fluid` (`fluid`, `amount` mb) and `forge_energy` (`value` FE).
- No bestiary page: the three mods add no mobs.

### Tests and audit
- `tools/tests/act5.txt`: `act5 selftest` (board counting and ranking, blood burner and straw recipes present, compat alloys and the super template absent, manyullyn in the three machines and the printer), the board entity exists after `act5 forge_board`, and `act5 forge_win @a` parses.
- `tools/audit/progression.d/l9.jsonc`: stations for charging (tesla coil), rolling (rolling mill), grinding (grindstone), infusing (infuser), freezing and ending (fan plus powder snow or dragon's breath); expectations alternator, motor, tesla coil, Blaze Enchanter, Forger and printer at 5, straw at 3, grindstone at 2; source: the blaze upgrade template at 5.

### Open risks (L9)
- Task screens fed by funnels, pipes and connectors are read from FTB Quests' source (item, fluid and energy capabilities on the screen block entity), not seen in game [unverified in game].
- Contract cooldowns start when the team claims the reward; an hour of real time may be short or long for a given team [needs playtest].
- Bastion chests also give the blaze upgrade template, so a bold team can reach the Blaze Enchanter in act 4. Accepted: it is capped at vanilla levels.
- The burning-chest swap runs on right-click; a hopper or Create funnel that empties a vanilla chest before anyone opens it gets the act 3 roll, and swapping a Lootr chest that one player already opened leaves that player's act 3 inventory [inferred from Lootr and Dimensional Dungeons source; not seen in game].
- The Debris Board sits 4 blocks above the shared spawn; a team that builds a roof there hides it [inferred].
