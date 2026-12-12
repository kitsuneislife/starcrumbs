# Changelog

All notable changes to the pack. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow semver.

## [Unreleased]

### Added
- Pack base: Minecraft 1.20.1, Forge 47.4.29, managed with packwiz.
- Performance: Embeddium, Entity Culling (client), FerriteCore, ModernFix, ServerCore, spark.
- Core: Tinkers' Construct 3.12.1.231 (+ Mantle), Skyblock Builder (+ LibX), Serene Seasons (+ GlitchCore), JEI (+ MezzConfig), Jade.
- Dev tools: Prism instance setup script and headless server smoke test.
- QoL: Mouse Tweaks, AppleSkin, Controlling, Clumps, Polymorph, TrashSlot, Corpse, Crash Assistant, Default Options, Configured, Catalogue.
- Quests and scripting: FTB Quests (+ FTB Teams, FTB Library, FTB XMod Compat), KubeJS (+ Rhino, Architectury).
- Seasons HUD: Stardew HUD (time, day, weather, season).
- Island teams: islands are mirrored into FTB Teams parties, so island-mates share quest progress.
- Spawn hub and the "Spark" start island with a new starter kit, replacing the vanilla skyblock chest.
- Act 1 resource loop without sieves: flint stonecutter (cobblestone to gravel to sand), clay from mud, smooth stone cauldron.
- Quests: Welcome and Act I "Spark" chapters (29 quests, English and Portuguese), generated from `tools/quests` by `tools/build-quests.ps1`; FTB Filter System for tag tasks.
- Vanilla tutorial toasts and onboarding screens are skipped on first launch.
- Progression audit (`tools/audit`): checks every live recipe against the act map; Act 1 has no skips.
- Fixed: a smooth stone cauldron or a flint stonecutter could be melted into iron in Act 1.
- Every island and the spawn hub are in plains (no more mushroom-field or snowy islands).
