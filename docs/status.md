> **Summary.** Current state of the modpack project, the next step and open risks. Kept under 40 lines and updated after every meaningful step.

# Status (2026-12-12)

## State
- Phase 0 (foundation) done: research on loaders, tooling and customization written; workflow and baseline decided; repo started.
- No `pack.toml` yet: it needs the loader and version decision (D-001).
- primarina has Prism Launcher 12 and Temurin JRE 21 + 25.

## Next step
1. kitsuneislife describes the idea → fill [vision.md](vision.md).
2. Decide D-001 (version), D-002 (where development runs) and D-003 (distribution) in [knowledge/decisions.md](knowledge/decisions.md).
3. Phase 1 plan: `packwiz init`, baseline performance and experience mods, Prism test instance, first smoke test.

## Open risks
- 1.21.1 stops getting new mods during 2027; 26.x lacks Create and Mekanism today.
- packwiz has no binary releases (build or nixpkgs).
- CurseForge-only mods limit publishing on Modrinth.
