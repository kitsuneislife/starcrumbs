# Agent rules for this repo

- Read `docs/status.md` first, then only what the task needs via `docs/index.md`.
- Every mod or feature must serve `docs/vision.md`; record choices in `docs/knowledge/decisions.md`.
- Mods enter only through packwiz (`packwiz modrinth add`, then `packwiz refresh`). Prefer Modrinth; never commit jars; never hand-edit `index.toml`.
- Check each mod's `side` and its availability for the pinned version before adding it.
- Customize with the lowest rung that works (config → datapack → KubeJS → own mod), see `docs/knowledge/customization.md`.
- After a change: run the server smoke test when possible, add a `CHANGELOG.md` entry, update `docs/status.md`.
