> **Summary.** Current state of the modpack project, the next step and open risks. Kept under 40 lines and updated after every meaningful step.

# Status (2026-12-12)

## State
- Phase 0 (foundation) done; vision drafted ([vision.md](vision.md)); base decided: Forge 1.20.1 (D-001).
- Phase 1 (playable core) built: packwiz pack on Forge 47.4.29 with 15 mod files (performance baseline, Tinkers' Construct, Skyblock Builder, Serene Seasons, JEI, Jade); see [../CHANGELOG.md](../CHANGELOG.md).
- Prism instance `modpack-dev` created; it syncs from the repo on every launch ([knowledge/workflow.md](knowledge/workflow.md)).
- Server smoke test passed on 2026-12-12 (kitsuneislife accepted the EULA): 13 server-side jars (client-only Embeddium and Entity Culling skipped), `Done` in 5 s after a 20 s load, Skyblock Builder "Successfully generated spawn", 0 crash reports, 0 ERROR lines; the 84 WARN lines are first-run config creation [measured].

## Next step
1. Gate of phase 1 (remaining half): kitsuneislife launches `modpack-dev`, creates a skyblock world and checks the island, Tinkers and the season.
2. Check the island biome and whether seasons and snow work on it (Serene Seasons in a void world) [unverified].
3. Phase 2 plan: sieve-free resource loop (smeltery-centered ore sources), seasons HUD, first dungeon/mob mods, quests.

## Open risks
- ImmediatelyFast left out: Modrinth has no build made for 1.20.1 Forge (only 1.20.2/1.20.4 builds that claim 1.20.1).
- Temurin 25 JRE could not be uninstalled without elevation (winget exit 1603); it is unused.
- Forge 1.20.1 is an older ecosystem; migration to 1.21.1 depends on official Tinkers.
- Apotheosis on Tinkers gear relies on community compat.
