# Agent rules for this repo

- Starcrumbs is a personal project: in every file, doc and commit the author is `kitsuneislife`, never "kitsuneislife" or "Kit" (kitsuneislife, 2026-12-14; overrides the global work-name rule).
- Read `docs/status.md` first, then only what the task needs via `docs/index.md`.
- Every mod or feature must serve `docs/vision.md`; record choices in `docs/knowledge/decisions.md`.
- Mods enter only through packwiz (`packwiz modrinth add`, then `packwiz refresh`). Prefer Modrinth; never commit jars; never hand-edit `index.toml`.
- Depth before breadth (vision pillar 6): use the mods already in the pack before adding one; a new mod must be fully configured and tied to two existing systems.
- Check each mod's `side` and its availability for the pinned version before adding it.
- Customize with the lowest rung that works (config → datapack → KubeJS → own mod), see `docs/knowledge/customization.md`.
- A new original event, festival, secret or cozy deed also gets a Littlestar album sticker: one entry in `tools/album/album.jsonc`, then `pwsh tools/build-quests.ps1` (`docs/knowledge/little-star.md`).
- After a change: run the server smoke test when possible, add a `CHANGELOG.md` entry, update `docs/status.md`.
- After a recipe, loot, mod or world change: `pwsh tools/smoke-server.ps1 -Dump` then `pwsh tools/audit/audit.ps1`; an act is done only with 0 skips up to it. A real exception goes in `tools/audit/progression.jsonc` `ignore_recipes` with its reason (`docs/knowledge/progression-audit.md`).
