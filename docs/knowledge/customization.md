> **Summary.** How we change the pack, from cheapest to most powerful: configs, datapacks, resource packs, KubeJS, our own mod. Plus the baseline experience and performance mods to start from. Evidence and versions are in [research/notes/2026-12-12-customization-modding.md](research/notes/2026-12-12-customization-modding.md).

# Customization

## The ladder (use the lowest rung that works)
| Rung | Use for | Lives in |
|---|---|---|
| Mod configs | Tuning numbers, toggling features | `config/`, `defaultconfigs/` (per-world server defaults) |
| Datapacks | Recipes, loot, tags, worldgen as JSON | `kubejs/data/` or a datapack loader |
| Resource packs | Textures, models, names (lang), sounds | `resourcepacks/`, `kubejs/assets/` |
| KubeJS | Recipe rework, new simple items/blocks, events, tooltips, progression glue | `kubejs/startup_scripts`, `server_scripts`, `client_scripts` |
| Own mod (`core-mod/`) | New mechanics, GUIs, rendering, logic scripts can't do cleanly | NeoForge MDK via the Mod Generator, datagen, GameTest |

Rule: tweaks in KubeJS, systems in a mod.

## Baseline mods (written for NeoForge 1.21.1)
If D-001 lands on Forge 1.20.1, the performance set changes: no Lithium or official Sodium there, Embeddium instead, plus ServerCore; see [the performance section](research/notes/2026-12-12-seasons-economy-progression.md). Recheck every row against the pinned version.

- **Performance**: Sodium, Lithium, ModernFix, FerriteCore, ImmediatelyFast, Entity Culling; Iris if shaders; Spark for profiling. Never Embeddium with Sodium; avoid C2ME (alpha).
- **Experience**: EMI or JEI (recipes), Jade (block info), FTB Quests (quests), Patchouli/Modonomicon (guidebook), Default Options (keybinds and settings), FancyMenu + Drippy (menu and loading branding), Crash Assistant (readable crashes).
- **Pack tooling**: KubeJS + ProbeJS (typed scripts), AlmostUnified (one item per ore/material).

## Own mod
- 1.21.1: JDK 21, ModDevGradle, Mojang names + Parchment. 26.x: JDK 25, Gradle ≥ 9.1, no Parchment needed.
- Built and tested on rotom (development machine), not on primarina.
- Keep it NeoForge-only and pack-specific; generate recipes/tags/loot with datagen; one GameTest smoke test in CI.

## Pitfalls to check after every mod added
- Duplicate recipes and outputs (check in EMI/JEI); unification config.
- Tags with `"replace": true` silently dropping other mods' entries.
- More than one big terrain/worldgen mod.
- Client-only mods marked `both` (crash the server) and the reverse.
- RAM: 6–8 GB for a medium pack; benchmark before recommending more.
