> **Summary.** Decision log for the pack: one entry per decision with date, choice, reason and status. Open decisions are listed first; append, never rewrite past entries.

# Decisions

## Open
- **D-001 Loader and Minecraft version.** Recommendation changed on 2026-12-12 after the vision ([../vision.md](../vision.md)) made Tinkers' Construct the star: **Forge 1.20.1 (Java 17)**. Official Tinkers' Construct and almost all its addons exist only for 1.20.1; NeoForge 1.21.1 has only the unofficial Neo Tinkers' port (which SlimeKnights does not permit) and 26.1.2 lacks Create, official Tinkers and most mob mods. Cost: an older ecosystem and Apotheosis 7.x. Migration target: NeoForge 1.21.1 once official Tinkers ships there (official Mantle 1.21.1 alpha appeared 2026-11-05). Evidence: [tinkers-apotheosis](research/notes/2026-12-12-tinkers-apotheosis.md), [skyblock-exploration](research/notes/2026-12-12-skyblock-exploration.md), [seasons-economy-progression](research/notes/2026-12-12-seasons-economy-progression.md); the earlier general view is in [landscape.md](landscape.md).
- **D-003 Distribution.** Private (friends, git + packwiz URL) or public (Modrinth/CurseForge). Decides how strict we are about mod licenses.

## Decided
- **D-002 (2026-12-12) Development stays on primarina.** kitsuneislife chose to keep the repo in `~/Documents/modpack` on primarina, where the game is played, as an exception to the "develop on rotom" rule. Pack work (packwiz, configs, KubeJS) happens here; building our own Java mod may still use rotom if it gets heavy.
- **D-000 (2026-12-12) Tooling.** packwiz in git as the source of truth, Prism Launcher 12 as the test client, Temurin JRE 21 and 25 installed on primarina via winget. Reason: text files per mod suit git and an agent; research in [research/notes/2026-12-12-tooling-distribution.md](research/notes/2026-12-12-tooling-distribution.md).
