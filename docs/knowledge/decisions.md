> **Summary.** Decision log for the pack: one entry per decision with date, choice, reason and status. Open decisions are listed first; append, never rewrite past entries.

# Decisions

## Open
- **D-001 Loader and Minecraft version.** Recommendation: NeoForge 1.21.1 (Java 21), see [landscape.md](landscape.md). Waits for the pack vision ([../vision.md](../vision.md)): if it needs Create, Mekanism or the big magic mods, 1.21.1 is the only option today.
- **D-002 Where development runs.** The repo was started on primarina (Windows). kitsuneislife's rules put development on rotom; Minecraft is played here. Proposal: repo and packwiz on rotom, Prism on primarina pulling the pack over the network (`packwiz serve` on rotom, Tailscale name `rotom`).
- **D-003 Distribution.** Private (friends, git + packwiz URL) or public (Modrinth/CurseForge). Decides how strict we are about mod licenses.

## Decided
- **D-000 (2026-12-12) Tooling.** packwiz in git as the source of truth, Prism Launcher 12 as the test client, Temurin JRE 21 and 25 installed on primarina via winget. Reason: text files per mod suit git and an agent; research in [research/notes/2026-12-12-tooling-distribution.md](research/notes/2026-12-12-tooling-distribution.md).
