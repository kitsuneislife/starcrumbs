> **Summary.** Raw research notes (2026-12-12) on tools to manage, test, publish and version a git-tracked modpack. [measured] = checked via GitHub API or fetched page. Synthesis lives in [../../workflow.md](../../workflow.md).

# Tooling and distribution (2026-12-12)

## Pack managers
| Tool | State | Fit |
|---|---|---|
| packwiz (Go) | Active, last push 2026-10-14; reads Modrinth environment metadata for sides (2026-09). **No GitHub releases**: build from source (Go 1.24+), CI artifact, or nixpkgs [measured] | Best: one TOML per mod, diff-friendly |
| packwiz-installer(-bootstrap) | v0.5.14 (2024-04), stable/quiet | Client and server updater |
| ferium | Last push 2026-05 | Profile updater, not a pack format |
| mrpack-install | v0.23.1 (2026-11-22) | Server install from .mrpack |
| Prism Launcher | 12.0.0 (2026-12-01) | Test client |
| Modrinth App / CurseForge app | GUI | Not agent-friendly |
| Pakku, Wizzler, Packer | Alternatives listed in awesome-packdev; activity not checked | None replaced packwiz |

## Formats and platform rules
- **.mrpack**: zip with `modrinth.index.json` (formatVersion 1; deps minecraft/neoforge/fabric-loader…; files with sha1+sha512, downloads, env client/server). Allowed download hosts: cdn.modrinth.com, github.com, raw.githubusercontent.com, gitlab.com. `overrides/`, `server-overrides/`, `client-overrides/`.
- **Modrinth content rules**: a mod must be on Modrinth, or openly licensed for redistribution, or allow it in its description, or you hold author permission (screenshot in the Moderation tab). No CurseForge CDN links since 2022-05-28; CF-only mods must be bundled with permission.
- **CurseForge zip**: CF mods via `manifest.json`; third-party jars in `overrides/mods` only if on the approved list (MIT/GPL-like). Distribution-disabled mod behavior not confirmed from a primary source [unverified].
- Own configs/scripts: no platform rule; choose a license. Never commit third-party jars; packwiz stores URL + hash only.

## Dev/test loop
- Client: `packwiz serve` in repo → Prism instance with `packwiz-installer-bootstrap.jar` in `minecraft/` and pre-launch command `"$INST_JAVA" -jar packwiz-installer-bootstrap.jar http://localhost:8080/pack.toml`. Loader + MC version are set in Prism manually.
- Server: `java -jar packwiz-installer-bootstrap.jar -g -s server <url>` installs only server-side mods; itzg/docker-minecraft-server supports `PACKWIZ_URL`; or mrpack-install.
- Sides (`side = client|server|both` in `.pw.toml`) decide what reaches the server; review before release.
- Headless smoke test: start dedicated server, wait for "Done", grep `logs/latest.log` and `crash-reports/`. Client rendering needs a manual launch [inferred].
- Agent edits `.pw.toml`/configs and runs `packwiz refresh`; never hand-edit `index.toml` hashes.

## CI and versioning
- Fabulously Optimized `auto-publish.yml`: on release → `packwiz modrinth export` → attest → `Kira-NT/mc-publish@v3.3.2` (moved from Kir-Antipov; v3.3.2 2026-10-22). Secrets MODRINTH_TOKEN, CURSEFORGE_TOKEN.
- Create-Astral: Keep a Changelog, semver-like tags, `pack.toml version = "DEV"` stamped by CI, server zip as release asset.

## Real repo layouts
- **Create-Astral** (active 2026-12): `pack.toml index.toml mods/ config/ defaultconfigs/ kubejs/ resourcepacks/ shaderpacks/ serverpack/ CHANGELOG.md .packwizignore server.packwizignore .github/workflows/`. `.packwizignore` excludes docs, .github, `kubejs/probe`.
- **Fabulously Optimized**: multi-version monorepo `Packwiz/<mc>/`; overkill for us.
- **lonevox/mc-modpack-template**: allowlist `.packwizignore` (`/*` then un-ignore `/mods`, `/defaultconfigs`, specific configs).
- **packwiz-example-pack**, **Groovypack**: minimal.

## Open gaps
packwiz reference docs were unreachable (404/429); `packwiz curseforge export` handling of non-CF mods untested; CF distribution-disabled rule unconfirmed.

## Sources
- https://github.com/packwiz/packwiz · https://packwiz.infra.link/tutorials/installing/packwiz-installer/
- https://support.modrinth.com/en/articles/8802351-modrinth-modpack-format-mrpack
- https://support.modrinth.com/en/articles/8797527-modpack-content-rules · https://modrinth.com/news/article/modpack-changes
- https://support.curseforge.com/support/solutions/articles/9000197908
- https://github.com/Kira-NT/mc-publish · https://github.com/nothub/mrpack-install
- https://github.com/Modern-Modpacks/awesome-packdev · https://codeberg.org/gegentan/wizzler
- https://devgru-docs.pages.dev/minecraft/setup-prism/
- https://github.com/Laskyyy/Create-Astral · https://github.com/Fabulously-Optimized/fabulously-optimized
- https://github.com/lonevox/mc-modpack-template · https://github.com/packwiz/packwiz-example-pack · https://github.com/ParadigmMC/mc-modpack-kit
