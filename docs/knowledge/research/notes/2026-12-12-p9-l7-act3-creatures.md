> **Summary.** Raw research for P9 lote L7 (2026-12-12): which creature mods to add to a Forge 1.20.1 void skyblock, how they spawn in a world of plains islands, what they melt into, and how Act 3 gets brass-era logistics. Picked Friends & Foes, Mowzie's Mobs and Mutant Monsters; Create 6's own packages cover the logistics. Every source, what was taken or left, the dead ends and the decisions are below.

# P9 L7: Act 3 creatures and brass logistics (research notes, 2026-12-12)

Tags: [measured] means I read the jar, the page, the issue or a server log on 2026-12-12. [search] means a search snippet I did not open. [inferred] is my own reasoning. [unverified] means nothing confirmed it.

## Constraints that shaped the search
- Forge 1.20.1 and Modrinth-first: kitsuneislife asked to avoid mods published only on CurseForge.
- The overworld is a void with plains islands: skyblockbuilder `centeredBiomes` plains, radius 128, islands at y 64. Structures and biome spawns outside plains never happen there. The Nether and the End are real, generated worlds.
- Animals come only from spawn-egg quest rewards. A spawn that fills an island with wildlife breaks that rule.
- Every new monster should melt into something useful (`tconstruct:entity_melting`), and every boss item must leave Tinkers as the best gear (D-027).

## Candidates

| Mod | Source | Verdict | Why |
|---|---|---|---|
| Friends & Foes 5.0.7 (Forge) | https://modrinth.com/mod/friends-and-foes-forge, wiki https://github.com/Faboslav/friends-and-foes/wiki | **Taken** | Mob-vote mobs in vanilla style: iceologer, wildfire with its Nether citadel, copper golem. Every spawn and structure has its own switch. License CC-BY-NC-ND-4.0, fine for a private pack (D-003 still open) [measured]. |
| Mowzie's Mobs 1.8.2 | https://modrinth.com/mod/mowzies-mobs | **Taken** | Hand-made bosses with telegraphed attacks (Ferrous Wroughtnaut, Frostmaw) and small mobs (lantern, grottol). Its config sets biome tags, dimensions and block tags per mob, so placement is precise [measured, `mowziesmobs-common.toml`]. 36 MB, uses GeckoLib (already in the pack). |
| Mutant Monsters 8.0.8 | https://modrinth.com/mod/mutant-monsters, guide https://minecraft-guides.com/mod/mutant-monsters/ | **Taken** | Mutated vanilla mobs. Chemical X, brewed from a thick potion and a mutant's drop, turns a vanilla mob into a mutant on demand [search, guide]. Needs Puzzles Lib 8.1.36. |
| Enderman Overhaul | Modrinth | Left | It removes vanilla endermen from the End and the Nether; ARR; needs Resourceful libraries. Act 6 relies on End endermen. |
| Born in Chaos | CurseForge and Modrinth | Left | Its mobs drop ores, which bypasses the smeltery economy; ARR. |
| Alex's Mobs | CurseForge only | Left | CurseForge only. |
| Creeper Overhaul | Modrinth | Left | It varies creepers by biome and has no plains variant, so a plains world sees nothing new. |
| Naturalist | Modrinth | Left | Wildlife, which is L5's scope (food and fishing) and breaks the egg-only animal rule. |
| Create: Factory Logistics 1.4.7 | https://www.curseforge.com/minecraft/mc-mods/create-factory-logistics | Left | Archived; last release Oct 2025, tested up to about Create 6.0.3, and the pack runs Create 6.0.8 [measured on the page]. |
| God Damn Repackager, Create Re-Packager Fix | https://modrinth.com/mod/god-damn-repackager | Left | Bug fixes for Create's repackager, not content; nothing in the pack needs them yet. |

## What the jars say [measured, read from the extracted jars]
- **Friends & Foes.** Iceologers come from a custom `IceologerSpawner` (spawn type PATROL, biome tag `friendsandfoes:has_iceologer`, near players, at night), and `PatrolSpawnerMixin` also swaps patrol members for iceologers in that tag. Loot: iceologer always drops a totem of freezing, plus emeralds; wildfire 3 to 5 crown fragments; copper golem 1 to 3 copper ingots. Advancement ids include `adventure/summon_copper_golem`, `adventure/kill_iceologer`, `nether/kill_wildfire`.
- **Mowzie's Mobs.** In the config, "no entries means no biomes": an empty `biome_tags` with an empty whitelist turns off both the spawn and the structure. Loot: Wroughtnaut helm and axe (both `killed_by_player`); Frostmaw ice crystal, or a music disc when it rains; grottol a diamond only on a pickaxe kill; lantern 0 to 2 glowing jelly. The wrought helm is unbreakable by default.
- **Mutant Monsters.** Natural spawns are a weight of 0.05 percent of the vanilla mob's weight. The mutant enderman and skeleton loot tables are empty because their drops (endersoul hand, skeleton parts) come from code; the mutant zombie drops the hulk hammer.
- **No melting conflicts.** The entity tag dump puts no new mob in any existing Tinkers melting tag.

## Bugs that changed the config [measured, GitHub]
- Friends & Foes issue #482 (https://github.com/Faboslav/friends-and-foes/issues/482, read 2026-12-12): the zombie horse trap crashes a server in `ZombieHorseMixin` on Forge 47.4.29 with 5.0.7. **Taken:** `enableZombieHorseTrap = false`.
- Mutant Monsters issue #125 (https://github.com/Fuzss/mutantmonsters/issues/125): the endersoul hand with Create super glue in the off hand duplicates blocks on Forge 1.20.1, 8.0.8, Create 6.0.8. **Taken:** a dropped endersoul hand becomes four ender pearls.
- Wroughtnaut fight: it takes damage only from behind, after its axe slam (https://minecraft-guides.com/mod/mowzies-mobs/wiki/ferrous-wroughtnaut/) [search]. Used in the quest text.

## How KubeJS can gate spawns [measured, KubeJS 2001.6.5 classes]
- `EntityEvents.checkSpawn` maps through Architectury `LIVING_CHECK_SPAWN` to Forge `MobSpawnEvent.FinalizeSpawn`, and the event exposes the `MobSpawnType`. NATURAL, CHUNK_GENERATION, PATROL, EVENT and REINFORCEMENT are world spawns; CONVERSION and SPAWN_EGG are not, so Chemical X still works.
- The iceologer's custom spawner may skip FinalizeSpawn [inferred], so `EntityEvents.spawned` (every entity join, including loads from disk) gates it. A persistent-data mark set at a winter birth lets it survive later loads.
- Serene Seasons: `sereneseasons.api.season.SeasonHelper.getSeasonState(level).getSeason()` returns the season enum.

## Brass logistics with Create 6 alone [measured, recipe dump]
Create 6.0.8 ships packages: packager (cardboard block, iron, redstone), frogport (slime ball, item vault, andesite alloy), chain conveyor, stock link (transmitter, which needs a lightning rod, plus an item vault), stock ticker and factory gauge (stock link plus precision mechanism). Each is reachable in Act 3, and the frogport already needs slime. **Taken:** quests only, no addon.

## Dead ends
- Frostmaw health: no source found by search [unverified].
- Spark or lag reports for Friends & Foes: searches found nothing conclusive.
- The MowziesMobs GitHub issues endpoint returns 404 under the name tried, so its tracker is not public there.
- Forge forum threads on custom spawners: old and off-topic.

## Decisions
D-065 to D-072 in [decisions.md](../../decisions.md). In short:
- Roster and placement (D-065): Friends & Foes, Mowzie's Mobs, Mutant Monsters. Spawns or structures that cannot happen in a plains void, or that would bring wildlife, are off.
- Melting (D-066): every new monster melts; gateway bosses pay through their gate instead.
- Mowzie's bosses (D-067): only through Act 3 gateways, with no axe or ice crystal, and a breakable helm.
- Mutants (D-068): wild only in the Nether, Chemical X for the rest, and no mutant skeleton armor.
- Iceologers (D-069): plains, winter only.
- Endersoul hand (D-070) and zombie horse trap (D-071): bug workarounds.
- Logistics (D-072): Create 6 built-ins.
