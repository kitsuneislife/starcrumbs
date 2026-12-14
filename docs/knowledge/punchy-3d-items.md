> **Summary.** Study (2026-12-14, not applied): Punchy! for first-person animation, Punchy! Moves with Fluid & Foolish in place of the FA Player Extension, "truly 3D" items and enchantment outlines, checked against the pack's 8,265 items, Tinkers' Construct and the client polish mods. Verdict: Punchy! yes; Moves only if kitsuneislife wants the new third-person look; no generic 3D item mod exists for Forge 1.20.1, so 3D stays limited to a few vanilla items in first person; Jacaranda for outlines once its licence is cleared. Raw notes: [2026-12-14-punchy-3d-items.md](research/notes/2026-12-14-punchy-3d-items.md).

# Punchy!, 3D items and enchantment outlines

kitsuneislife asked for Punchy! and Punchy! Moves in place of the FA Player Extension, plus 3D item and enchantment-outline mods. He wants items to keep the vanilla look but become truly 3D, he expects coverage to be poor, and he asked about performance. Nothing here is applied. Every claim is tagged [measured] (read from the Modrinth API, a project page, wiki or changelog, or counted in our registry dump), [inferred] (reasoning from those) or [unverified] (needs a client).

## What the pack has today

- **Player animation:** Fresh Animations 1.11.2 + FA: Extensions + **FA: Player Extension 1.1.0**. These are resource packs run by EMF 3.3.16/ETF (D-284, D-309). The Player Extension animates every player in third person and the first-person hands. It is the "FA player extension" that kitsuneislife named. It is a resource pack, not a mod, and is switched on by `config/defaultoptions-common.toml` `defaultResourcePacks` [measured].
- **playerAnimator** 1.0.2-rc1 (needed by Iron's Spells for its cast poses) [measured].
- **Renderer:** Embeddium 0.3.31 with ModernFix and FerriteCore. There is no Oculus or Iris and no shader loader (D-283) [measured].
- **Not in the pack:** First-person Model, Not Enough Animations, Better Combat, Epic Fight, Hold My Items, Locomotion. Several Punchy! notes concern these mods, so they do not apply to us [measured].

## 1. Punchy! and Punchy! Moves

| | Punchy! (`punchy-fpa`) | Punchy! Moves (`punchymoves`) | Fluid & Foolish (`fluid-foolish`) |
|---|---|---|---|
| What | First-person animations: hands, held items, arm and item physics, inspect, particles, "model parts" (pack-made 3D models, first person only) | Third person: custom camera (shoulder, orbit), whole-body animations, emotes, faces | The animation pack Moves plays (Moves ships no clips) |
| Forge 1.20.1 | 3.2c, 2026-12-08, 4.1 MB | 1.1, 2026-12-08, 1.9 MB | 1.0.1, 2026-11-02, 1.8 MB (resource pack) |
| Side | client only | client only, "nothing is sent to a server" | client |
| Deps | none on Forge | Fluid & Foolish (required); Punchy! optional | Punchy! Moves |
| Licence | ARR, modpacks allowed without asking | ARR, modpacks allowed without asking | ARR, no modpack clause found |

All of the above is [measured] from the Modrinth API and project pages, read 2026-12-14. Punchy! and Moves are also on CurseForge; we did not compare those files [unverified].

**Compared with the FA Player Extension:**
- Punchy! replaces the first-person half. It draws its own hands and item poses by item kind, and it adds pendulum physics, inspect clips, sounds and particles. The FA pack only re-poses the vanilla arm [measured, wiki and FA page].
- Moves replaces the third-person half. It shows a **warning when the FA Player Extension or Not Enough Animations is active** (Moves 1.0.4 added the check, and 1.0.9b made it cheap). The two cannot share the player model, so taking Moves means dropping the FA Player Extension from `resourcepacks/` and `defaultResourcePacks` [measured, Moves changelog]. Fresh Animations and FA: Extensions stay for mobs and blocks [inferred].
- Multiplayer: Moves animates players only on clients that run Moves, using their own packs. Since the pack would ship it to everyone, every co-op player would see the others animated, as with FA today. Emotes are never sent [measured FAQ; inferred for our case].

**Known conflicts and how they apply to us:**

| Mod | Status | For us |
|---|---|---|
| Hold My Items, Locomotion | hard conflict, warned in game | not in pack |
| FA Player Extension, Not Enough Animations | Moves warns | remove FA Player if Moves goes in |
| EMF + Fresh Animations | Punchy 2.5 fixed "mobs flying in separated pieces"; EMF issue #542 (1.21.1 Fabric, Punchy + FA, limbs displaced) is still open | **risk**: we run EMF + FA on every mob; check in client |
| Iron's Spells casting, Mowzie's Mobs abilities | Punchy steps aside while they draw the hands | fine [measured wiki] |
| Iron's Spells cast poses in third person (playerAnimator) vs Moves | not documented | **unknown**, check in client |
| Artifacts gloves | drawn on Punchy's arms, "checked in game" | fine |
| Create | "Don't Punch My TACZ" (a 1.20.1 fix mod) lists Create among the mods whose Punchy conflicts it fixes; Punchy shows Create's potato cannon with its own model | check the wrench, potato cannon and extendo grip; add that fix mod only if they break |
| Better Combat, Epic Fight, First-person Model | built-in support | not in pack |
| Keys | Punchy reserves F6 (Studio), F7 (Moves), F8 (menu); its built-in pack uses G and J; inspect is I; Moves camera toggle is V | Iron's Spells' spell wheel is on V by default [inferred, from memory of its defaults] and Custom Glow uses F7: check Controls |

## 2. "Truly 3D" items: what exists for Forge 1.20.1

Vanilla already turns every flat item sprite into a 1-pixel-thick extruded model (`item/generated`). Tinkers' tool models do the same, layer by layer [inferred, Mantle's item-layer model]. "Truly 3D" therefore means hand-made models. We found three ways to get them [measured, searches below]:

| Approach | Examples (1.20.1) | Covers | Views | Tinkers |
|---|---|---|---|---|
| Generated voxelization of any sprite (a mod) | **none found** for Forge 1.20.1 (Modrinth and CurseForge searches, 2026-12-14) | — | — | — |
| JSON model resource packs | Actually 3D Blocks & Items (CC-BY), Actually 3D Equipment (CC-BY), MB-3D Items (MIT), ChicknTurtle's 3D Tools (MIT, "doesn't support any modded tools"), Block-Accurate 3D Item Models (MIT) | vanilla items only | everywhere, **including the inventory**, which changes the vanilla GUI look | no: overriding `tconstruct` item models would drop the material-tinted dynamic model |
| Punchy! "model parts" packs (Bedrock `.geo.json`) | Drigo 3D Lanterns x Punchy, Just 3D Potions, 3D held lanterns and torches, Refined Buckets/Tools (Punchy collection) | vanilla items only | **first person only**; the inventory, third person and the ground stay vanilla | no: a model part is a fixed geo + texture; "dynamic textures" read only two vanilla sources (sulfur cube content, axolotl variant), never NBT or tint |

**GeckoLib/AzureLib and BEWLR items** (Cataclysm weapons, Iron's Spells items, Mowzie's): these are already real 3D. Punchy! animates the hand that holds them and leaves the model to the mod's renderer [inferred: Punchy only replaces the model when a model part claims the item]. None of the 3D packs touch them.

### Coverage, counted

Source: `run/server/kubejs/probe/items.json` (the D-421 `-Dump`, 8,265 registered items) [measured]. Hidden or removed items, such as Botania gear (D-204, D-225), are still in the registry, so the counts below run slightly high.

| Set | Items | Share |
|---|---|---|
| Block items (already 3D cubes or block models) | 4,807 | 58.2 % of all |
| Flat sprite items (non-block) | 3,458 | 41.8 % of all |
| vanilla `minecraft` flat items: the most any 3D pack can reach | 399 | 11.5 % of flat |
| Held "tool kind" items (`minecraft:tools`, `forge:tools`, Tinkers modifiable melee/harvest/ranged/staffs, Iron's staffs) | 208 | — |
| of those, vanilla (reachable by a 3D pack) | 35 | 16.8 % of held tools |
| of those, Tinkers' Construct | 32 | 15.4 % of held tools, **0 % 3D-coverable** |

The largest flat-item owners are Mystical Agriculture (501), Tinkers (336), Botania (293), AE2 (262), Iron's Spells (210), Cataclysm (148) and Draconic (133). No 3D pack covers any of them.

Estimates [inferred]:
- **3D models:** at most 11.5 % of flat items (all of vanilla). A realistic Punchy model-part set (buckets, torches, lanterns, potions, a few tools) covers about 20–60 items, or **1–2 % of flat items**. Tinkers and the other mods stay at 0 %.
- **Punchy animations:** Punchy sorts items into kinds by tag and matches any namespace, so the **32 Tinkers tools that carry vanilla tool tags** get kind clips: sword, dagger, cleaver and swasher as swords; broad and hand axe as axes; pickaxe, sledge, vein hammer and pickadze as picks; scythe and kama as hoes; longbow, crossbow, javelin, shields. Staffs, the shuriken, the throwing axe and Construct's Casting books carry no kind tag and get the generic clip. Every item gets some first-person animation, so animation coverage is **~100 %** [inferred, FAQ "rules match any item namespace"].
- **Fallback for items without a 3D model:** the vanilla extruded sprite or the mod's own model, animated by Punchy. This is the "same vanilla look" kitsuneislife asked for.

**Tinkers verdict:** works with Punchy as an animated, vanilla-depth item, and cannot be made "truly 3D" by any existing pack or mod. Its material-tinted, multi-layer dynamic models are the reason. Large tools (broad axe, cleaver, scythe, sledge) may sit badly in Punchy's default poses. If they do, the fix is our own Punchy rule file (item poses via `itemSpecific` transforms) in a small resource pack. That is the config/resource rung, not a new mod [inferred, wiki "Compat rules" and troubleshooting]. A 3D Tinkers set would mean drawing per-tool geo for every part combination, plus code to tint by material: an own-mod project, out of scope.

## 3. Enchantment outlines

| Candidate | Type | Forge 1.20.1 | Covers | Notes |
|---|---|---|---|---|
| **Jacaranda – Enchantment Outlines** | mod, client | 1.1.0, 2026-12-08 | "every enchanted item, piece of armour and selected unenchanted items", "modded item support"; colour, width, glow, particles, light; editor GUI | "Punchy! recommended", Sodium/Iris compatible; ARR **with no modpack clause** [measured] |
| Custom Glow Enchantment Outline | mod, client | 1.2.4, 2026-10-26 | whitelist (vanilla tools by default; modded by id); outline follows 3D models | menu on **F7 = Punchy! Moves' key**; ARR, modpacks allowed [measured] |
| Enchantment Outlines (Tixul, `glowing-glints`) | resource pack | yes, but needs **Modefite** below 1.21.4 | per-item models, so vanilla only | overrides vanilla item models (clashes with 3D JSON packs); modpacks allowed [measured] |
| GlintColorizer, Enchantment Glint Outline | mods | no Forge 1.20.1 build | — | rejected [measured] |

Fit with Tinkers [unverified]: Tinkers tools show a glint only through a modifier that sets foil, but Tinkers With Enchants (in the pack) puts real enchantments on them. Whether Jacaranda keys on enchantments or on `isFoil()`, and whether it outlines a multi-layer Tinkers model cleanly, needs a client. The outline mods draw around the item's rendered shape, so they follow whatever 3D model is shown [measured for Custom Glow 1.2.0; inferred for Jacaranda].

## 4. Performance

No public FPS or memory measurements exist for these mods. What follows comes from changelogs and our own reasoning:
- **Punchy!** draws one or two first-person hands per frame. Its cost is the per-frame clip evaluation and particles, small beside the world render [inferred]. History: 2.5.6 fixed "major performance issues in some modpacks", with very large FPS drops; 2.7d fixed a resource-reload loop that rebuilt Punchy resources after startup. The developer says most remaining stutter comes from conflicts with other mods [measured, CurseForge changelogs]. Take 3.2c or newer.
- **Moves** had a per-tick cost (it re-read the pack list for the FA conflict check) until 1.0.9b. Its FAQ: it reads pack files on load or reload, not during play, and has no performance setting [measured]. Take 1.1.
- **Load time:** neither mod bakes item models. Animations and geo load at resource reload. A few hundred JSON models from a 3D pack add little to a ~8k-item bake [inferred]. ModernFix runs with default mixins (no `modernfix-mixins.properties` in `config/`) [measured].
- **Embeddium/Oculus:** Punchy recommends Sodium and Iris; Embeddium is the Forge fork and leaves hand rendering alone. Punchy 3.0 fixed model parts showing the arm through them under Oculus or Iris, which does not apply to us (no shaders) [measured changelog; inferred for Embeddium].
- **EMF:** the open EMF issue #542 (Punchy + FA, displaced limbs) is the main render risk; it is reported on 1.21.1 Fabric [measured].
- **Budget:** ambience D-289 allows ~15 % below the pre-L28 frame rate. Punchy, Moves and Jacaranda should fit inside it, and removing the FA Player Extension gives back a little EMF player work [inferred; a client measures].

## 5. Our client polish

- **Immersive UI** (hotbar slide, hovered items lift and turn): works in the GUI; Punchy works in the world. Without Spatial GUI, Punchy does not animate hands in screens, so they do not overlap [inferred]. A JSON 3D pack would show 3D models in the tilting hovered slot, which is another reason to prefer first-person-only model parts.
- **Tooltip Overhaul:** tooltips only; no contact [inferred]. An outline mod may also draw on the tooltip's item preview, so check it.
- **Chunks Fade In:** terrain only; no contact [inferred].
- **Iris/Oculus:** not in the pack.

## 6. Recommendation

1. **Adopt Punchy! 3.2c** (client) with its built-in pack. It ties into Tinkers (kind clips through tool tags), the Bestiary/Dungeons combat loop and Artifacts gloves. Add a small pose rule file for the large Tinkers tools only if the client test shows them sitting wrong.
2. **Punchy! Moves 1.1 + Fluid & Foolish 1.0.1: adopt only if kitsuneislife likes Fluid & Foolish in third person**, because it removes the FA Player Extension (Moves warns about it). Then drop `fa-player-extension.pw.toml`, update `defaultResourcePacks`, and remember the Default Options journal caveat (an instance that already ran keeps its old list; [ambience.md](ambience.md)). Keep Fresh Animations and FA: Extensions for mobs.
3. **3D items: no generic 3D pack.** Nothing voxelizes modded items on Forge 1.20.1, and JSON 3D packs change the inventory look and cover only vanilla. Optionally add one or two Punchy model-part packs for the vanilla items held most often (lanterns and torches, potions, buckets). They are first-person only, so the GUI keeps the vanilla look. Expected 3D coverage: ~1–2 % of flat items, 0 % Tinkers.
4. **Outlines: Jacaranda 1.1.0**, if its ARR licence allows modpack inclusion (ask the author, D-003). Second choice: Custom Glow Enchantment Outline (modpacks allowed), with its F7 menu key rebound and its whitelist extended to the Tinkers tools. Reject the Enchantment Outlines resource pack (Modefite, vanilla only).
5. Each pick needs its two ties (pillar 6) recorded as a D-entry when applied.

## 7. Client test plan (one session, fresh instance)

1. Baseline: current pack, F3 FPS at noon on the home island and in a Dungeons room. Note them.
2. Add Punchy! only. Hold and swing each kind: vanilla sword, pick, bow, shield, trident; Tinkers sword, cleaver, broad axe, scythe, sledge, longbow, crossbow, plate shield, javelin, a staff; a Cataclysm GeckoLib weapon; an Iron's staff while casting; a Mowzie's ability; Artifacts gloves; Create's wrench, potato cannon and extendo grip. Note poses that look wrong.
3. With mobs on screen (zombies, cows, a King Slime), watch for EMF limbs flying apart (#542).
4. Add Moves + Fluid & Foolish and remove FA Player. In F5: walk, sprint, swim, climb, sleep, cast an Iron's spell (the playerAnimator pose), emote. A second player in co-op checks the same.
5. Controls: look for clashes on V, G, J, I, F6–F8.
6. Add Jacaranda (or Custom Glow): an enchanted vanilla sword, a Tinkers tool with a Tinkers With Enchants enchantment, a Tinkers tool without one, an enchanted book. Look at each in hand, in the hotbar with Immersive UI, in a tooltip and on the ground.
7. Optional: one Punchy model-part pack (lanterns). Check that the inventory icon stays vanilla.
8. F3 FPS again at the same spots; spark profile if the frame rate drops more than 10 %.
