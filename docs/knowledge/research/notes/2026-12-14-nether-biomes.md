> **Summary.** Raw notes for lote Q2 (D-460): every Nether option looked at for Forge 1.20.1 after kitsuneislife called the Act 4 Nether ugly and its terrain poor, with versions, dates, sources, what was taken or left, and the dead ends. The study and the recommendation are in [nether-biomes.md](../../nether-biomes.md).

# Q2 Nether biomes: research notes (2026-12-14)

## How the pack's Nether is made [measured in the jar]
- Skyblock Builder 5.1.34 with `config/skyblockbuilder/dimensions.json5` `Nether.Default: true` builds the Nether in `WorldPresetUtil.defaultNetherGenerator`: a vanilla `NoiseBasedChunkGenerator` with `MultiNoiseBiomeSource.createFromPreset(MultiNoiseBiomeSourceParameterLists.NETHER)` and the `NoiseGeneratorSettings.NETHER` holder (read from the class constant pool; no JDK on primarina, so no `javap`).
- Consequences [inferred from the bytecode and `WorldDimensions.bake`, which takes the preset's level stem before a datapack's]: a datapack that overrides `worldgen/noise_settings/nether.json` or `dimension_type` applies, because the generator holds registry holders; a datapack that overrides `dimension/the_nether.json` (its own biome list) does not, because the preset defines the stem. TerraBlender regions do apply (they hook the vanilla parameter list), as the overworld already shows with Regions Unexplored.
- The `carvers` allow-list in `world.json5` (empty for the Nether) belongs to Skyblock Builder's own generator; the default Nether keeps vanilla carvers [inferred].
- Regions Unexplored 0.5.6 and TerraBlender 3.0.1.11 are already in the pack (D-247), with RU's five Nether biomes and its Nether region off (`nether_region_weight = 0`). `config/terrablender.toml` already sets `nether_region_size = 2` and `vanilla_nether_region_weight = 10`.

## Where the Act 4 Nether content attaches [measured in the jars]
| Content | Biome selector |
|---|---|
| Tinkers cobalt ore, ichor geode | biome modifier `#minecraft:is_nether` |
| Mystical Agriculture soulstone | biome modifier `#is_nether` |
| Nether quartz, gold, debris, magma, blackstone ores | each biome's own feature list (vanilla and RU Nether biomes list them) |
| YUNG's Better Nether Fortress | `#betterfortresses:has_structure/better_fortress` = `#minecraft:is_nether` |
| Bastion, Iron's Citadel and Ancient Battleground | `#minecraft:has_structure/bastion_remnant` (RU adds three of its biomes) |
| Cataclysm burning arena (Ignis) | `#cataclysm:has_structure/burning_arena_biomes` = nether wastes only |
| Cataclysm soul black smith | crimson forest, nether wastes, soul sand valley, warped forest |
| Quark foxhound and wraith (D-354) | named vanilla biomes |

## Regions Unexplored Nether biomes (in the jar) [measured]
- Five biomes: `blackstone_basin`, `glistering_meadow`, `infernal_holt`, `mycotoxic_undergrowth`, `redstone_abyss` (config key `toggle_redstone_hell`).
- Spawns: vanilla mobs only (strider, zombified piglin, wither skeleton, enderman, ghast, hoglin, piglin). No new mob, no structure.
- Features: the vanilla Nether ore set in every biome (quartz, gold, debris, magma, blackstone, gravel) plus RU decoration: obsidian spires, cobalt trees and earlights, glister spires and bulbs, brim willows, giant yellow bioshrooms, pointed redstone and redstone buds and bulbs.
- New free items: Nether woods (brimwood, "cobalt" wood: only a name clash with Tinkers cobalt), nylium, plants, raw redstone block and pointed redstone (redstone is an Act 1 source already).
- Issues on [UHQ-GAMES-MODS/REGIONS_UNEXPLORED_FORGE](https://github.com/UHQ-GAMES-MODS/REGIONS_UNEXPLORED_FORGE/issues): #208 (trees on the Nether roof above holt and undergrowth, 1.21.1 with Incendium), #220 (redstone bud and bulb on the bedrock layer, closed), #213 (plant class cast crash, NeoForge 1.21.1), #153 and #166 (surface rules and vanilla biomes broken with BetterNether/BCLib, 2024). Nothing open for Forge 1.20.1 alone.
- Taken: this is the spike.

## BetterNether
- Upstream [betternether](https://modrinth.com/mod/betternether) (MIT): Fabric and, since 26.3, NeoForge only; no Forge 1.20.1 build [measured, Modrinth API 2026-12-14].
- Unofficial port [BetterNether: Before Dawn](https://modrinth.com/mod/betternether-forge) by Reijin2312 (MIT, source [GitHub](https://github.com/Reijin2312/BetterNether_Forge)): 20.0.16 for Forge 1.20.1, 2026-12-12, 26 MB jar; needs [BCLib: Before Dawn](https://modrinth.com/mod/bclib-forge) 20.0.22 (2026-12-14, 2.2 MB) and [WunderLib: Before Dawn](https://modrinth.com/mod/wunderlib-forge) 20.0.2 (220 KB). First published 2026-01-19; 76 k downloads; one maintainer, a release every few days in December.
- Its config ([Configs.java](https://github.com/Reijin2312/BetterNether_Forge/blob/main/src/main/java/org/betterx/betternether/config/Configs.java)): `main`, `generator`, `biomes` (per biome and per spawn weight), `mobs` (one boolean per mob; a disabled wrapper never spawns), `structures` (one boolean per structure), `features` (one boolean per placed feature, so ores too), `client`. Blocks and items can be toggled but BCLib warns that disabling them is unsupported (`IgnoredConfigEntries.warnIfDisabled`), so items go by KubeJS recipe removal and JEI hiding.
- What it would bring we do not want: mobs (firefly, hydrogen jellyfish, naga, flying pig, jungle skeleton, skull), Nether cities and other structures, cincinnasite and Nether ruby ores, Nether lapis and redstone ores (lapis only comes from soul-stained amethyst, D-044), ruby and cincinnasite tools and armor (D-027), furniture and chest sets.
- Port issues read ([tracker](https://github.com/Reijin2312/BetterNether_Forge/issues)): #33 open (its mobs keep spawning in generated chunks until 1k+ entities), #34 (memory growth with TerraBlender mods, closed for lack of a profile), #25 (Cataclysm burning arena missing and `/locate` freezing, fixed), #27 (vanilla biomes vanish far from 0,0, fixed), #37 (vanilla biomes become small next to BetterNether's; RU biomes missing with a Connector mod), BCLib port #7 ("BCLib enforces/rebuilds the Nether chunk generator + biome source at world load"; Nether structures not found by `/locate`, fixed). Upstream RU issues #153 and #166 are about BetterNether/BCLib breaking RU surface rules and vanilla biomes.
- Left: about 28 MB and three jars for biomes, a strip of four rungs (config for mobs, structures and ore features; KubeJS for hundreds of items; JEI hiding; loot), a biome-source replacement that has to coexist with Skyblock Builder's preset and TerraBlender, and a young one-person port. Kept as the fallback if RU is not enough.

## Incendium
- [Incendium Legacy](https://modrinth.com/mod/incendium) 5.3.5 for Forge 1.20.1 (2024-05-17, 4.5 MB, Stardust Labs License: may be bundled in modpacks, not edited and redistributed [unverified, license page not read]). Eight biomes, nine structures (forbidden castle, piglin village, sanctum, nether reactor and others) with custom loot weapons, custom terrain at 192 blocks.
- Its jar overrides `data/minecraft/dimension/the_nether.json` and `worldgen/noise_settings/nether.json` [measured]. Under Skyblock Builder's preset the dimension file is not used, so its terrain would load with the vanilla biome layout and none of its biomes [inferred]. Not tried.
- Left: does not fit the preset; structures and loot to strip; incompatible with Amplified Nether.

## Amplified Nether
- [Amplified Nether](https://modrinth.com/mod/amplified-nether) 1.2.15 for Forge 1.20.1 (2026-07-08, 106 KB, Stardust Labs License). No biomes, items, mobs or structures; overrides only `noise_settings/nether.json` (`height` 256, `sea_level` 32), the Nether cave carver and vanilla Nether features [measured in the jar]. No `dimension` file, so it should work under the preset [inferred].
- Says it is incompatible with Incendium and often compatible with other Nether mods. No open performance issue on its [tracker](https://github.com/Stardust-Labs-MC/Amplified-Nether/issues) for 1.20.1; generic reports of taller-terrain datapacks costing chunk time (AmpXtreme comments, Planet Minecraft) [unverified].
- Costs for us: `tools/tests/act4.txt` counts ores by cloning into the empty space above the 128 roof, which no longer exists; structure heights (YUNG fortress, Cataclysm arena, Iron's Citadel) and portal placement at x/8 on 256-high terrain need a check; twice the noise column per chunk [inferred]. Left for a second spike if RU alone does not fix "bad terrain".

## Others
- [Biomes O' Plenty](https://modrinth.com/mod/biomes-o-plenty) 19.0.0.96 (2025-03-29, ARR): not in the pack; five Nether biomes behind `bop_nether_region_weight` ([GenerationConfig](https://github.com/Glitchfiend/BiomesOPlenty/blob/1.20.1/common/src/main/java/biomesoplenty/config/GenerationConfig.java)); would add some 70 overworld biomes and hundreds of items to hide. Left: a second biome mod against D-247.
- Cinderscapes: Fabric upstream; the Forge port [Cinderscapes: Forged Dawn](https://modrinth.com/mod/cinderscapes-forged-dawn) 4.0.13 (2026-12-12, 15 MB, 421 downloads, bundles Biolith). Left: too new.
- [Nether Depths Upgrade](https://modrinth.com/mod/nether-depths-upgrade) 3.1.5 (2024-05-13, MIT, GeckoLib): lava fish, an enchant and a potion; no biomes or terrain. Left: off-topic (could pair with Aquaculture later).
- [Gardens of the Dead](https://modrinth.com/mod/gardens-of-the-dead) 4.0.4 (MIT, 11.6 MB, Architectury): two spooky biomes. [Luminous: Nether](https://modrinth.com/mod/luminous-nether) 1.3.4 (ARR, 22 MB): two biomes and 16 mobs. [Hearths](https://modrinth.com/mod/hearths) 1.0.5 (ARR, datapack): spikes and lakes in three vanilla biomes plus two loot towers. Left: smaller than what RU already gives, or mobs and structures to strip.
- [Nether 3.0](https://modrinth.com/mod/nether-3.0) (ARR, 2023): taller terrain datapack, unmaintained since 2023. Left.
- Tectonic and Terralith are overworld only; Nullscape is the End. YUNG's Better Nether Fortresses is already in (D-076).
- Searches: "best nether biome mod forge 1.20.1 reddit betternether incendium regions unexplored" (CurseForge listings, no Reddit thread of substance), "Amplified Nether datapack performance lag 1.20.1" (indirect reports only). Modrinth API search `nether biomes`, Forge, 1.20.1, by downloads (2026-12-14).
