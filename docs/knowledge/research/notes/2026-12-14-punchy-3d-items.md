> **Summary.** Raw research map (2026-12-14) behind [punchy-3d-items.md](../../punchy-3d-items.md): every project checked for Punchy!, Punchy! Moves, 3D items and enchantment outlines on Forge 1.20.1, with the searches, the sources, the registry counts and the dead ends.

# Punchy!, 3D items, outlines: research notes (2026-12-14)

Tags: [measured] = read from the Modrinth API (`api.modrinth.com/v2`), a project page, wiki or changelog on 2026-12-14, or counted in `run/server/kubejs/probe/items.json`. [inferred] = my reasoning. [unverified] = needs a client.

## Pack state read first

- `resourcepacks/fa-player-extension.pw.toml`: "Fresh Animations: Player Extension", `FA+Player-v1.1.zip`, client. This is the "FA player extension" (D-309), run by EMF 3.3.16 (`mods/entity-model-features.pw.toml`).
- `mods/`: 135 `.pw.toml` files. Embeddium 0.3.31, ModernFix, FerriteCore, playerAnimator 1.0.2-rc1, GeckoLib, AzureLib, Tinkers 3.12.1.231, Iron's Spells 3.16.4, Cataclysm 3.16, Immersive UI 0.3.0, Tooltip Overhaul 2.2.0, Chunks Fade In 3.0.30. No Oculus, Iris, First-person Model, NEA, Better Combat or Epic Fight.
- `config/defaultoptions-common.toml` line 11 lists `file/FA+Player-v1.1.zip` in `defaultResourcePacks`.
- `config/defaultoptions/keybindings.txt` sets only Xaero's waypoint key; no defaults for V, G, J, I or F6–F8.
- `config/` has no `modernfix-mixins.properties`, so ModernFix runs its defaults.

## Projects read

| Project (slug) | Type | 1.20.1 Forge | Date | Licence | Taken / left |
|---|---|---|---|---|---|
| Punchy! (`punchy-fpa`, id 8aoMKplv) | mod | 3.2c, 4.1 MB, no deps | 2026-12-08 | ARR, modpacks allowed | recommended |
| Punchy! Moves (`punchymoves`, mzgtK8pY) | mod | 1.1, 1.9 MB, requires fluid-foolish | 2026-12-08 | ARR, modpacks allowed | conditional |
| Fluid & Foolish (`fluid-foolish`, fQdwNxte) | rp | 1.0.1, 1.8 MB, requires Moves | 2026-11-02 | ARR, no modpack clause | with Moves |
| Punchy! Studio (`punchystudio`) | mod (editor, F6) | 1.2.0, 6 MB | 2026-11-07 | ARR | left: a creator tool, not for players |
| Hyper Punchy (`hyper-punchy`) | rp (animations) | 2.8 | 2026-10-29 | ARR, no redistribution or modification without permission | left; the built-in pack first |
| Untitled Punchies (`untitled-punchies`) | rp | 1.1, needs Respackopts | 2026-04-25 | ARR | left: extra library |
| Just 3D Potions (`just-3d-potions`) | rp, Punchy model parts | 1.2, needs Respackopts for XP bottle variants | 2026-10-29 | ARR | optional |
| Drigo 3D Lanterns x Punchy | rp | yes | 2026-11-03 | ARR | optional |
| Modded Swords x Punchy! (`punchy-compatibility`) | rp, poses | yes | 2026-10-28 | ARR | left: covers RPG Series, Simply Swords and Farmer's Delight Refabricated, none of ours |
| Actually 3D Blocks & Items | rp, JSON models | yes | 2026-03-31 | CC-BY-4.0 | left: vanilla only, changes the GUI |
| Actually 3D Equipment | rp | yes | 2026-09-20 | CC-BY-4.0 | left, same reason |
| MB-3D Items Pack | rp | yes | 2026-12-08 | MIT | left, same reason |
| ChicknTurtle's 3D Tools | rp | yes | 2026-07-30 | MIT | left: "doesn't support any modded tools" |
| p1kl's 3D Items | rp | **no 1.20.1** | 2026-05-23 | ARR | dead end |
| Weskerson's 3D Items (`tools-and-utils`) | rp | **no 1.20.1** | 2026-10-04 | custom | dead end |
| Block-Accurate 3D Item Models | rp | yes (1.17–26.1) | — | MIT | left: vanilla placeable items only |
| Jacaranda – Enchantment Outlines (`jacaranda`) | mod | 1.1.0, 1.6 MB, no deps | 2026-12-08 | ARR, **no modpack clause** | recommended, licence to clear |
| Custom Glow Enchantment Outline | mod | 1.2.4 (forge+neoforge), 0.65 MB | 2026-10-26 | ARR, modpacks allowed | second choice; F7 menu |
| Enchantment Outlines (Tixul, `glowing-glints`) | rp | 2.0.1, needs Modefite below 1.21.4 | 2026-12-08 | ARR, modpacks allowed | left: vanilla per-item models |
| Modefite (item definition backport) | mod | has Forge 1.20.1 | 2026-05-12 | GPL-3.0 | only needed for the rp above |
| GlintColorizer | mod | 1.8.9/1.12.2 only | — | GPL-3.0 | dead end |
| Enchantment Glint Outline | mod | Fabric only | — | CC0 | dead end |
| ItemPhysic / Lite | mod | yes | 2026-12-10 | LGPL | left: dropped-item physics, not 3D models |
| First-person Model, Not Enough Animations | mods | yes | — | — | not in pack; NEA conflicts with Moves |

## Sources

- Punchy! Modrinth: https://modrinth.com/mod/punchy-fpa; CurseForge: https://www.curseforge.com/minecraft/mc-mods/punchy
- Punchy! wiki: settings https://wiki.punchymod.com/punchy/settings-and-controls, FAQ https://wiki.punchymod.com/punchy/faq, troubleshooting https://wiki.punchymod.com/punchy/troubleshooting, model parts https://wiki.punchymod.com/punchy/model-parts, dynamic textures https://wiki.punchymod.com/punchy/model-parts/dynamic-textures (all read 2026-12-14; they describe 3.2 on Fabric 26.3, and other versions can differ).
- Compatibility collection: https://www.punchymod.com/projects/punchy/compatibility (75 packs and mods, Tinkers not listed); Modrinth collection https://modrinth.com/collection/GypBAs4y
- Punchy! Moves: https://modrinth.com/mod/punchymoves, wiki https://wiki.punchymod.com/moves, FAQ https://wiki.punchymod.com/moves/faq
- Fluid & Foolish: https://modrinth.com/resourcepack/fluid-foolish
- EMF issue #542 "Compatibility issue with Punchy" (open since 2026-05-16, 1.21.1 Fabric): https://github.com/Traben-0/Entity_Model_Features/issues/542
- EMF issue #543 (FA Player bow desync): https://github.com/Traben-0/Entity_Model_Features/issues/543
- Jacaranda: https://modrinth.com/mod/jacaranda; Custom Glow: https://modrinth.com/mod/custom-glow-enchantment-outline; Enchantment Outlines: https://modrinth.com/resourcepack/glowing-glints
- Punchy! CurseForge file changelogs 2.5.6, 2.5.8, 2.7d (performance fixes), from search result snippets: https://www.curseforge.com/minecraft/mc-mods/punchy/files/8259227, /8320514, /8697212

## Changelog lines that matter [measured, Modrinth version API]

- Punchy 3.0 (Forge 1.20.1): "Model Parts items now stay solid under shaders (Iris, Oculus …)"; "The Hold My Items and Locomotion warnings now also catch their forks".
- Punchy 2.5: "Fixed a bug where mobs could appear flying in separated pieces when using EMF + ETF with Fresh Animations"; "Fixed trident inversion on Forge for 1.20.1".
- Punchy 2.0: "Fixed a crash affecting Minecraft 1.20.1".
- Moves 1.0.9b: fixed a per-tick cost in "the check for conflicting animation projects (Not Enough Animations, Fresh Animations: Player Extension)"; fixed a Cosmetica cape crash (1.20.1 and 1.21.1).
- Moves 1.0.4 (CurseForge, search snippet): added the NEA and FA Player Extension warning.
- Custom Glow 1.2.0: "the outline now follows the real shape of 3D models … modded models keep their volume"; 1.0.1 Forge 1.20.1: "Fix Crash Swap item F5".

## Searches

| Query | Where | Result |
|---|---|---|
| punchy, punchy moves | Modrinth API | the Punchy family, F&F, Hyper Punchy, compat packs |
| 3d items, item model 3d, 3d tools, 3d weapons, voxelized, thicker items, extruded items, item thickness, better item models, 3d held items | Modrinth API (filtered to 1.20.1) | resource packs only; no mod that generates 3D items |
| "forge 1.20.1 mod makes all items 3D voxel thick modded items automatically" | web | only Voxel Particles (particles, not items), Placeable Items, 3D Items-Vanillaism (rp) |
| "item thickness / thicker items / 3D item rendering … forge 1.20.1" | web | Block-Accurate (rp), Three-Dimensional Item Model (rp, 2021), Items Displayed, ItemPhysic |
| "voxel item renderer extrude held items thickness slider" | web | no Minecraft mod; only unrelated projects |
| punchy tinkers, tinkers 3d | Modrinth API | **nothing** |
| "Punchy mod modded items 3D held items compatibility Tinkers Construct" | web | no Tinkers mention anywhere |
| "Punchy Moves Fresh Animations Player Extension EMF conflict" | web | Moves warning, EMF #542, #543, an FA Player x playerAnimator compat pack |
| "Punchy FPS drop lag performance reddit" | web | only changelog notes, no measurements |
| "Jacaranda … how it works" | web, project page | method not stated; "Exclusive to work Punchy!" wording on the page is ambiguous, while the API lists no dependency |
| enchantment outline, glint, enchanted item | Modrinth API | table above |

## Registry counts [measured, items.json from the D-421 dump, 8,265 items]

- Block items 4,807; non-block 3,458; block entity items 1,146.
- Non-block by namespace (top): mysticalagriculture 501, minecraft 399, tconstruct 336, botania 293, ae2 262, irons_spellbooks 210, cataclysm 148, draconicevolution 133, aquaculture 118, create 109, farmersdelight 94.
- Tag counts: `minecraft:swords` 41 (tconstruct 4), `minecraft:axes` 23 (3), `minecraft:pickaxes` 25 (5), `minecraft:shovels` 21 (3), `minecraft:hoes` 20 (2), `minecraft:tools` 131 (15), `forge:tools` 191 (22), `tconstruct:modifiable` 51 (44 tconstruct + 7 constructs_casting).
- Held tool-kind union (minecraft:tools, forge:tools, Tinkers modifiable melee/harvest/ranged/staffs, irons_spellbooks:staff): 208 = mysticalagriculture 66, minecraft 35, tconstruct 32, botania 18, irons_spellbooks 17, ae2 15, aquaculture 12, cataclysm 8, constructs_casting 2, quark 2, mowziesmobs 1.
- Tinkers tools with vanilla kind tags: sword, dagger, cleaver, swasher (swords); broad_axe, hand_axe, mattock (axes); pickaxe, sledge_hammer, vein_hammer, pickadze, war_pick (pickaxes); excavator, mattock, pickadze (shovels); kama, scythe (hoes); longbow (forge bows); crossbow, war_pick (forge crossbows); battlesign, plate_shield, travelers_shield (forge shields); javelin (forge tridents); fishing_rod (forge:tools only). Untagged: the four staves, shuriken, throwing_axe, flint_and_brick, melting_pan, armor, Construct's Casting wand, staffs and books (flamberge is tagged as a sword).
- Botania tools and armour are still registered, though D-204/D-225 took them out of play, so the held-tool numbers run high.

## Reasoning notes

- Tinkers renders tools through Mantle/Tinkers model loaders that bake material-tinted layers per NBT. A resource pack that overrides `tconstruct:item/*` with a plain JSON model would show one fixed texture for every material, so no 3D pack can cover Tinkers without code [inferred].
- Punchy model parts replace the in-hand model only in first person. This suits "same vanilla look", because the GUI, the ground and third person stay vanilla [measured wiki; inferred fit].
- Removing the FA Player Extension also removes its first-person arm poses, which Punchy replaces anyway [inferred].
- We did not download jars in this study. Jacaranda's method (shader, outline pass or model) and its trigger (enchantments or `isFoil`) remain [unverified].

## Dead ends

- A generic sprite voxelizer for Forge 1.20.1: none exists in any search.
- Punchy compat packs for Tinkers, Iron's Spells or Cataclysm: none. "Don't Punch My TACZ" (mod, 1.20.1) says it fixes Punchy conflicts with TACZ, SuperbWarfare, Carry On "and Create": Create is in our pack, so check Create items (wrench, potato cannon, extendo grip) in the client before deciding whether it is needed.
- Performance numbers: none published; only changelog fixes.
