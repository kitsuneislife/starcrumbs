> **Summary.** Act 5 "Blaze" as built (2026-12-12, lote L3 of phase P6): blazing blood fires the forge to 1500 °C, a Create loop makes more blood from lava, the Tier 4 alloys pour, two custom gateways supply magma and ancient debris, Botania reaches terrasteel and Alfheim, and the team forges a twelve-frame End portal that stays sealed until the act gate. Also the Market chapter. Expanded in P9 (L9) and P10 (L15), reviewed in P11 (L21: Botania gear out, cross-mod Draconic parts, Comet Night, one purpose script, Market sinks). Checked by the smoke test, console tests and the audit; not yet playtested [unverified in game].

# Act 5 "Blaze" (as built)

## Contract with Act 4
Act 4 (lote L2) removes blaze entity melting and adds the KubeJS item `starcrumbs:blazing_heart`, which melts into blazing blood and drops only for players with the stage `blaze` (granted by the Act 4 gate). This act builds on those names and implements neither. Until the Act 4 chapter exists, the Act 5 chapter depends on `act2_smeltery/foundry`; relink it to the Act 4 gate when L2 lands.

The opening quest asks for a bucket of blazing blood (not the heart), so the chapter loads cleanly with or without L2's item.

## Original mechanics
1. **Blood Calls Blood.** Create mixing, superheated: 50 mb blazing blood + 1 blaze rod + 100 mb lava → 250 mb blazing blood (`starcrumbs:act5/blood_calls_blood`). Blood is needed to start, so the first blood is still a heart; a rod cast from 100 mb blood closes the loop, so the net gain is 100 mb blood per cycle paid in lava and a blaze cake's worth of superheat. It automates the Act 4 hand step (hunting blazes for hearts) [inferred from recipe numbers].
2. **Magma Tide** (`kubejs/data/starcrumbs/gateways/magma_tide.json`). A small gateway of magma cubes (sizes 2 to 4, three waves) with `player_damage_only: false`, so cubes may die in a smeltery: a cube melts into 25 mb `forge:magma`, cream into 250 mb [Tinkers data, measured in the dump]. Rewards magma cream and magma blocks. It feeds queen's slime (90 cobalt + 90 gold + 250 magma at 1150 °C). Pearl: magma blocks, magma cream and a blazing blood bucket.
3. **The Ancient Forge** (`kubejs/data/starcrumbs/gateways/ancient_forge.json`). The sieve-free source of ancient debris: three waves of magma cubes, wither skeletons and blazes, then "the Forgemaster" (a piglin brute with +80 health, +8 armor, a golden axe). Rewards 6 ancient debris per win (1 + 1 + 4) and a netherite upgrade smithing template; failure is a fiery explosion that breaks no blocks. Pearl: hepatizon, magma blocks, gold blocks and a blazing blood bucket. Since D-020 the Nether is real, so debris can also be mined and bastions hold templates, but this gate is the steady source; vanilla smithing copies the template with diamonds and netherrack. Each win counts on the Debris Board (D-089).
4. **The Twelve-Eyed Gate.** End portal frames are craftable (`[' P ','OHO','OOO']`: ender pearl, hepatizon, obsidian; `starcrumbs:act5/end_portal_frame`). The team builds the ring of twelve; the vanilla portal forms when the last eye seats. Eyes refuse to seat without the stage `end` (see the End seal below).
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
- **Gateways:** the endless blaze and hellish fortress gates take manyullyn (`mod_entry_gates.js`, kept). Gate names follow Gateways' scheme, id with `:` as `.` (`starcrumbs.magma_tide`), in `tools/strings.jsonc`.
- **Dungeons:** "The Burning Key" takes 8 hepatizon (consumed) and gives the team an advanced key and a theme-1 key (blazes, brutes, wither skeletons): `/dimdungeons givekey advanced {p}` and `/dimdungeons givekey basic {p} 1`, elevated, one claim per team.
- **Bosses (optional):** a team rematch with Ignis, called back with burning ashes (D-091; the first kill and the monstrosity are act 4 quests). Their arenas are Nether structures, so they depend on how Act 4 generates the Nether [unverified].

## The End: real dimension, sealed
- `config/skyblockbuilder/dimensions.json5`, End block: `"Default": true` (it was `false`, which voids structures and outer islands). The End now has the dragon island, outer islands and End cities. Console tests run `locate structure minecraft:end_city` and `locate biome minecraft:end_highlands` from the End on a fresh world: both pass [measured].
- `kubejs/startup_scripts/act5_end_seal.js`: (1) a right click with an eye of ender on an empty frame is cancelled unless the player has `end`; (2) `EntityTravelToDimensionEvent` to `minecraft:the_end` is cancelled for players without `end`, and for other entities unless a player with `end` is within 8 blocks. Messages `starcrumbs.end.eye_refused` and `starcrumbs.end.sealed`.
- The gate quest runs `/kubejs stages add {p} end` for whoever claims it. `kubejs/server_scripts/act5_blaze.js` makes the stage belong to the island: when any member has it, the island id goes into `server.persistentData.act5EndIslands`, and every other member gets the stage at login or within 5 s while online, with the message `starcrumbs.end.opened`.

## Market (P3-T6)
`tools/quests/market.jsonc`, order 23. Repeatable quests that take emeralds (witches melt into emerald in Act 2). Rows by act; each offer depends on the act quest that opens it.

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
The Ancient Forge's completion reward runs `/act5 forge_win <summoner>` (gateway command rewards run at permission 2). Wins live in `server.persistentData.act5ForgeBoard` keyed by island id; a `text_display` tagged `starcrumbs_forge_board` sits on the hub's west plaque (D-323: fixed, half size, seen from about 20 blocks) with the top 8 islands, redrawn on each win and on server load. `/act5 forge_board` redraws it; `/act5 selftest` checks the ranking and every L9 recipe change. Strings in `tools/strings.d/l9.jsonc`. A win with an islander within 32 blocks of the summoner also gives everyone there the stage `coop_forge_party`, the Co-op hub's "Forge Party" quest (`tools/quests/coop.l9.jsonc`, band y 15.5).

### Burning dungeons (`kubejs/server_scripts/act5_dungeon_loot.js`, D-093)
Theme 1 dungeon chests swap from the act 3 basic tables to `kubejs/data/starcrumbs/loot_tables/chests/act5_burning_{easy,hard}.json` on first open: blaze rods, magma cream, blaze cakes, blazing blood, gold and quartz blocks, emeralds and books (easy); manyullyn, netherite scrap, blaze cakes, burning ashes, diamonds, treasure books, rare to mythic affixed gear and gems, artifacts (hard). `/act5 dungeon_selftest` rolls both 200 times, checks for act 6 items and tests the swap rule. The Market's key offers point to the Dungeons hub delves.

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
- The Debris Board hangs on the hub's west plaque (D-323); before that it floated 4 blocks above the world spawn point, which lies off the hub, in the open sky [measured in a client, 2026-12-13].

## Expansion (P10, L15)
Lote L15 of P10 brought in Draconic Evolution without its gear, as the charter's [Draconic contract](expansion-p10.md#the-draconic-contract-l15-and-l16) asks. Draconium is a Tinkers metal that only blazing blood melts. Fusion crafting is the act's gate machine and drinks Crafts & Additions FE. The energy core is the island's power bank. Decisions D-145 to D-152; sources, the depth audit and dead ends are in the [research note](research/notes/2026-12-12-p10-l15-act5-draconic.md).

### Mods
| Mod | Version | Side | Role |
|---|---|---|---|
| Draconic Evolution | 3.1.2.621 (Modrinth) | both | draconium, fusion crafting, energy core; Act VI tiers belong to L16 |
| Brandon's Core | 3.2.1.302 (Modrinth) | both | library (energy wrapping, GUIs) |
| CodeChicken Lib | 4.4.0.528 (Modrinth) | both | library (rendering, packets) |

`config/brandon3055/DraconicEvolution.cfg` ships the file DE writes with one change, `disableLargeReactorBoom = true` (the fallback behind L16's meltdown containment, D-152). The random `serverID` line is left out so each world writes its own. The chaos guardian, its island, the reactor and the awakened and chaotic items keep their defaults for L16.

### Removed (D-145)
One list in `kubejs/startup_scripts/act5_draconic.js` (`global.act5DraconicRemoved`) drives both the recipe removal (server) and the JEI hiding (client).
- Removed: every tool, weapon, bow, staff, chestpiece and capacitor (wyvern, draconic, chaotic); all modules and the module core; dislocators and their pedestal, receptacle and inhibitor; the portal; magnets; the generator, grinder, energy transfuser, disenchanter and celestial manipulator; the stabilized spawner, mob soul and creative items.
- Kept: ores, dust, ingot, nugget and block; the draconium core and wyvern energy core; the crafting core and injectors; the energy core, stabilizers and pylon; crystals and the crystal binder; the draconium chest; flux and fluid gates, potentiometer, rain sensor, entity detectors, infused obsidian, particle generator and info tablet.
- Untouched for Act VI (L16): the wyvern core (L16 builds it from End materials, which have no source before Act VI), wyvern and higher injectors, awakened and chaotic recipes, the reactor.

### Draconium (D-146, D-147; `kubejs/server_scripts/act5_draconic.js`)
- **Sources.** Deep Nether ore (y 4 to 16, rare veins) breaks into 2 to 4 dust, so an Act IV team can mine it. Comets, burning dungeon chests (hard table, weight 3, 2 to 5 dust) and the Ancient Forge (6 dust per win) add more. Both stock smelting recipes are gone.
- **Melting.** At 1300 C, so only blazing blood (1500 C) melts it. Dust, ingot and nugget melt to 90/90/10 mb, a block to 810, and a silk-touched ore to 180 (ore rate). The result is `starcrumbs:molten_draconium` (KubeJS fluid, tag `forge:molten_draconium`, metal tooltip tag).
- **Casting.** Ingot (gold or sand cast), nugget and block.
- **Tinkers material `starcrumbs:draconium`.** Data is in `kubejs/data/starcrumbs/tinkering/materials/{definition,stats,traits}/draconium.json`, render info in `kubejs/assets/starcrumbs/tinkering/materials/draconium.json` (violet palette, generated sprites). Tier 4 with the netherite mining tier. Head 1100 durability, 3.0 attack, 9.0 speed. Plating chest 7 armor with 2.5 toughness. Trait Enderference on tools and armor. Parts cast from the fluid; ingots, nuggets and blocks repair.
- **Manyullyn without debris.** The alloy 180 cobalt + 90 draconium + 100 blazing blood makes 180 manyullyn at 1300 C. That is half the debris rate, but no Ancient Forge is needed, so a team can still reach the power machines.
- **Ids for L16.** Material `starcrumbs:draconium`, fluid `starcrumbs:molten_draconium`.

### Fusion altar and power bank (D-148, D-149)
- **Altar parts, rewritten.** The draconium core is 4 draconium ingots, 4 hepatizon ingots and a diamond. The crafting core is lapis blocks, 4 precision mechanisms and a draconium core. The basic crafting injector is diamonds, a draconium core, brass casings and a Crafts & Additions capacitor. Injectors take FE from connectors; the self-test checks the energy capability on a placed injector.
- **Energy core.** It is a fusion craft: catalyst a CC&A modular accumulator; ingredients 2 wyvern energy cores, 4 draconium ingots and 2 manyullyn ingots; DRACONIUM tier, 1 M FE. Stabilizers, pylon and particle generator keep their stock recipes (draconium and Act IV inputs).
- **End portal frames.** The shaped recipe `starcrumbs:act5/end_portal_frame` is gone. Instead there is one fusion craft: catalyst a stack of 12 obsidian; ingredients 4 hepatizon ingots, 2 draconium blocks, 1 terrasteel ingot and 1 precision mechanism; 8 M FE; result 12 frames. Tinkers, Botania, Create and Draconic each pay a part of the End.

### How to add a fusion recipe
1. Write it in a server script with `event.custom({...}).id('starcrumbs:<act>/fusion/<name>')`. L16 uses `kubejs/server_scripts/act6_draconic.js`. The verified JSON shape, with every key, is in the [research note](research/notes/2026-12-12-p10-l15-act5-draconic.md#the-fusion-recipe-json-verified).
2. One injector per ingredient. `tier` sets the lowest injector tier the craft needs: DRACONIUM for Act V, WYVERN or higher for Act VI. `total_energy` is the FE for the whole craft. A basic-tier craft lasts at least about 30 s, however much power arrives.
3. The catalyst may be a stack: `{type:'draconicevolution:ingredient_stack', count:N, items:[...]}`. An ingredient that must survive the craft is `{ingredient:{...}, consume:false}`.
4. To replace a stock recipe, `event.remove({ id: 'draconicevolution:<path>' })` first. Stock ids are `draconicevolution:components/*`, `machines/*` and `tools/*`.
5. Run `pwsh tools/smoke-server.ps1 -Dump` and `pwsh tools/audit/audit.ps1`. The audit maps the type to the crafting core, the basic injector and the alternator (`progression.d/l15.jsonc`). It does not read `tier`, so a WYVERN recipe should also need an Act VI input.

### Draconic Comets (D-150)
This is the act's event. Every minute of night, each island checks once: it needs an online member with stage `blaze` standing on the ground in the overworld, two days (48000 ticks) since its last comet, and a 1 in 6 roll.
- **The comet.** A size-6 magma cube "Comet Core" with 120 health (an attribute modifier, so it survives chunk reloads). It spawns 24 blocks above that member, glows and falls slowly. The island members get a chat line and a title.
- **The reward.** Killed by a player, it drops 8 to 12 draconium dust and 4 magma cream. The killer's online islanders get stage `act5_comet_slain` (the "Draconic Comet" quest). Its children are ordinary magma cubes.
- **Island guard.** Nothing is placed, broken or exploded, and there is no lightning. Cooldowns live in `server.persistentData.act5Comets` by island key.
- **Commands.** `/act5 comet <player>` calls one now (permission 2). `/act5 draconic_selftest` checks the removals, the melting, casting and material recipes, the fluid, the material registry, both fusion recipes, the injector capacitor, the injector's FE capability, a spawned comet's size and health, and the cooldown rule.

### Purpose tooltips
Superseded in P11-L21: the Draconic lines moved into the act's single purpose script, `kubejs/client_scripts/act5_purpose.js` (see [Review (P11, L21)](#review-p11-l21)). Act 6 items (wyvern core and injector) carry act 6's own lines.

### Quests
- **`act5_blaze.jsonc`, rows y 17.5 and 20:**
  - Dragon-Touched Dust: 8 dust.
  - Melted at Blood Heat: 4 ingots.
  - A Metal That Holds: a draconium pick head.
  - The Fusion Altar: a crafting core and 8 injectors. It teaches the layout, FE, and the same-height stall ([DE #1989](https://github.com/Draconic-Inc/Draconic-Evolution/issues/1989)).
  - The Island's Battery: core, 4 stabilizers, pylon.
  - Beyond Draconium (optional; points to Act VI).
  - Manyullyn Without Debris (optional).
  - Draconic Comet: a stage task.
- **Twelve Frames** now depends on The Fusion Altar, and its text describes the fusion craft.
- **Market:** contract `c_core`, 100,000,000 FE for 28 emeralds and 4 capacitors, opens with The Island's Battery ([hub-market.md](hub-market.md)).
- **Workshop** (fragment `tools/quests/workshop.l15.jsonc`, band y 44): Power Bank, 25,000,000 FE into a task screen, for 4 accumulators.

### Progression chains
Each chain below is enforced by a recipe and the audit, and taught by a quest.
1. Blazing blood (1500 C) → melts draconium (1300 C) → the Tinkers material `starcrumbs:draconium`.
2. Crafts & Additions capacitor and alternator FE → fusion injectors → the 12 End portal frames, which also take a Botania terrasteel ingot and a Create precision mechanism.
3. Crafts & Additions accumulator → Draconic energy core → the Market's 100 M FE contract and the Workshop's Power Bank.
4. Molten draconium → manyullyn without ancient debris.

### Tests and audit
- `tools/tests/act5.txt`: `act5 draconic_selftest` (it discards its own comet, so no death runs), a check that the comet is gone, a plain magma cube that drops no comet loot when killed, and `act5 comet @a` (parses; refused as more than one player).
- `tools/audit/progression.d/l15.jsonc`:
  - Station: `draconicevolution:fusion_crafting` takes the crafting core, the basic injector and the alternator.
  - Sources at Act IV: the Nether ore and the dust.
  - Expected at Act V: the ingot, the fluid, the material, the draconium core, crafting core, basic injector, energy core, pylon and stabilizer.

### Open risks (L15)
- The comet's look, its fall and its fight are tuned on paper; it has not been seen in a client [unverified in game].
- The comet reward path (a player kill: dust, cream, chat line, stage) runs only with a player online; the console tests cover the spawn, the health, the cooldown and a plain cube's death, not the reward [unverified in game].
- The energy core multiblock, the pylon and the fusion layout are stock Draconic, not played here. The pylon unlinking report ([#1809](https://github.com/Draconic-Inc/Draconic-Evolution/issues/1809)) concerns large cores.
- On 1.21.1, an energy core stored in AE2 spatial storage crashes the server ([#1931](https://github.com/Draconic-Inc/Draconic-Evolution/issues/1931)). AE2 arrives in Act VI. Not reproduced on 1.20.1 [unverified].
- The Tinkers material sprites are generated from the render info at runtime, and the material has no book page [unverified in a client].
- The rare Nether veins are the only dust source before Act V, so a team that never digs at y 4 to 16 reaches draconium through comets and the Forge instead. That is by design, but it is slower [needs playtest].

## Review (P11, L21)
A playthrough review of the act against the P11 charter ([expansion-p11.md](expansion-p11.md)). Findings table, depth check and sources: [research note](research/notes/2026-12-13-p11-l21-act5-review.md). Decisions D-204 to D-212.

### Changes
- **Botania gear out (D-204, review pending).** Terrasteel and elementium armor and tools, the terra blade, pick and axe, the star and thunder swords: recipes removed (`act5_blaze.js`, list in `startup_scripts/act5_botania_gear.js`) and hidden in JEI. The metals stay; the Tinkers modifiers (Terra, Terrestrial per armor piece, Elemental, Great Fairy) carry their effects and the quests now teach each one.
- **Cross-mod Draconic parts.** The draconium core takes a Botania mana diamond (D-205); the energy pylon takes a Crafts & Additions large connector (D-206).
- **Gateways (D-207).** Magma Tide and The Ancient Forge fail without fire; the Forge adds Weakness I for a minute.
- **Comets.** A slain core's children are plain, despawning magma cubes (D-212). Comet Night (D-208): moon phase 7, half the cooldown and a 1 in 2 roll, one chat line per player.
- **Purpose layer (D-211).** `kubejs/client_scripts/act5_purpose.js` replaces `act5_draconic.js` on the client; strings in `tools/strings.d/l21.jsonc`.
- **Market (D-210).** Magma Tide pearl and burning ashes offers; precision and liquid-experience contracts ([hub-market.md](hub-market.md)).

### Quests
- Fixed: hepatizon and manyullyn both open from White Hot (manyullyn needs debris, which the hepatizon-gated Ancient Forge supplies); manyullyn names its debris sources and Ambush; the broad blade names Momentum (it claimed manyullyn armor's Warded) and now gives the tough handle cast the cleaver needs (the cleaver gave it after the fact, and now gives the broad axe head cast); knightslime states its use and says "Fim"; queen's slime states its numbers; the terra plate asks for three manyullyn ingots; Terra on Steel teaches the full Terrestrial set; elementium teaches both modifiers; the Ancient Forge text matches its new failure; the blood burner states the real net gain (100 mb per cycle with a rod cast from blood).
- Reworked: "Precision by the Dozen" (D-209) asks for 16 and depends on Act 3's precision quest; the Act 5 mechanical arm quest is gone.
- New, all optional: Bones That Burn (blazing bones, the Conducting material), Power Into Motion (the electric motor), Power Without Wires (crystal binder and wireless crystal, rewards two relay crystals).
- Count: 46 quests, 16 optional.

### Chain links added
- Botania mana diamond → draconium core → crafting core, injectors, pylon, crystals.
- Crafts & Additions large connector → Draconic energy pylon.
- Create sequenced precision line → Market precision contract → emeralds → Magma Tide pearl, burning ashes.
- Create: Enchantment Industry experience drain → Market experience contract → emeralds.
- Tinkers blazing blood → blazing bone (necrotic bone from Act 5 wither skeletons) → Conducting tools, bow limbs, Drill Attack.

### Tests and audit
- `tools/tests/act5.txt`: a comet core over a barrier floor is killed from the console; its children exist, none is persistent, none is named. `act5 review_selftest` (`act5_blaze.js`): no recipe makes the removed gear (output scan by recipe id), terrasteel still forms, the Tinkers Botania modifiers stay, the draconium core holds a mana diamond and no diamond, the pylon holds a large connector. `act5 draconic_selftest` gained the Comet Night phase check.
- `tools/audit/progression.d/l21.jsonc`: expected at Act V: blazing bone, crystal binder, wireless and relay crystals (the mana diamond and large connector are earlier inputs, and the motor is already in `l9.jsonc`).

### Open risks (L21)
- D-204 removes gear players may expect from Botania; kitsuneislife reviews it. Manasteel gear (Act 3) is untouched and listed for the cross-act lote.
- Comet Night's announcement and the doubled comet rate have not been seen in a client [unverified in game].
- The comet-children fix uses `mergeNbt` on a dying entity to clear persistence; the console test checks the result, not every edge (a comet killed while its chunk unloads) [inferred].
- Market contract sizes are sized on paper [unverified in game].

## Integration review (P11, L23)

Cross-act fixes from [the integration review](integration-review.md) that touch this act:

- **Blazewood can be made** (D-228): `starcrumbs:act5/blood_seeds_from_ichor` and `starcrumbs:act5/bloodshroom_from_ichor` fill earth slime seeds and saplings with 250 mB ichor in a spout. The bloodshroom tree then gives the planks that Tinkers casts into blazewood with blazing blood; before, nothing grew bloodshroom.
- **The blaze pearl moved to Act IV** in the Market (D-232): it calls a basic blaze gateway, so live blazes arrived an act before the Nether; the foundry listing above is history ([hub-market.md](hub-market.md)).

## Boss trials (P14)
- The Cursed Sands (Ancient Remnant) and the Storm Spire (Scylla) gateways (D-344), with hepatizon, manyullyn, draconium and a mana diamond in their pearls; the Guardian of Gaia gets a Bestiary page (D-347).
