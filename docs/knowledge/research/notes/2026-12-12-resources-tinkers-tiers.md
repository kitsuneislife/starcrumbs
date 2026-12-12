> **Summary.** Tinkers' Construct 3.12.1 on Forge 1.20.1 already ships a full material ladder (T0-T4, plus a hidden T5 "ancient") whose only external needs are a few ores (cobalt, debris, quartz, amethyst, gold, zinc if Brass is wanted); in a void world the real problems are worldgen-only sources (cobalt, slime islands, geodes) and the fuel/temperature gate, not missing mods. Sieve-free sources that fit: smeltery mob melting (iron, copper, gold, emerald, glass, ender, blazing blood), a keep-the-Nether-vanilla rule, Botania Orechid, Create Ore Excavation veins, Gateways/Dimensional Dungeons loot, and Mystical Agriculture only as a multiplier (its seeds need the real material first).
> Recommendation: Create (tech spine) + Botania (magic spine, best Tinkers integration) + Iron's Spells with Construct's Casting; skip Mekanism, Thermal, Immersive Engineering, Create Sifting, Create Metallurgy; the tier map is in section 4.

# Resources, Tinkers progression spine and tier gates (2026-12-12)

Tags: [measured] = I fetched the file, API or page on 2026-12-12 (TC data files are from the `1.20.1` branch of SlimeKnights/TinkersConstruct; Modrinth numbers from `api.modrinth.com/v2/project/<slug>/version?loaders=["forge"]&game_versions=["1.20.1"]`). [inferred] = my arithmetic or reasoning on measured facts. [unverified] = search snippet, memory, or not opened. Context already covered in the other notes (versions, Skyblock Builder, Apotheosis bridge, seasons) is not repeated; see [vision](../../../vision.md), [tinkers-apotheosis](2026-12-12-tinkers-apotheosis.md), [skyblock-exploration](2026-12-12-skyblock-exploration.md), [seasons-economy-progression](2026-12-12-seasons-economy-progression.md).

## 1. Tinkers' Construct 3 as the progression spine (Forge 1.20.1, TC 3.12.1.231)

### 1.1 Material tiers (from `tinkering/materials/definition/*.json`) [measured]

The tier number below is TC's own `tier` field (it decides where a material shows in the book and which random "default material" pools it can appear in). Correction to the usual rule of thumb: **copper is tier 1 and gold is tier 2** in this version; copper heads already mine at iron level.

| Tier | Materials (craftable = made from raw items; cast = needs molten metal in the smeltery) | Source in a void skyblock [inferred unless tagged] |
|---|---|---|
| 0 | wood, leather, string, feather | trees, cows, spiders, chickens |
| 1 | rock, flint, bone, **copper**, bamboo, cactus, chorus, vine, leaves, horn, paper, wool | cobble (cobblegen), gravel (flint: TC adds 3 gravel to flint, config `addGravelToFlintRecipe`, [measured]), skeletons; copper ingot from drowned melting or Orechid/Create |
| 2 | **iron, gold**, seared stone, scorched stone, slimewood, sky slime, earth slime, slimeball, venom bone, amethyst, glass, clay, gunpowder, redstone, prismarine, turtle, phantom, necrotic bone, honey, cheese, whitestone; compat: silver, lead, aluminum, osmium, ironwood, treated wood | iron from zombies and golems, gold from piglins, seared stone from guardians and silverfish, slime from slime mobs/trees, venom from spiders |
| 3 | **cobalt, slimesteel, amethyst bronze, rose gold, pig iron**, obsidian, steel, blaze, nahuatl, jadeite, ender pearl, glowstone, ice, ichor, quartz, magma, magnetite, kobold, darkthread; compat alloys: bronze, constantan, electrum, invar, pewter, plated slimewood, necronium, steeleaf | see 1.2 |
| 4 | **manyullyn, hepatizon, queen's slime, cinderslime, knightslime, ender slime**, blazing bone, blazewood, dragon scale, end rod, shulker, jeweled hide, ancient hide; compat: nicrosil, fiery, knightmetal | see 1.2 |
| 5 (hidden) | ancient (netherite scrap) | ancient debris |

Mining tier of the head [measured, stats files]: copper/iron/seared/slimewood = iron; cobalt, slimesteel, amethyst bronze, pig iron, steel, bronze = **diamond** (obsidian, ancient debris); manyullyn, hepatizon, queen's slime, cinderslime, knightslime, ancient = **netherite**.

### 1.2 Alloys and what each one needs [measured, `recipes/smeltery/alloys/*.json`]

Amounts in mB (ingot = 90 mB). "Temp" is the alloy temperature; a fuel must reach it (fuel temperatures [measured, `melting/fuel/*`]: solid fuel 800, lava 1000, blazing blood 1500, so the smeltery cannot make anything above 1000 without blazing blood [inferred from the TC rule that fuel temperature caps melting; not re-tested in game]).

| Alloy (tier) | Inputs | Temp | Where the inputs come from without sieves |
|---|---|---|---|
| Rose gold (3) | 90 copper + 90 gold | 550 | mob melting, Orechid; **Travelers' armor is fixed rose gold + leather**, so this is the first armor gate |
| Pig iron (3) | 90 iron + 500 meat soup + 250 honey | 811 | meat soup = melting cow, pig, sheep, chicken, rabbit, goat, hoglin, fish (50 mB/op); honey = bees, Create mixing honey recipe, Productive Bees; fits a farm loop |
| Slimesteel (3) | 90 iron + 250 sky slime + 250 seared stone | 900 | sky slime = sky slimeball (250) or sky slime mob (25/op); seared stone from guardian/silverfish melting or clay melting |
| Amethyst bronze (3) | 90 copper + 100 molten amethyst | 820 | amethyst shards: no geodes in a void world, so a starter geode in the island template, Mystical Agriculture amethyst crop (tier 2), or loot |
| Cobalt (3) | not an alloy: **ore only** (Nether `cobalt_ore_small/large`) | 950 | see 1.5; this is the one T3 metal with no void-world source |
| Manyullyn (4) | 270 cobalt + 90 molten debris | 1200 | needs blazing blood fuel; debris from Nether or Orechid Ignem (0.63% of operations) |
| Hepatizon (4) | 180 copper + 90 cobalt + 100 molten quartz | 1400 | blazing blood; quartz from Nether, Orechid Ignem (84%), Create soul sand splashing |
| Queen's slime (4) | 90 cobalt + 90 gold + 250 magma | 1150 | magma = magma cube melting (25/op) or magma block |
| Knightslime (4) | 90 cobalt + 250 ender slime + 250 molten obsidian | 1125 | ender slime from End islands or planted trees; obsidian = 250 water (catalyst) + 100 lava in the smeltery [measured], so no mining |
| Cinderslime (4) | 90 gold + 250 ichor + 250 scorched stone | 1050 | ichor needs the Nether blood slime; scorched stone from Nether grout |
| Netherite | 40 molten debris + 20 gold (config `cheaperNetheriteAlloy` true by default) | 1250 | blazing blood |
| Compat alloys | bronze (270 copper + 90 tin), electrum (gold + silver), constantan (copper + nickel), invar (iron + nickel), pewter (lead + tin), brass (copper + zinc), plated slimewood (needs zinc) | 330-920 | with `allowIngotlessAlloys` true (default) a compat material exists as soon as any component metal is present in the pack, even without a mod ingot [measured, Config.java and definition conditions] |

Practical reading [inferred]: **blazing blood (Nether fortress blazes) is the T4 gate**, and cobalt is the T3 gate. The ladder needs no external mod for T0-T4 except zinc if Brass is wanted.

### 1.3 Armor sets and their requirements [measured, `tool_definitions/*.json`, `stats/*.json`]

| Set | Build | Gate |
|---|---|---|
| **Travelers' gear** (helmet to boots, shield) | fixed materials: **rose gold + leather**; 1 ability, 2 defense, 2 upgrade slots | copper + gold alloy; early-mid armor |
| **Plate armor** (4 pieces + plate shield) | plating (per slot) + maille, any material that has plating stats; default pool tier 1-2; 3 defense + 2 upgrade slots; shield blocks 100 at 180 degrees | plating stats exist for copper, iron, gold, seared, scorched, silver, lead, aluminum, osmium, cobalt, slimesteel, amethyst bronze, rose gold, pig iron, steel, bronze, electrum, constantan, invar, pewter, obsidian, manyullyn, hepatizon, queen's slime, cinderslime, knightslime, nicrosil, fiery, knightmetal, ancient. Chestplate armor/durability examples: iron 5/240, cobalt 7/480 (+1 toughness), slimesteel 6/640, manyullyn 7/560 (+3 toughness), queen's slime 7/800, hepatizon 7/512 (+2 toughness), fiery 8/400 |
| **Slimesuit** (+ slime wings) | slimeskin = leather + molten slime (250 mB per piece of skin in the recipes seen: `sky.json`); 2 abilities, 3 upgrade slots | slime fluid + leather; sky/earth early, ender/ichor late |
| Shields | `travelers_shield` (wood + leather), `plate_shield` | as above |

### 1.4 Modifiers that need special items [measured, `recipes/tools/modifiers/**`]

| Modifier | Item(s) | Where it comes from (void world) |
|---|---|---|
| Wings (chestplate) | elytra | End cities (End must keep structures) or dungeon loot |
| Dragonborn (armor defense) | dragon scale x5 per level | ender dragon, damaged by explosions, config `drop_dragon_Scales` true |
| Draconic (slotless) | 3 dragon scale + 2 dragon's breath | dragon + breath bottles |
| Shulking | shulker shell x3 per level | shulkers (End cities) |
| Turtle shell | scute x5 per level | turtles |
| Revitalizing | jeweled apple x2 per level | TC recipe (apple + diamond fluid) |
| Soulbound | echo shard | Ancient Cities (absent in a void world) or dungeon loot |
| Necrotic | wither bone + ichor congealed slime + ghast tear (max 5) | Nether fortress, Nether |
| Netherite upgrade | netherite upgrade template + netherite ingot | Nether bastion template (vanilla) |
| Unbreakable | 2 shulker shells + dragon's breath + 2 netherite | End game |
| Exchanging | 2 sticky pistons + hepatizon + 2 ender pearls | T4 |
| Expanded (AOE) | 2 pistons + amethyst bronze + 2 ichor slimeballs | T3 + Nether slime |
| Warping | ender slime vines/crystals/congealed | End slime |
| Boundless, Reflecting | obsidian panes, ichor crystals; congealed sky/ichor/earth slime (4 each) | slime ladder |
| Luck 3 | 2 rose gold + rabbit foot + diamond + name tag | T3 |
| Autosmelt | raw ore + blast furnace + ingot + 2 coal blocks | ordinary |
| Experienced | 3 experience bottles per level (max 5) | XP |
| Worldbound | netherite scrap | debris |

### 1.5 Sieve-free resource mechanics already inside Tinkers

**Entity melting in the smeltery** [measured, `recipes/smeltery/entity_melting/*.json`; mechanic per [TC docs](https://slimeknights.github.io/docs/json/recipes/entity-melting)]: the recipe runs once per second while the mob stands in the smeltery or foundry, deals `damage` and yields up to `result` mB, scaled down proportionally when the mob has less health left than `damage`. The arithmetic column is mine [inferred].

| Mob (tag) | Fluid per second | Damage | Example total at full health |
|---|---|---|---|
| Zombie, husk, zombie horse | 10 iron | 4 | 20 HP: 5 ops, 50 mB (about 0.55 ingot) |
| Iron golem | 10 iron | 4 | 100 HP: 25 ops, 250 mB (2.8 ingots) |
| Drowned | 10 copper | 4 | 20 HP: 50 mB; zombies convert to drowned in water, a classic loop |
| Piglin family (`forge:piglins`) | 10 gold | 4 | piglin 16 HP: 40 mB |
| Villager | 25 emerald | 5 | 20 HP: 100 mB (1 emerald) |
| Illagers (pillager, vindicator, evoker) | 25 emerald | 2 | pillager 24 HP: 300 mB (3 emeralds) |
| Blaze | 20 blazing blood | 2 | 20 HP: 200 mB; also the T4 fuel |
| Creeper | 50 molten glass | 2 | 500 mB |
| Enderman, endermite, dragon | 25 ender | 2 | enderman 40 HP: 500 mB |
| Guardian | 50 seared stone | 4 | slimesteel input |
| Silverfish | 50 seared stone | 2 | 8 HP: 200 mB |
| Spider family | 25 venom | 2 | venom bone |
| Slime / sky slime / ender slime | 25 slime / sky / ender slime | 2 | slime fluids |
| Magma cube | 25 magma | 2 | queen's slime input |
| Terracube | 25 molten clay | 2 | seared stone via clay |
| Skeletons | 100 milk | 2 | |
| Cow, pig, sheep, chicken, rabbit, goat, hoglin, fish | 50 meat soup | 2 | pig iron input |
| Bees | 25 honey | 2 | pig iron input |
| Wither | 50 liquid soul | 2 | |
| Various | potion fluids (frog leaping, bat night vision, strider fire resistance, ghast regeneration, ravager strength, shulker levitation) | 2-4 | potion fluid for upgrades |

Heads melt too [measured, `heads/*.json`]: zombie/husk head 90 iron, piglin heads 90 gold, blaze head 100 blazing blood, enderman head 500 ender, dragon head 1000 ender; heads come from charged creepers (config `heads`).

Other mechanics usable as sources [measured unless tagged]:
- **Obsidian from nothing**: 250 water (catalyst) + 100 lava gives 100 mB molten obsidian; 1000 mB casts a block. Portal frames and obsidian tool parts without mining.
- **Slime loop**: slimeball melts to 250 mB; casting basin turns 500 mB slime + dirt into slime dirt; blasting slime dirt grows a slime crystal; blasting a crystal gives a slimeball; **budding crystals are not needed, so geode-less worlds can make crystals** (`common/slime/*/crystal_growing.json`). No gain per loop; the gain comes from sky/ender slime mobs (they spawn only on slimy grass or slime crystal blocks, tag `slime_spawn/sky.json`) and slime trees.
- **Loot helpers**: `slimy_loot` puts slimy saplings and seeds into chests ("helps for worlds without slime islands"); `wanderer_ancient_tool_weight` adds an ancient-tool wandering trader trade; `witherBoneDrop` makes wither skeletons drop necrotic bones; the book is given on spawn (`shouldSpawnWithTinkersBook`) [measured, Config.java].
- **Ore rates**: melting ores in the smeltery uses configurable `OreRate` (default 12:8 melter/smeltery, 9:4 foundry, with foundry byproducts 3:4) [measured, Config.java; the reading "1.5x" is inferred].
- **Alloy volume**: manyullyn is 3 cobalt + 1 debris for 4 ingots; queen's slime and rose gold are 1+1 to 2 [inferred from the tables].
- **Smeltery needs grout**: seared bricks come from grout = clay + sand + gravel (2 grout), nether grout = magma cream + soul sand/soil + gravel [measured]. **Clay and gravel are not trivially available in a void world** (see open question 1).
- **No cobblestone melting** exists in TC (searched `melting/` folders: clay, glass, obsidian, slime, quartz, metal, etc.) so lava has to come from the island or a Create/other recipe [measured].

### 1.6 Tinkers worldgen in a void world, and fixes [measured]

Skyblock Builder voids `isCustom: true` dimensions and ignores vanilla and mod structures and features there; dimensions from mods are untouched, and the End is shared ([dimensions page, 1.21.x wiki](https://wiki.chaotictrials.de/docs/1.21.x/wiki/skyblock-builder/packdev/configs/dimensions); the 1.20.x wiki URL returned 404, so behaviour on 1.20.1-5.1.34 is [unverified]). TC's sources:

| TC content | How it generates | Effect in a voided dimension |
|---|---|---|
| Sky slime islands, clay islands (`overworld_sky_island`, spacing 35, weights 4:1), earth slime ocean islands (`overworld_ocean_island`), end ender slime islands, nether blood islands (`nether_ocean_island`) | structures (`tconstruct:island`) with NBT in `data/tconstruct/structures/islands/{sky,earth,ender,blood}/*.nbt` | absent in void overworld and void Nether; present in a vanilla Nether and a vanilla End |
| Cobalt ore (small + large) | `forge:add_features` biome modifier on `#minecraft:is_nether` | absent in a void Nether, normal in a vanilla Nether |
| Slime geodes (sky, earth, ender, ichor) | biome modifiers (overworld non-ocean, ender, etc.) | absent |
| Sky slime natural spawn (weight 100, 2-4) | biome modifier on overworld biomes, but placement needs slimy grass/crystal | effectively none |
| Slime trees / grass | grown from saplings and seeds; island templates reuse the same NBT | needs saplings from loot |

Fixes, ordered by cost [inferred, mixing measured pieces]:
1. **Keep the Nether vanilla** (`isCustom: false` for the nether in `dimensions.json5`): gives cobalt, ancient debris, quartz, blazes, wither skeletons, piglin bastions, blood islands and nether fungus for free, shared by all players. It also removes the need for a nether template. This is the single biggest simplification and it makes the Nether a real second chapter.
2. **Keep the End vanilla** (`isCustom: false`): ender slime islands, shulkers, elytra, dragon scales, End cities.
3. **Slime islands**: copy the island NBT from `tconstruct:structures/islands/sky/*.nbt` (and `earth`) into Skyblock Builder spread templates (`config/skyblockbuilder/templates/spreads/`, per-team, circle/square/hexagon, weighted) [spread mechanics measured on the [wiki page](https://wiki.chaotictrials.de/docs/1.21.x/wiki/skyblock-builder/packdev/create-templates/spread-definitions); the copy step is a prototype task]. Or ship `slimy_loot` + a slime sapling in the starter chest and rely on the slime loop above.
4. **A tiny geode in the start template** for amethyst (budding amethyst farms shards). Budding blocks cannot be moved, so only a template or structure can carry it [inferred; GeOre states the same for its budding ores].
5. **Cobalt without the Nether** is possible but not recommended: Orechid Ignem datapack recipe `netherrack -> tconstruct:cobalt_ore` [inferred, Orechid output is any block], or a Create Ore Excavation vein, or Mystical Agriculture cobalt (tier 4, seed needs cobalt first).

### 1.7 Compat metals: which mods provide which tags [measured, tag files in each repo]

| Mod | Ingot tags it adds |
|---|---|
| Mekanism (jar 12.0 MB + Generators 1.0 MB) | bronze, lead, osmium, steel, tin, uranium (+ refined glowstone/obsidian) |
| Immersive Engineering 10.2.0 (11.6 MB) | aluminum, constantan, electrum, lead, nickel, silver, steel, uranium |
| Thermal Foundation 11.0.6 (4.3 MB) | bronze, constantan, electrum, invar, lead, nickel, silver, tin |
| Create 6.0.8 (18.3 MB) | zinc (raw ore + ingot), brass (mixing recipe copper + zinc) |
| Twilight Forest (not checked) | steeleaf, ironwood, knightmetal, fiery (the matching TC definitions exist) |

With no external metal mod the only compat extras are zinc/brass via Create. Because every T0-T4 vanilla material and the full alloy ladder already exists, **compat metals are optional flavour, not a requirement** [inferred]; adding IE or Mekanism only to unlock constantan or osmium pays a large weight cost for little.

### 1.8 Tinkers addons that matter for tier gating (Forge 1.20.1) [measured, Modrinth API]

| Addon | Build | Why |
|---|---|---|
| Tinkers' Integrations and Tweaks (`tcintegrations`) | 1.20.1-2.0.26.0, 2026-10-12, 2.0 MB | Botania (manasteel, livingwood, livingstone, Terra, Terrestrial and Great Fairy armor modifiers), Create (brass, goggles, mechanical arm), Ars Nouveau (source gem, Novice/Mage/Archmage armor), Ars Elemental sets, Malum (soul stained steel), Mekanism (osmium Kinetic), IE, Undergarden, Alex's Mobs, Aquaculture, Twilight Forest, Ice and Fire, Deeper and Darker [measured from its Modrinth description] |
| Construct's Casting | 2.2.5, 2026-06-13 | Tinkers x Iron's Spells: wand, battlestaff, travelers/plated spellbooks, spell power and cooldown stats from materials |
| Tinkers' Levelling Addon | 1.5.0, 2026-10-17 | tool levelling |
| Tinkers' Things | 1.3.4, 2026-09-22 | makeshift and laminar armor, more tools |
| TiCEX | 0.7.1 beta, 2026-11-02 | iconic gear as Tinkers items |
| Tinkers' Advanced | 3.0.0-beta.13, 2025-10-30 | Mekanism/AE parts |
| Tinkers' Delight | 2.0.3, 2025-12-20 | food-themed tools |
| Tinkers' Thinking | 0.2.4 beta, 2026-11-02 | extra items |
| Tinkers' Jewelry | 1.1.0, 2025-03-16 | rings via Curios |

Apotheosis (7.4.8, 2026-06-19) bridge details are in the Tinkers note.

## 2. Sieve-free resource generation mods (Forge 1.20.1)

Jar size is the only weight measure I have (no profiler or TPS data was found for any of these; treat "performance" as [unverified] and measure in phase 1 with spark).

| Mod | Build (date) | Size | How it makes resources | Fit (non-grindy, sieve-free) | Tinkers tie |
|---|---|---|---|---|---|
| **Mystical Agriculture** | 7.0.24 (2026-05-03), 1.38M dl | 2.3 MB (+ Cucumber) | essence crops, tiers 1-6; Tinkers crops in the 1.20 branch: **amethyst bronze, slimesteel, pig iron (T3), cobalt, rose gold (T4), manyullyn, queen's slime, hepatizon (T5)**, plus iron, copper, gold, tin, lead, silver, zinc, nickel, aluminum, osmium, diamond, emerald, netherite etc. [measured, `ModCrops.java`] | **A multiplier, not a first source**: the cobalt seed recipe requires cobalt ingots as ingredients, and the crop is skipped when `forge:ingots/cobalt` is empty [measured, recipe JSON]. Good for the "second ingot", bad as the only source. Mob crops need soul jars. Resource-tree risk: cap with config (disable crops you do not want) | seeds exist for TC alloys when TC is installed |
| Mystical Agradditions | 7.0.12 (2025-11-03) | n/a | adds higher tiers and vanilla-boss crops | skip: pushes toward a resource tree | |
| **Hostile Neural Networks** | 5.3.3 (2026-06-19) | 0.3 MB | data models trained by kills, Simulation Chamber (FE + catalyst), Loot Fabricator makes drops; custom models via datapack [measured, Modrinth description] | Fits "mobs are the resource" (iron/gold/ender drops from simulated mobs). **Needs FE**, so tied to a power source (Create Crafts and Additions 1.3.3, or a tech mod) | no direct tie; drops can be gold/iron nuggets that go to the smeltery |
| Productive Bees | 12.6.0 (**2024-08-14**, stale), 4.7 MB | bees produce combs/ores | flagged stale on 1.20.1 (1.21 line is current); many bee entities cost ticks [inferred] | skip or low priority | has TC bees [measured, page] |
| GeOre | 2.5.0 (2026-02-03) | 0.8 MB | budding ore geodes that grow ore crystals; budding blocks never drop and cannot be moved | only works where the geode generates: not in a void world, so a template or a separate dimension [inferred] | none |
| **Create** (6) | 6.0.8 (2025-11-02) | 18.3 MB | crushing wheels: ore to crushed raw (+0.75 chance bonus, e.g. raw iron block gives 9 crushed raw + chance of 9 experience nuggets); splashing: **gravel 25% flint + 12.5% iron nugget, red sand gold nuggets, soul sand quartz (12.5% x4) + gold, sand 25% clay** [measured, `recipes/{crushing,splashing}`]; haunting; milling gravel from cobble | the splashing recipes are sieve-like: **remove or nerf them with KubeJS** if the pillar is strict (but they are also the cheapest clay and quartz source) | mixing brass; Create fluids feed TC basins/tables [inferred] |
| **Create Ore Excavation** | 1.20.1-1.6.6 (2026-09-27), 3.76M dl | 0.4 MB | hidden infinite ore veins per chunk found with an Ore Vein Finder, drilled by rotational force, vein types by datapack/KubeJS [measured, page] | veins are virtual (no blocks needed), so they likely work in void chunks [inferred]; the best "factory" source, can output raw cobalt/zinc once defined | raw ores melt in the smeltery |
| Create Crafts and Additions | 1.3.3 (2025-11-10), 1.5 MB | | FE generators/consumers for Create | gives FE for HNN | |
| Create Cobblestone | 1.5.1 (2026-10-25) | | SU cobble/stone/basalt/limestone/scoria generators | TPS-friendly cobblegen | |
| **CobbleGen** | 5.4.12 beta (2026-11-26) | | configurable cobble/stone/basalt generator outputs with weights, tags, dimension whitelist/blacklist and Y limiter, REI/EMI/JEI [measured, page] | a cobblegen with ore outputs is a resource tree by another name; use for stone variants and at most a rare tier-gated gem/ore line | none |
| **Gateways to Eternity** | 4.2.6 (2026-06-19) | 0.6 MB | gate pearls summon wave fights; each wave and the completion bonus give rewards [measured, page] | **Strong fit**: fights are the loop, rewards can be raw cobalt/zinc/amethyst or loot tables | rewards go to the smeltery |
| **Apotheosis** (spawner module) | 7.4.8 (2026-06-19) | 2.7 MB | spawners modifiable by recipe (`recipes/spawner/*`: delay, count, ignore players/light, baby) [measured, repo tree]; "change to any type with spawn eggs" per the wiki README | Spawner + a smeltery cage = mob melting farm (iron, copper, gold, emerald); how a spawner is obtained is [unverified] | direct synergy with 1.5 |
| Lootr | 0.7.35.94 (2025-11-26) | | per-player loot in dungeon chests | needed for fair co-op loot | |
| Dimensional Dungeons | 207 (2026-01-13) | 2.7 MB | procedural renewable dungeon dimension | best home for loot tiers | |
| **Botania** (Orechid) | 456 (2026-09-17), 11.7 MB | | Orechid turns stone into ores for mana, weights as datapack recipes: coal 67415, iron 29371, copper 7000, redstone 7654, gold 2647, emerald 1239, lapis 1079, diamond 883; **Orechid Ignem on netherrack: quartz 19600, nether gold 3635, ancient debris 148** [measured, repo recipes] | thematic classic; any output block can be added by datapack (cobalt, zinc), so weights are the balance knob | strong (see 1.8) |
| Occultism | 1.158.0 (2026-06-04) | 3.8 MB | Djinni/Marid miners in a Dimensional Mineshaft return ores and rare gems, consuming mining picks [9Minecraft guide, unverified]; ore table not found | possible resource, ritual-gated | no known tie |
| Ars Nouveau | 4.12.7 (2025-06-23), 11.9 MB | | magic, source gems | not a metal source | via TCIntegrations |
| Mekanism | 10.4.16.80 (2025-05-21), 12.0 MB | | 5x ore processing chain | **too heavy for a light pack** [jar size measured; load/tick cost unverified]; the 5x chain also breaks the smeltery's role | osmium Kinetic only |
| Industrial Foregoing | 1.20.1-3.5.28 beta (2026-11-17), 4.4 MB | | many machines incl. mob crushers | optional | none |
| Every Mining Dimension | 2.0.0 (2026-09-23) | | overworld/nether/end mining worlds | an option B if a mining world is wanted; undermines "skyblock" | |
| Ore-crop dead ends | AA's Crops Ore (2.2k dl, 2025-03) | | | not evaluated, too small | |

Rejected for pillar reasons: Create Sifting 1.8.6 (it is a sieve), Create: Metallurgy 1.0.1 (adds its own foundry/ladle, competes with the Tinkers smeltery), Neoblock (OneBlock replaces the island idea), Ex Deorum (sieves).

## 3. Magic and tech mods as tier gates (Forge 1.20.1)

| Mod | Build (date) | Size | Role as gate | Tinkers tie | Weight/notes |
|---|---|---|---|---|---|
| **Create** | 6.0.8 (2025-11-02) | 18.3 MB | tech spine: andesite -> brass -> precision, kinetic crushing, casting automation | Brass material, goggles, mechanical arm via TCIntegrations | heavy contraptions are the tick risk [inferred] |
| Create addons worth considering | Crafts and Additions 1.3.3, New Age 1.2.0 (2026-06-08), Steam 'n' Rails 1.7.4 beta (2026-12-06), Ore Excavation 1.6.6 | | FE, trains, veins | | pick by need; Dreams and Desires is early-dev (2024) |
| **Botania** | 456 (2026-09-17) | 11.7 MB | magic spine: mana, runic altar, Orechid | **best**: manasteel parts, livingwood (-75% repair cost), livingstone, Terra, Terrestrial and Great Fairy armor sets, MythicBotany Alf/Alfheim | no mining, flower-based; works in void worlds [inferred] |
| **Iron's Spells 'n Spellbooks** | 3.16.4 (2026-11-19) | 14.8 MB | combat magic, loot-driven | **Construct's Casting 2.2.5** | cheap per tick [inferred] |
| Ars Nouveau | 4.12.7 (2025-06-23) | 11.9 MB | spell crafting | Novice/Mage/Archmage armor modifiers, source gem melting | alternative to Botania |
| Occultism | 1.158.0 | 3.8 MB | ritual magic, spirits | none known | light |
| Blood Magic | 3.3.8-50 (2026-07-26) | 14.4 MB | altar and blood | none known | |
| Malum | 1.6.7 (2025-06-13) | 25.1 MB | spirit magic | soul stained steel | heaviest of the set |
| Forbidden and Arcanus | 2.2.6 (2024-03-28) | 2.7 MB | Hephaestus forge, Stella Arcana dimension | none known | stale |
| Eidolon: Repraised | 0.3.13 beta (2026-08-24) | | witchcraft, souls | none known | |
| AE2 | 15.4.12 (2026-10-28) | 8.1 MB | late storage/autocrafting | Tinkers' Advanced parts | one huge network can lag [inferred] |
| Refined Storage | 1.12.4 (**2023-11-06**), 3.1 MB | | | | stale on 1.20.1 (RS2 is 1.21 only) |
| Mekanism / Thermal / IE | 10.4.16.80 (2025-05) / 11.0.6 (2024-06) / 10.2.0-183 (2025-02) | 12 / 4.3 / 11.6 MB | classic tech tiers | osmium Kinetic / none / MultiVision | all frozen or heavy; only as metal providers |

Recommended gate set [inferred]: **Create + Botania + Iron's Spells (with Construct's Casting) + AE2 late**, with Occultism or Ars Nouveau as an alternative magic line only if Botania does not fit.

## 4. Suggested tier map

Seasonal and dungeon content (Serene Seasons, Dimensional Dungeons, Gateways, Lootr) are layers on top; names of stages are working labels. All sources are sieve-free; "[T]" = TC mechanic already in 1.5.

| Tier | Needs | Sources without sieves | Unlocks in Tinkers | Mod gate |
|---|---|---|---|---|
| **T0 Island** | wood, stone, a few clay/sand/gravel, one lava source, seeds | starter chest from the island template (book via `shouldSpawnWithTinkersBook`, slimy saplings via `slimy_loot`, clay, lava bucket, small amethyst geode); cobblegen (Create Cobblestone or CobbleGen) | T0-T1 tools: wood, flint, bone, rock; bone from skeletons | Serene Seasons farming; none |
| **T1 Smeltery** | seared bricks (grout), fuel | grout from clay + sand + gravel; iron, copper, gold from zombies/drowned/piglins in a melting cage [T]; obsidian from water + lava [T] | copper, iron, seared stone tools; plate armor T1-2 | **Create**: andesite alloy, crushing wheels, fans; first Create farm |
| **T2 Slime and brass** | slime fluid, zinc, honey, leather | slime mobs and trees, loot saplings, slime loop [T]; zinc from Gateways reward or Ore Excavation vein; cows/bees for meat soup and honey | slimewood, sky/earth slime, slimesteel (T3), pig iron (T3), rose gold (T3); **Travelers' gear, Slimesuit** | Create brass; **Botania** basics (petal apothecary, mana pool, manasteel) |
| **T3 Nether** | cobalt, quartz, amethyst, blazing blood | vanilla Nether (cobalt, quartz, blazes, wither skeletons, bastions, fortress) + first trip via obsidian [T]; Orechid for copper/iron/gold | **cobalt, amethyst bronze, steel(if added)**, plate armor in cobalt/slimesteel, Expanded, Luck 3 | Botania runic altar, Iron's Spells scrolls, **Construct's Casting wand/spellbook**, Apotheosis gems from first dungeons |
| **T4 Blaze** | blazing blood fuel, debris, magma, ender slime | blaze melting [T], debris via Nether mining or Orechid Ignem (0.63%), magma cube melting [T], End slime or planted trees | **manyullyn, hepatizon, queen's slime, knightslime**, hepatizon/manyullyn plate, netherite upgrade | Create precision mechanisms, Botania Terra/Terrestrial armor modifier, Gateways high-tier gates |
| **T5 End** | dragon scale, shulker shells, elytra, ichor | the End (vanilla), End cities, dragon fight, ichor from Nether slime fungus | dragonborn, wings, shulking, draconic, unbreakable; ancient tier materials | AE2 storage, Apotheosis max-tier affixes and gems |

Where Mystical Agriculture fits [inferred]: enable only a short crop list (iron, copper, gold, amethyst, zinc, plus the Tinkers T3/T4 crops) and unlock it at T3 Nether, so it multiplies rather than replaces the smeltery; keep it off before the first real cobalt exists. Where Hostile Neural Networks fits: a late T4 luxury for blaze, ender, wither skeleton drops once FE exists.

## Open questions and risks

1. **Clay and gravel in the void**: grout needs clay + sand + gravel and the cheapest clay source is Create's sand splashing (25%), which the no-sieve pillar might remove. Candidates: a KubeJS recipe (mud or dirt to clay), terracube melting, starter chest, keep splashing for clay only.
2. **Skyblock Builder 1.20.1 build**: the spread and `isCustom` behaviour above is read from the 1.21.x wiki; the 1.20.x wiki returned 404 [unverified for 1.20.1-5.1.34]. Prototype both: Nether vanilla and slime-island spreads.
3. **Smeltery fuel**: the T1 smeltery needs lava or solid fuel; TC does not melt cobble to lava. Decide the lava source (starter pocket, Create superheated mixing [unverified], blazing blood later).
4. **Temperature gate rule** (fuel temperature caps alloy temperature) is inferred from data, not tested in game.
5. **Amethyst for amethyst bronze**: not yet decided between a template geode, Mystical Agriculture amethyst (tier 2), or loot.
6. **Apotheosis spawner acquisition** [unverified]; confirm in game before building the mob-melting loop around it.
7. **Performance**: no measurements; jar size is not tick cost. Profile with spark in phase 1 with four players on separate islands.
8. **Hostile Neural Networks needs FE**; decide whether Create Crafts and Additions (1.3.3) is the power source.

## Dead ends and failed checks

- Reddit and forum opinion on Create/Mekanism/MA weight and on sieve-free packs: not fetched (bot wall noted in earlier notes); no web search returned community threads, so no community evidence is cited.
- `wiki.chaotictrials.de/docs/1.20.x/...` returned 404; only 1.21.x pages were read.
- Occultism miner ore tables: search returned only a general guide; not verified.
- Apotheosis spawner wiki page returned only the README overview; spawner source-of-supply unknown.
- Mystical Agriculture crop tiers come from `ModCrops.java` in the 1.20 branch; I did not confirm that the 7.0.24 jar enables every crop by default, or the farmland tier names.
- TC data files were read from the `1.20.1` branch HEAD of 2026-12-12, not from the 3.12.1.231 jar; minor drift is possible.
- Productive Bees, Forbidden Arcanus, Refined Storage 1.12.4 and Create: Dreams and Desires are stale on 1.20.1 (dates above); not studied further.
- Twilight Forest 1.20.1 slug on Modrinth returned 404 (CurseForge only); its TC materials (steeleaf, ironwood, knightmetal, fiery) were not verified against a build.
- Python and `jq` are not installed on primarina; used PowerShell `Invoke-RestMethod` and `curl` instead.

## Sources

- TC 1.20.1 data (GitHub, branch `1.20.1`, 2026-12-12): [material definitions](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/tinkering/materials/definition), [stats](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/tinkering/materials/stats), [alloys](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/recipes/smeltery/alloys), [entity melting](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/recipes/smeltery/entity_melting), [modifier recipes](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/recipes/tools/modifiers), [tool definitions](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/tinkering/tool_definitions), [structures and biome modifiers](https://github.com/SlimeKnights/TinkersConstruct/tree/1.20.1/src/generated/resources/data/tconstruct/worldgen), [Config.java](https://github.com/SlimeKnights/TinkersConstruct/blob/1.20.1/src/main/java/slimeknights/tconstruct/common/config/Config.java)
- TC entity melting doc: https://slimeknights.github.io/docs/json/recipes/entity-melting
- Skyblock Builder wiki 1.21.x: [dimensions](https://wiki.chaotictrials.de/docs/1.21.x/wiki/skyblock-builder/packdev/configs/dimensions), [spread definitions](https://wiki.chaotictrials.de/docs/1.21.x/wiki/skyblock-builder/packdev/create-templates/spread-definitions)
- Mystical Agriculture 1.20 branch: [ModCrops.java](https://github.com/BlakeBr0/MysticalAgriculture/blob/1.20/src/main/java/com/blakebr0/mysticalagriculture/lib/ModCrops.java), seed infusion recipes under `src/generated/resources/data/mysticalagriculture/recipes/seed/infusion/`
- Create 6 recipes (branch `mc1.20.1/dev`): https://github.com/Creators-of-Create/Create/tree/mc1.20.1/dev/src/generated/resources/data/create/recipes
- Botania Orechid recipes (branch `1.20.x`): https://github.com/VazkiiMods/Botania/tree/1.20.x/Xplat/src/generated/resources/data/botania/recipes
- Apotheosis (branch `1.20`) spawner recipes and README: https://github.com/Shadows-of-Fire/Apotheosis
- Metal tags: [Mekanism](https://github.com/mekanism/Mekanism), [Immersive Engineering](https://github.com/BluSunrize/ImmersiveEngineering), [Thermal Foundation](https://github.com/CoFH/ThermalFoundation) (tag files `data/forge/tags/items/ingots/*`)
- Modrinth API versions and descriptions (2026-12-12): [tinkers-construct](https://modrinth.com/mod/tinkers-construct), [tcintegrations](https://modrinth.com/mod/tcintegrations), [constructs-casting](https://modrinth.com/mod/constructs-casting), [mystical-agriculture](https://modrinth.com/mod/mystical-agriculture), [hostile-neural-networks](https://modrinth.com/mod/hostile-neural-networks), [productivebees](https://modrinth.com/mod/productivebees), [geore](https://modrinth.com/mod/geore), [create](https://modrinth.com/mod/create), [create-ore-excavation](https://modrinth.com/mod/create-ore-excavation), [createaddition](https://modrinth.com/mod/createaddition), [create-cobblestone](https://modrinth.com/mod/create-cobblestone), [cobblegen](https://modrinth.com/mod/cobblegen), [gateways-to-eternity](https://modrinth.com/mod/gateways-to-eternity), [apotheosis](https://modrinth.com/mod/apotheosis), [lootr](https://modrinth.com/mod/lootr), [dimensional-dungeons](https://modrinth.com/mod/dimensional-dungeons), [botania](https://modrinth.com/mod/botania), [occultism](https://modrinth.com/mod/occultism), [ars-nouveau](https://modrinth.com/mod/ars-nouveau), [irons-spells-n-spellbooks](https://modrinth.com/mod/irons-spells-n-spellbooks), [mekanism](https://modrinth.com/mod/mekanism), [ae2](https://modrinth.com/mod/ae2), [create-metallurgy](https://modrinth.com/mod/create-metallurgy), [every-mining-dimension](https://modrinth.com/mod/every-mining-dimension)
- Occultism miners (secondary guide): https://www.9minecraft.net/occultism-mod/wiki/
- Earlier notes: [tinkers-apotheosis](2026-12-12-tinkers-apotheosis.md), [skyblock-exploration](2026-12-12-skyblock-exploration.md), [seasons-economy-progression](2026-12-12-seasons-economy-progression.md)
