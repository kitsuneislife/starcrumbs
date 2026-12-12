> **Summary.** Current state of the modpack project, the next step and open risks. Kept under 40 lines and updated after every meaningful step.

# Status (2026-12-12)

## State
- Phases 0 and 1 done: Forge 1.20.1 (D-001), packwiz pack, playable core tested by kitsuneislife (island, Tinkers, seasons with snow).
- Progression approved by kitsuneislife: six acts following Tinkers tiers ([knowledge/progression.md](knowledge/progression.md)); build plan in [roadmap.md](roadmap.md).
- P2 (foundation + Act 1) in progress. Done and committed:
  - QoL baseline, KubeJS, FTB Quests stack, Stardew HUD (27 server jars) (P2-T1, T2, T4).
  - Island teams bridge: islands mirrored into FTB Teams parties (D-005, P2-T3).
  - Spawn hub, "Spark" start island and starter kit, built from text designs by `tools/build-island.ps1` (P2-T5).
  - Act 1 resource loop without sieves (D-006, P2-T6); vanilla tutorial toasts off.
  - Server smoke test after each batch: `Done`, 0 crashes, 0 ERROR lines, both templates loaded, KubeJS 0 errors [measured].
- Quest chapters written as bilingual source in `tools/quests` (welcome, Act I); generator not written yet.

## Next step
1. P2-T7: write `tools/build-quests.ps1` (FTB Quests SNBT + en/pt lang), generate the chapters, smoke test.
2. P2 gate: kitsuneislife plays a fresh world from the hub to a working smeltery, ideally with a friend, to check the team bridge, the islands and the quests.

## Open risks
- Team bridge and island visuals are untested with real players (no headless player on the server) [unverified].
- FTB mods are CurseForge-only, which shapes distribution (D-003).
- Stardew HUD config not tuned yet (needs a client launch).
- ImmediatelyFast left out (no real 1.20.1 Forge build); Temurin 25 JRE could not be uninstalled without elevation.
- Forge 1.20.1 is an older ecosystem; Apotheosis on Tinkers gear relies on community compat.
