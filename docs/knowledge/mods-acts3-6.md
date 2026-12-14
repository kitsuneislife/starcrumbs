> **Summary.** Contract for the agents who build Acts 3 to 6: which mods P4-T0 added, why, at which act each one enters, the gate that holds it there, the recipe types the audit maps, the item ids quests can use, the config choices and the known risks. Gates live in `kubejs/server_scripts/mod_entry_gates.js`, one block per mod. Decision: D-011 in [decisions.md](decisions.md).

# Mods for Acts 3-6 (P4-T0)

Acts, as in [progression.md](progression.md): 3 Slime & Brass, 4 Nether, 5 Blaze, 6 End. Every mod below is side `both`, from Modrinth unless marked CurseForge. All entry claims are [measured] with `tools/audit/audit.ps1` on 2026-12-12 unless tagged otherwise.

## How the gates work

- Each mod enters through one item its act unlocks: slime ball (act 3), Nether quartz, blaze powder or blaze rod (act 4), manyullyn ingot (act 5), end stone or shulker shell (act 6). Every gate recipe has the id `starcrumbs:gates/<mod>/<name>`.
- Edit only your own mod's block in `mod_entry_gates.js`. A recipe you add for act content belongs in your act's own script; move a gate there only if you also take over that mod.
- `tools/audit/progression.jsonc` has an `expect` entry for each mod's entry items. After a change, run `pwsh tools/smoke-server.ps1 -Dump`, then `pwsh tools/audit/audit.ps1`.
- Items marked "unreachable" below have no source in a void world yet (sugar cane, mushrooms, melons, coal, amethyst, deepslate, crying obsidian). Giving them a source is act content, not part of this task.

## Botania (act 3, Terra act 5)

- **Version:** 1.20.1-456-forge, with Curios 5.14.1 and Patchouli 1.20.1-85.
- **Why:** kitsuneislife picked Botania as the Act 3 magic: an in-world automation puzzle that suits an island.
- **Entry (act 3):** there are no mystical flowers in the void. Floral Fertilizer on grass grows them, and its gate recipe needs a slime ball: bone meal, a slime ball and two dyes (`starcrumbs:gates/botania/fertilizer`). The 4-dye recipe `botania:fertilizer_dye` is removed. The apothecary, pure daisy, livingrock, mana pool, mana pearl, manasteel and runic altar all reach act 3.
- **Terra (act 5):** the Terrestrial Agglomeration Plate takes 3 manyullyn ingots in place of the lapis blocks (`starcrumbs:gates/botania/terra_plate`). Terrasteel, the Alfheim portal, the elven trade and the Orechid (which needs pixie dust) follow it.
- **Recipe types:** `petal_apothecary` (apothecary), `pure_daisy` and `state_copying_pure_daisy` (pure daisy), `mana_infusion` (mana pool), `runic_altar` (runic altar + mana), `orechid`, `orechid_ignem`, `marimorphosis` (the flower + mana), `terra_plate` (terra plate + mana), `elven_trade` (Alfheim portal + natura pylon + mana), `brew` (brewery + mana). Mana is a synthetic audit node, `audit:mana`: a pool, a spreader and any generating flower.
- **Unreachable today:** the runes of water, earth, summer and those after them (they need sugar cane, mushrooms, coal, melon), so the terra plate cannot be built yet even in act 5. The Lexica Botania needs a book (paper needs sugar cane). **Resolved at the merge:** sugar cane comes from act 3 (L1), and the terra plate's lapis from soul-stained amethyst (D-044).
- **Quest ids:** `botania:lexicon`, `botania:fertilizer`, `botania:apothecary_default`, `botania:pure_daisy`, `botania:livingrock`, `botania:livingwood_log`, `botania:mana_spreader`, `botania:mana_pool`, `botania:endoflame`, `botania:hydroangeas`, `botania:manasteel_ingot`, `botania:mana_pearl`, `botania:mana_diamond`, `botania:runic_altar`, `botania:terra_plate`, `botania:terrasteel_ingot`, `botania:alfheim_portal`, `botania:elementium_ingot`, `botania:pixie_dust`, `botania:gaia_ingot`. Tag: `botania:mystical_flowers`.
- **Config:** defaults. Botania's flower worldgen does nothing in a void world.
- **Risks:** the act 3 source list says "mystical flowers in act 3"; it holds only while the fertilizer gate holds. Tinkers' Integrations adds molten manasteel (casting manasteel in the smeltery), which is fine for act 3.
- **P11 (2026-12-13):** Botania gear is out at every tier, so Tinkers stays the only gear line: manasteel tools and armor, the livingwood and crystal bows (D-225, act 3) and the terrasteel and elementium gear, the terra blade, pick and axe and the star and thunder swords (D-204, act 5). Their effects live on as Tinkers modifiers. Livingrock now gates the Mystical Agriculture infusion pedestal and the mana diamond the Iron's arcane anvil (D-196). The Gaia ritual's nether star comes from the Wither in act 4 (D-227). The Portuguese name of the mana pool is "poço de mana".

## Lootr (act 3)

- **Version:** 0.7.35.94.
- **Why:** per-player loot in shared chests, so co-op teams do not race each other for dungeon chests.
- **Entry:** no gate: it only changes structure chests. No recipe types.
- **Config:** defaults.

## Dimensional Dungeons (act 3)

- **Version:** 207 (the jar is named `neoforge`, but Modrinth lists it for Forge 1.20.1; it loads [measured]).
- **Why:** renewable dungeons in their own dimension, reached from a portal frame on the island, with block protection inside; the void world has no structures of its own.
- **Entry (act 3):** `dimdungeons:recipe_item_blank_key` is removed, so keys are quest rewards only. The keyhole takes a slime ball in place of the eye of ender (`starcrumbs:gates/dimdungeons/portal_keyhole`), because the eye needs blaze powder (act 4). The gilded portal block (gold ingots and chiseled stone bricks) is craftable from act 2; it does nothing without a keyhole and a key.
- **Giving a key:** a key needs NBT that the mod writes when it activates it, so give keys with the mod's command, not `/give`. FTB Quests command reward, with `elevate_perms: true` (the command needs permission level 2):
  - first key (basic): `/dimdungeons givekey basic {p}`
  - basic key with a theme (1 to 3 in this config): `/dimdungeons givekey basic {p} 2`
  - second tier (advanced): `/dimdungeons givekey advanced {p}`
  - The key item is always `dimdungeons:item_portal_key`. A blank key cannot be activated here: activation needs an End portal frame, and the key charger has no recipe.
- **Recipe types:** vanilla crafting only.
- **Quest ids:** `dimdungeons:block_gilded_portal`, `dimdungeons:block_portal_keyhole`, `dimdungeons:item_portal_key`, `dimdungeons:item_homeward_pearl`, `dimdungeons:item_blank_build_key`.
- **Risks for the act 3 agent:**
  - The basic enemy set 2 includes wither skeletons and pillagers, and themes 1 and 2 spawn blazes (`config/dimdungeons-common-r207.toml`, `[enemySets]` and `[dungeonThemeN]`). Wither skeletons drop skulls and blazes drop rods, both act 4 items, from an act 3 key.
  - Chest loot (`dimdungeons:basic_easy`, `basic_hard`, `advanced_*`) includes raw copper and gold blocks, quartz, glowstone, slime balls, echo shards and ender pearls; `chestloot_lucky` and `chestloot_crazy` roll vanilla structure tables (ancient city, end city treasure, bastion). The audit does not read loot tables: review them against your act.
  - The personal build dimension is on (blank build key: ender pearls, a homeward pearl and an echo shard).

## Gateways to Eternity (act 4, higher gates act 5)

- **Version:** 4.2.6, with Placebo 8.6.3.
- **Why:** controlled mob waves, a place to put the fights an island cannot host, and a way to hand out boss-like encounters as quest rewards.
- **Entry (act 4):** every default gate pearl needs an eye of ender or blaze rods, so the basic gates land in act 4 without a gate. The endless blaze gate and the hellish fortress gate take manyullyn (`starcrumbs:gates/gateways/endless_blaze`, `.../hellish_fortress`), so they land in act 5.
- **Recipe types:** `gateways:gate_recipe` (crafting table).
- **Quest ids:** the item is always `gateways:gate_pearl`; the gate is NBT: `/give {p} gateways:gate_pearl{gateway:"gateways:basic/blaze"}`. Default gates: `gateways:basic/blaze`, `basic/enderman`, `basic/slime`, `emerald_grove`, `overworldian_nights`, `endless/blaze`, `hellish_fortress`. New gates are datapack JSON in `data/<ns>/gateways/`.
- **Risks:** the audit sees one item, so its `expect` (act 4) cannot tell gates apart; check a new gate recipe by hand. The basic blaze gate spawns blazes in act 4, which matters for the blazing blood question below.

## Iron's Spells 'n Spellbooks and Construct's Casting (act 4)

- **Versions:** Iron's Spells 1.20.1-3.16.4, with Iron's Lib 1.20.1-2.4.0, GeckoLib 4.8.6 and playerAnimator 1.0.2-rc1. Construct's Casting 2.2.5.
- **Why:** Iron's Spells is the act 4 combat magic. Construct's Casting ties it to Tinkers (wands, staffs and spellbooks built in the tinker station, spell materials from the smeltery), which keeps Tinkers the star.
- **Entry (act 4):** arcane essence, the base of every spell item, has no source here: its ore and the necromancer's drop are gone (see Config). The gate recipe makes 2 arcane essence from blaze powder, Nether quartz and glowstone dust (`starcrumbs:gates/irons_spellbooks/arcane_essence`). Construct's Casting materials (arcanium, exilite, arcane cloth) follow it to act 4.
- **Reachable earlier but inert:** Construct's Casting tool parts and casts (wand rod, spellbook cover and plating) and Iron's decorative braziers and pedestals reach act 2. A wand or spellbook does nothing without a spell, and spells need scrolls (act 4 at the earliest) [inferred].
- **Recipe types:** `irons_spellbooks:alchemist_cauldron_brew`, `_empty`, `_fill` (alchemist cauldron). Construct's Casting uses Tinkers types.
- **Unreachable today:** the inscription table (book), the scroll forge (crying obsidian, polished deepslate) and the alchemist cauldron (cinder essence). Cinder essence drops from blazes through Iron's loot modifier [inferred], which the audit does not see; it then also casts from molten cinder essence. **Resolved in P5:** the blaze loot modifier gives a fire spell book, not cinder essence [measured in the jar]; blazes melt into molten cinder essence instead (D-025), and polished deepslate comes from heated compacting (D-024).
- **Quest ids:** `irons_spellbooks:arcane_essence`, `irons_spellbooks:cinder_essence`, `irons_spellbooks:inscription_table`, `irons_spellbooks:scroll_forge`, `irons_spellbooks:alchemist_cauldron`, `irons_spellbooks:arcane_anvil`, `irons_spellbooks:common_ink`, `irons_spellbooks:scroll` (spell in NBT) [unverified id], upgrade orbs such as `irons_spellbooks:cooldown_upgrade_orb`. Construct's Casting tools: `constructs_casting:wand`, `constructs_casting:battlestaff`, `constructs_casting:travellers_spellbook`, `constructs_casting:plated_spellbook`; materials `material:constructs_casting:arcanium`, `exilite`, `arcane_cloth`.
- **Config:**
  - `kubejs/data/starcrumbs/forge/biome_modifier/remove_irons_necromancer.json` removes the necromancer's overworld spawn: it spawned on every island at night and dropped arcane essence in act 1.
  - `defaultconfigs/irons_spellbooks-server.toml`: `additionalWanderingTraderTrades = false` (the trader sold ink and scrolls for emeralds, the act 2 currency). A server config applies to new worlds only.
- **Risks:** Iron's structures do not generate in the overworld void [measured: `locate structure irons_spellbooks:pyromancer_tower` finds none].
- **P11 (2026-12-13):** Netherite mage armor, Ignis wizard armor and the monstrous hat wait for act 5: Create: Wizardry's netherite deploying recipes are removed (D-195). The magehunter and keeper flamberge have no recipe. Spell writing and the arcane anvil have quests (D-194–200).

## Apotheosis (act 4)

- **Version:** 7.4.8, with Apothic Attributes 1.3.7 and Placebo.
- **Why:** affix gear, gems and the improved enchanting table make act 4 loot worth chasing. Tinkers bridges below.
- **Entry (act 4):** gem dust comes only from gems (crushed by a falling anvil or a salvaging table), and gems now come only from chests and bosses. The salvaging table takes a blaze rod in place of the lava bucket, and the gem cutting table takes nether bricks in place of smooth stone (`starcrumbs:gates/apotheosis/...`). The simple reforging table needs an enchanting table (diamond, act 4).
- **Recipe types:** `apotheosis:enchanting`, `keep_nbt_enchanting`, `potion_charm_enchanting` (enchanting table), `salvaging` (salvaging table), `socketing`, `add_sockets`, `unnaming`, `widthdrawal` (smithing table). `apotheosis:reforging` is skipped (it takes any gear).
- **Unreachable today:** the enchanting table and so the simple reforging table (book). The sigil of socketing needs dragon's breath (act 6) and the augmenting table a nether star; decide whether act 4 sockets need another recipe. **Resolved in P5:** the sigil is made with a ghast tear (D-027). The enchanting table is reachable since the merge (books from act 3 sugar cane, lapis from D-044).
- **Quest ids:** `apotheosis:gem` (gem and rarity in NBT), `apotheosis:gem_dust`, `apotheosis:salvaging_table`, `apotheosis:gem_cutting_table`, `apotheosis:simple_reforging_table`, `apotheosis:reforging_table`, `apotheosis:augmenting_table`, `apotheosis:sigil_of_socketing`, `apotheosis:hellshelf`, rarity materials `apotheosis:common_material` to `apotheosis:mythic_material`.
- **Config** (`config/apotheosis/`):
  - `adventure.cfg`: Random Affix Chance 0 and Gem Drop Chance 0 (any night mob gave affix gear or gems in act 1); no overworld boss spawns (bosses stay in the Nether and the End); affix items, affix conversion and gems only in `minecraft:chests.*` (in this world, Nether and End structures) and `cataclysm:.*` loot, never in dungeon or fishing loot.
  - Equipment Type Overrides map the Tinkers tools to Apotheosis types (sword, heavy weapon, pickaxe, shovel, bow, crossbow, shield), so Tinkers gear can roll affixes. Tinkers armor extends vanilla armor and needs no entry [inferred].
  - `apotheosis.cfg`: the Village module is off. Its wandering trader sold diamonds, a beacon, totems, wither skulls and affix gear for emeralds. The module's mining and explosive arrows go with it.
- **Risks:** whether affixes apply cleanly to Tinkers tools (which compute their own attributes) is [unverified] in game. The spawner module stays on: silk touch moves spawners from act 4 on.
- **P11 (2026-12-13):** the salvaging table takes a Tinkers pick head and small axe head instead of vanilla iron tools (D-226), and the simple reforging table takes a cobalt ingot (D-196).

## Tinkers' Integrations and Tweaks, Tinkers With Enchants (act 4 bridges)

- **Versions:** TCIntegrations 1.20.1-2.0.26.0 (Modrinth). Tinkers With Enchants 1.0.2 (CurseForge only, MIT).
- **Why:** TCIntegrations adds molten metals and materials for the mods we have (Botania manasteel, Create bronze and goggles) at no clutter cost. Tinkers With Enchants lets Apotheosis enchanting reach Tinkers tools, the bridge the [tinkers-apotheosis note](research/notes/2026-12-12-tinkers-apotheosis.md) asked for. The datapack that note named ("Deadly's" compatibility pack) is not on CurseForge or Modrinth for 1.20.1, so the affix side is done with Apotheosis config instead.
- **Entry:** follow their parents. No gate.
- **Fix:** TCIntegrations gives molten manasteel an Ars Nouveau potion effect, which logged an ERROR; `kubejs/data/tcintegrations/tinkering/fluid_effects/molten_manasteel.json` keeps only its damage.

## Mystical Agriculture (act 4)

- **Version:** 7.0.24, with Cucumber 7.0.16.
- **Why:** a crop-based resource tier for act 4, where an island has room to farm but no ores.
- **Entry (act 4):** prosperity shards come from an ore the void lacks. The gate recipe makes one from Nether quartz, glowstone dust and a gold nugget. The infusion altar and the watering can take a prosperity shard (in place of red wool and bone meal), and the first inferium seeds come from a prosperity seed base and 2 bone meal (`starcrumbs:gates/mysticalagriculture/...`). Inferium essence is then a crop harvest (an act 4 source in `progression.jsonc`).
- **Recipe types:** `infusion` (infusion altar + pedestals), `awakening` (awakening altar + pedestals + essence vessels), `reprocessor` (seed reprocessor), `soul_extraction` (soul extractor). `mysticalagriculture:crop_component` ingredients resolve to the tier essences, seed bases or the crop's material.
- **Every crop whose tier is reachable is in act 4 now** (iron, gold, amethyst and many more). Trimming the crop list is the act 4 agent's job.
- **Unreachable today:** soulstone (worldgen only), so the awakening altar, essence vessels and soulium items have no source. **Resolved in P5:** the real Nether (D-020) generates soulstone.
- **Quest ids:** `mysticalagriculture:prosperity_shard`, `mysticalagriculture:inferium_essence`, `prudentium_essence`, `tertium_essence`, `imperium_essence`, `supremium_essence`, `inferium_seeds`, `prosperity_seed_base`, `infusion_altar`, `infusion_pedestal`, `awakening_altar`, `soulstone`, `soul_jar`, `watering_can`.
- **Config** (`config/mysticalagriculture-common.toml`): `inferiumDropChance = 0` (every mob dropped inferium essence in act 1). Ore generation stays on: it costs nothing in a void world.
- **Cucumber race:** Cucumber rewrites `config/cucumber-tags.json` from every KubeJS recipe thread, which corrupted the file and logged ERRORs on a fresh server. `kubejs/config/common.properties` sets `allowAsyncStreams=false`, so KubeJS parses recipes on one thread [measured: 0 errors on fresh and warm runs]. Keep that setting.
- **P11 (2026-12-13):** the diamond sickle, diamond scythe and unattuned augment have no recipe; every seed past inferium needs the livingrock pedestal (D-196).

## L_Ender's Cataclysm (bosses, act 4 to 6)

- **Version:** 3.16 (pinned for Cataclysm: Spellbooks, see [pitfalls](pitfalls.md)), with Lionfish API 2.8 (pinned, D-450). It is the heaviest jar (70.5 MB) and the only boss mod.
- **Why:** big scripted bosses with their own arenas, one mob mod instead of three. Its Nether structures (Soul Black Smith, Burning Arena with Ignis) and End structure (Ruined Citadel with the Ender Guardian) are the ones a skyblock Nether and End can host [unverified in game: `locate structure cataclysm:soul_black_smith` from the overworld finds none, as expected; check from the Nether in act 4]. The overworld and ocean bosses (Leviathan, Harbinger, Remnant, Maledictus, Scylla) have no structure in the void.
- **Entry:** no recipe gate; its stations need boss loot. The structure-finding eyes reach act 4 (`cataclysm:flame_eye`, `mech_eye`, `monstrous_eye`) and act 6 (`cataclysm:void_eye`).
- **Recipe types:** `cataclysm:weapon_fusion` (mechanical fusion anvil), `cataclysm:amethyst_bless` (altar of amethyst).
- **Config** (`config/cataclysm-common.toml`): overworld natural spawns off (koboleton, deeplings, coral golem, amethyst crab). Islands outside the 128-block plains ring sit in other biomes, where koboletons and deeplings could spawn.
- **Quest ids:** `cataclysm:ignitium_ingot`, `cataclysm:witherite_ingot`, `cataclysm:mechanical_fusion_anvil`, the eyes above.
- **Risks:** boss weapons compete with Tinkers tools; consider gating their fusion recipes or keeping them as trophies. A KubeJS WARN on load, `Failed to parse recipe 'cataclysm:stonecutting/azure_seastone_brick_stair_from_stonecutting'`, is a Cataclysm data bug (empty result); it is harmless and not an ERROR.
- **P11 (2026-12-13):** Ignis, the Netherite Monstrosity, the Ender Guardian and the Chaos Guardian have bestiary pages (D-230, L22).

## Applied Energistics 2 (act 6)

- **Version:** 15.4.12, with GuideME 20.1.15.
- **Why:** the act 6 storage and autocrafting goal.
- **Entry (act 6):** no meteorites in the void. Certus quartz is made from Nether quartz and end stone, sky stone from obsidian and end stone, and each of the four presses from an iron block, a shulker shell and its marker item (silicon, certus quartz, diamond, gold ingot). The inscriber takes end stone in place of copper (`starcrumbs:gates/ae2/...`). Fluix, processors and the controller follow, all in act 6.
- **Reachable earlier but inert:** the charger (iron and copper, act 2) has nothing to charge before certus; ender dust, the crank and Nether quartz tools are harmless.
- **Recipe types:** `ae2:inscriber` (inscriber; named top, middle and bottom slots), `ae2:charger` (charger), `ae2:entropy` (entropy manipulator), `ae2:transform` (in-world, read as crafting).
- **Quest ids:** `ae2:inscriber`, `ae2:certus_quartz_crystal`, `ae2:charged_certus_quartz_crystal`, `ae2:fluix_crystal`, `ae2:silicon`, `ae2:silicon_press`, `ae2:logic_processor`, `ae2:calculation_processor`, `ae2:engineering_processor`, `ae2:controller`, `ae2:drive`, `ae2:terminal`, `ae2:cell_component_1k`, `ae2:item_storage_cell_1k`.
- **Config:** defaults. No meteorites generate [measured: `locate structure ae2:meteorite` finds none].
- **P11 (2026-12-13):** the ME controller takes a draconium core, the energy acceptor a Create Addition capacitor and the molecular assembler a precision mechanism (D-215, D-220); awakened draconium makes the MEGA 256M cell component. `ae2:matter_ball` is an act 6 source in the audit.

## Left out

- **Mowzie's Mobs:** 34 MB, and its mobs are bound to biomes and structures (jungle, savanna, snowy peaks) a plains void world does not have. Cataclysm covers the bosses.
- **Born in Chaos:** its plains spawns and drops (raw iron, copper, gold, diamonds, emeralds and slime from barrel zombies; iron ingots from three other mobs) would put act 2 to 4 items on act 1 islands, and its seasonal events and overworld structures add little in the void.

## Cross-act conventions

- **KubeJS stages**, granted by gate quests (`/kubejs stages add <player> <stage>` as a command reward):
  - `nether` (exists): granted by the Act 3 gate; `kubejs/startup_scripts/nether_seal.js` seals Nether portals without it.
  - `blaze` (built): granted by the Act 4 gate, the Wakening Ember (D-022); `kubejs/server_scripts/act4_nether.js`.
  - `end` (built): granted by the Act 5 gate; `kubejs/startup_scripts/act5_end_seal.js` seals End portals without it (D-028).
- **Act markers in recipes:** slime ball (3), Nether quartz, blaze powder or rod (4), manyullyn ingot (5), end stone or shulker shell (6). The act 5 gates use manyullyn, so they move with the blazing blood decision below.
- **Blazing blood (act 4/5 split, resolved in P5 by D-021 and D-022: the blazing heart and the `blaze` stage, [act4-nether.md](act4-nether.md)).** Facts found before the decision:
  - Tinkers melts blazes into blazing blood (`tconstruct:smeltery/entity_melting/blaze`). Blazes are an act 4 source, so blazing blood, manyullyn, hepatizon and queen's slime are reachable in act 4. These are the 5 known audit skips (expected act 5).
  - Because of that, the act 5 gates of this task (terra plate, endless and fortress gateways) are also reachable in act 4 in practice; the audit lists them as unreachable only because the runes have no source yet.
  - More blaze sources in act 4: the basic blaze gateway (blaze rods, Nether bricks, an ender pearl), blazes in the dimensional dungeon themes 1 and 2 and its advanced enemy set, and Nether fortresses.
  - Iron's Spells gives blazes extra loot (cinder essence) through a loot modifier, so act 4 needs blazes for spells whatever is decided.
  - Ignis (Cataclysm, Burning Arena in the Nether) is a blaze-themed boss that could carry blazing blood as a reward.
  - The two options in ideas.md: remove blaze melting and get blazing blood from a gateway wave or a boss; or grant `blaze` at the act 4 gate and have blazes melt into something weaker before it. Tinkers' entity melting does not check stages, so the second option needs a KubeJS hook on the smeltery or a different blaze melting recipe [inferred].
