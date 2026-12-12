> **Summary.** Current state of the modpack project, the next step and open risks. Kept under 40 lines and updated after every meaningful step.

# Status (2026-12-12)

## State
- Phase 0 (foundation) done; vision drafted ([vision.md](vision.md)); base decided: Forge 1.20.1 (D-001).
- Phase 1 (playable core) done: packwiz pack on Forge 47.4.29 with 15 mod files (performance baseline, Tinkers' Construct, Skyblock Builder, Serene Seasons, JEI, Jade); see [../CHANGELOG.md](../CHANGELOG.md).
  - Server smoke test passed: 13 server-side jars, `Done` in 5 s, Skyblock Builder spawn generated, 0 crashes, 0 ERROR lines [measured].
  - Client test by kitsuneislife passed: island, Tinkers and seasons work, including snow in winter on the island [measured by kitsuneislife].
- Prism instance `modpack-dev` syncs from the repo on every launch ([knowledge/workflow.md](knowledge/workflow.md)).
- Skyblock Builder still uses its default start (vanilla-skyblock chest: ice, lava, sand, melon, cactus, sugar cane, obsidian); kitsuneislife wants a different direction.

## Next step
1. Phase 2 (design): draft written in [knowledge/progression.md](knowledge/progression.md); waits for kitsuneislife's feedback and the open decisions (clay/gravel/lava, team sync, distribution).
2. Then implement it in phases (start island, resource loop, chapter by chapter).

## Open risks
- ImmediatelyFast left out: Modrinth has no build made for 1.20.1 Forge (only 1.20.2/1.20.4 builds that claim 1.20.1).
- Temurin 25 JRE could not be uninstalled without elevation (winget exit 1603); it is unused.
- Forge 1.20.1 is an older ecosystem; migration to 1.21.1 depends on official Tinkers.
- Apotheosis on Tinkers gear relies on community compat.
