> **Summary.** Current state of the modpack project, the next step and open risks. Kept under 40 lines and updated after every meaningful step.

# Status (2026-12-12)

## State
- Phase 0 (foundation) done: research, workflow, decision log, repo.
- Vision drafted from kitsuneislife's brief: co-op skyblock, one island per player, no sieves, Tinkers as the star, seasons + HUD, dungeons and mobs, magic + tech, light ([vision.md](vision.md)).
- Three design studies written (Tinkers/Apotheosis, skyblock/exploration, seasons/economy/progression); all recommend Forge 1.20.1.
- Development stays on primarina (D-002). Prism Launcher 12 and Temurin JRE 21 + 25 installed; Forge 1.20.1 needs Java 17, which Prism can download per instance.
- No `pack.toml` yet: waits for D-001.

## Next step
1. kitsuneislife confirms D-001 (Forge 1.20.1) and reacts to the concept draft in [vision.md](vision.md).
2. Phase 1 plan: install packwiz, `packwiz init`, performance baseline, Tinkers + Skyblock Builder + Serene Seasons core, Prism test instance, first void-world test (island biome and seasons).

## Open risks
- Forge 1.20.1 is an older ecosystem; migration to 1.21.1 depends on official Tinkers.
- Seasons on void islands depend on the island biome [unverified].
- Apotheosis on Tinkers gear relies on community compat.
- packwiz has no binary releases.
