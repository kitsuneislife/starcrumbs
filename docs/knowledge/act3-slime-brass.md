> **Summary.** Act 3 "Slime & Brass" as built (2026-12-12): slime grows on seeded slimy grass, zinc comes from skeletons frozen into strays, every new alloy needs a slime flux, Botania's mana bridges what a void island lacks, and a Nether Sigil breaks the seal for the whole island. Covers the mechanics, the tamed Dimensional Dungeons, the quests and the gate. Checked by the server smoke test, the progression audit and console tests; not yet playtested by kitsuneislife [unverified in game]. Reviewed in P11 L19 (2026-12-13): the sigil is now a Create sequenced assembly.

# Act 3 "Slime & Brass" (as built)

## Theme
Act 2 turned monsters into metal by hand. Act 3 adds the two binders of the next tier, slime and brass, and hands the act 2 farms to machines. Tinkers reaches its second tier (slimewood, slimesteel, pig iron, brass), Create its brass tier (casing, electron tube, mechanical crafter, crushing wheel, deployer), and Botania opens up to the runes of water, earth, air and summer. Decisions D-012 to D-019 in [decisions.md](decisions.md).

## Original mechanics
Each one rests on a mechanic the game already has; KubeJS only connects them. Code: `kubejs/server_scripts/act3_slime_brass.js` unless noted.

| Mechanic | Real mechanic underneath | What we add |
|---|---|---|
| **The Freezing Pit** | Vanilla: a skeleton in powder snow for about 440 ticks becomes a stray. Tinkers entity melting. Vanilla cauldrons fill with powder snow in snowfall. | Strays melt into molten zinc (10 mb per hit) and a stray head into one zinc ingot. Skeletons and wither skeletons keep their own melting (milk); strays leave the skeleton melt tag. Powder snow is free in a plains winter, or a water bucket in a mana pool. |
| **Slime flux** | Tinkers alloying. | Brass (copper 90 + zinc 90 → 180 mb) and pig iron now each also take 25 mb of liquid slime. Zinc alone opens only chains and copycats; brass needs the slime meadow. |
| **Breaking the Seal** | Vanilla portal ignition; the D-010 seal in `kubejs/startup_scripts/nether_seal.js`. | A Nether Sigil (`starcrumbs:nether_sigil`, `kubejs/startup_scripts/act3_items.js`) is a Create sequenced assembly since P11 L19 (D-184): a rune of summer, a deployed slimesteel ingot, 360 mb of molten brass from a spout, a press. Used on an obsidian frame, it lights the portal and grants the stage `nether` to every member of the island, online now or at the next login (island id stored in server persistent data, synced every 10 s). An incomplete frame keeps the sigil. |
| **Mana bridges** | Botania mana infusion. | Earth slimy grass seeds → sky seeds (2000 mana), earth slime sapling → sky sapling (5000), redstone block → rose quartz (5000; the electron tube without Nether quartz), charcoal → coal (500; the earth rune needs a coal block), water bucket → powder snow bucket (2500). |

Smaller changes:
- **Slime source.** The act opener gives 4 earth slimy grass seeds and one earth slime sapling (D-012). Slimes spawn on slimy grass at any height [Tinkers spawn tag `tconstruct:slime_spawn/earth`; inferred from its spawn placement, to playtest]. Dungeon enemies include slimes and sky slimes.
- **Wandering trader** no longer sells slime balls (`kubejs/startup_scripts/act3_trades.js`, a Forge `WandererTradesEvent` filter; it removes 1 offer) [measured].
- **Botania sources.** A plains island has no sugar cane, mushrooms or melons, which the water, earth and summer runes need; the apothecary quest gives them once (D-019). Fire, spring and autumn runes need Nether brick or wart and stay act 4.
- **No quartz from washing.** Crushed gold (dungeon raw gold, or salvage from a failed precision mechanism) washes into gold nuggets only; Create's default also gave Nether quartz, the Act 4 marker. The deployer makes precision mechanisms in Act 3; they open only convenience machines (mechanical arm, extendo grip, symmetry wand), so the audit now expects them at act 3.
- **Slime gateway.** The default slime gate of Gateways to Eternity needs an ender pearl, mushrooms and redstone, so it opens with the mushrooms of this act. It summons slimes and rewards only slime drops and xp, so the audit ignores it with that reason; every other default gate still needs blaze rods or eyes of ender.
- **Bees.** Pig iron needs honey; a quest gives a bee nest and two bee eggs. Bees can also hatch from Act 1 trees grown near flowers (vanilla, 5%), which is harmless because pig iron also needs the slime flux.

## Dimensional Dungeons (basic tier tamed)
The first key is a quest reward (`/dimdungeons givekey basic {p}`, elevated). So that an Act 3 key gives no Act 4+ items (D-017):
- `config/dimdungeons-common-r207.toml`: the basic tier drops rooms with Nether stars, end crystals, diamond gear, blaze or wither skeleton spawners, blaze/shulker/magma eggs, and the key-selling villager (redore_1/2, slotmachine_1/2, advice_2, corner_7, coffin_1-4, tower_2, spawner_5, spawner_6, corner_5). Enemy sets: zombie, husk, drowned, spider, slime, sky slime; witch, stray, skeleton, pillager.
- `defaultconfigs/dimdungeons-server.toml`: `chanceForThemeKeys = 0`, so enemies drop no theme keys.
- `kubejs/data/dimdungeons/loot_tables/chests/chestloot_basic_easy.json`, `chestloot_basic_hard.json`, `chestloot_lucky.json`: copper, gold, glowstone, obsidian, pearls, slime, zinc, emeralds, random books, kits and trophies; no diamonds, quartz, ghast tears, keys, key chargers or crowns. Tested over 12 rolls [measured, `tools/tests/act3.txt`].
- Left for Act 4 (L2): the theme and advanced tiers. Rooms that reuse the basic loot tables in the advanced tier get the tamed loot too.
- Lootr is unchanged; each player is expected to get their own loot per chest [unverified].

## Quests
Generated from `tools/quests/act3_slime_brass.jsonc` by `tools/build-quests.ps1` (39 quests; 5 optional), plus three Act III pages in the Bestiary (slime, sky slime, stray). The builder gained the `gamestage` and `dimension` task types.

- **Act III · Slime & Brass** ("Tame slime, forge brass, break the seal"), opened by the act 2 gate *Foundry*. Rows:
  - Slime and Tinkers: *Something Sticky* (seeds and sapling) → *The Slime Meadow* (10 slimes) → *Sticky Fingers* → slimy dirt → greenheart → *Tier Two*.
  - Sky slime: mana-infused seeds → 10 sky slimes → slimesteel.
  - Botania: fertilizer → apothecary (sugar cane, mushrooms, melon seeds) → pure daisy → mana pool → manasteel → runic altar → runes of water, earth, air, summer.
  - Zinc, brass and Create: *The Freezing Pit* → zinc → *Slime Flux* (brass) → brass casing → *Rose Quartz Without Quartz* (electron tubes) → 21 mechanical crafters → crushing wheels; deployer → *Machines Take Over the Farm* (optional).
  - Bees: nest and eggs → honey → pig iron.
  - Dungeons: keyhole (key) → enter the dungeon dimension (key) → homeward pearl (optional, key).
  - Optional: slime boots, travelers' gear, lexicon.
- **Gate *Breaking the Seal*** (gear): *The Nether Sigil* (needs the summer rune, brass and slimesteel), then a `gamestage` task on `nether`, which completes for the whole island when the sigil lights a portal.

## Act gate
P4 Act 3 gate: the island opens the Nether with the sigil and every member gets the stage `nether`; the progression audit shows 0 skips up to act 3.

## How it was checked
- `pwsh tools/smoke-server.ps1 -AcceptEula -Dump -Tests` on a freshly wiped `run/server`: Done, 0 crashes, 0 ERROR lines in `latest.log` and the KubeJS log, all 7 console tests pass (`tools/tests/act2.txt` and `act3.txt`: seal, storm gold, trader without slime, dungeon loot rolls with no Act 4+ items over 12 rolls, the sigil item, a skeleton in powder snow becoming a stray) [measured].
- `pwsh tools/audit/audit.ps1`: 0 skips up to act 3; the 8 left are act 4 against 5 and all follow from blazing blood (manyullyn, hepatizon, queen's slime, then the terra plate, terrasteel and orechid that need manyullyn) [measured]. Before this act the audit could not see any `starcrumbs:` recipe; the dump fix (p4-t2) made it read 8441 recipes [measured].
- `diff -rq config/ftbquests run/server/config/ftbquests`: no difference, so FTB Quests accepted the generated files [measured].
- Not run from the console: the sigil on a real frame (it needs a player), Lootr per-player chests.

Only a playtest can confirm: slime spawns on slimy grass on a sky island, snowfall filling cauldrons with powder snow in a plains winter, the stray conversion inside a real farm, the sigil on a real frame (portal, particles, messages, the offline member at login), the quest book's look, and the dungeon rooms in play.

## Expansion (P9, L7)
New creatures, two boss gateways and brass-era logistics (2026-12-12). Decisions D-065 to D-072 in [decisions.md](decisions.md); every creature in [hub-bestiary.md](hub-bestiary.md); research in [the L7 notes](research/notes/2026-12-12-p9-l7-act3-creatures.md).

- **Winter iceologers.** Friends & Foes iceologers come to plains islands at night in winter only (`kubejs/server_scripts/creatures_spawns.js`). They melt into powder snow, a second winter source for the Freezing Pit, and drop a totem of freezing.
- **The Wrought Chamber** (optional, after slimesteel). A gate pearl (iron blocks, brass, slimesteel) summons Mowzie's Ferrous Wroughtnaut, which takes damage only from behind after its axe slam. It drops the wrought helm (breakable, a trophy) and iron blocks; the gate adds 16 brass. Gate: `kubejs/data/starcrumbs/gateways/wrought_chamber.json`.
- **The Frozen Throne** (optional, after the Freezing Pit). A gate pearl (blue ice, snow, totem of freezing) sends six strays, then the Frostmaw. It drops blue ice; the gate adds two powder snow buckets. Gate: `frozen_throne.json`. Both pearls are ignored by the audit with their reasons (`tools/audit/progression.d/l7.jsonc`).
- **Package logistics.** Five quests on the y 12.5 row teach Create 6's packages: packager (after the brass casing), frogport (needs a slime ball), stock link, stock ticker, and an optional factory gauge after the deployer.
- **Fine mesh.** *The Slime Meadow* now says where slimes spawn (open slimy grass with two blocks of air) and how to stop them. *The Freezing Pit* names iceologers as a winter powder snow source.
- **Tests.** `tools/tests/act3.txt` runs `/creatures selftest` and checks the iceologer across seasons, the endersoul hand turning into pearls, the bosses keeping their gateway NBT, and both boss loot tables.

Act 3 now has 46 quests (8 optional) [counted from the JSONC]. Still open from the original act: slimes on slimy grass, cauldrons filling with powder snow in a plains winter, and the sigil on a real frame need a playtest; so do both gateway fights and an iceologer night in winter.

## Expansion (P10, L13)
Brass logistics, trains and cross-mod links (2026-12-12). Decisions D-125 to D-130 in [decisions.md](decisions.md); research and the depth audit in [the L13 notes](research/notes/2026-12-12-p10-l13-act3-logistics.md). No new mods.

- **Progression chains** (`kubejs/server_scripts/act3_logistics.js`, expectations in `tools/audit/progression.d/l13.jsonc`):
  - Botania livingrock slab (pure daisy) → Create train track: `#create:sleepers` holds only livingrock slabs.
  - Tinkers pig iron nugget → Create train track: the first deployer step of every track.
  - Botania manasteel nugget → Create precision mechanism → train controls, factory gauge, mechanical arm, and the Tinkers Mechanical Arm ability.
  - Create electron tube → Botania runic altar → the runes → the Nether Sigil.
- **Rails row** (y 15): *Pig Iron Rails* (32 track), *The Station*, *All Aboard* (`create:train`), *The Conductor* (`create:conductor`), optional *Traffic Control* (`create:track_signal`), *Parcel Train* (postboxes on a schedule with Deliver and Retrieve Package), and the optional *Nether Line* (`create:train_portal`, after the seal). Since P13 L25 neighbours sit 256 blocks apart, so lines between islands cross the sky and the Nether line reaches fortresses and bastions (D-260, revising D-126).
- **Tinkers links taught**: *Mana-Mended Steel* (TCIntegrations manasteel material, repaired from a mana tablet) after manasteel; *Mana-Tuned Mechanism* after the deployer and manasteel; *A Third Hand* (the Mechanical Arm ability, and engineer's goggles on a Tinkers helmet). The runic altar quest now also needs the electron tube, and the factory gauge quest needs the precision mechanism.
- **The Slime Moon** (D-130, `kubejs/server_scripts/act3_slime_moon.js`): every full moon the chat announces it, and a King Slime with two sky slimes rises near each islander on their own slime farm. The king drops earth and sky slime crystals and slime balls, and gives the killer's island the stage of the repeatable *The Slime Moon* quest (next to *Slimewood*); its reward clears the stage. Console: `/act3 slime_moon start | spawn | claim <player>`.
- **Hub fragments**: Workshop *Track Factory* (`create:track_crafting_factory`, 1000 tracks from one press, a machine-only goal) and *High Logistics* (`create:factory_gauge` advancement) in `tools/quests/workshop.l13.jsonc`; co-op *The Neighbour Line* and *Open for Business* (`create:table_cloth_shop`) in `tools/quests/coop.l13.jsonc`; the bestiary page *King Slime*.
- **Purpose tooltips** (`kubejs/client_scripts/act3_purpose.js`, text in `tools/strings.d/l13.jsonc`): how track, the precision mechanism and the runic altar unlock, and what pig iron nuggets, manasteel nuggets, livingrock slabs, electron tubes, slime crystals and postboxes are used for, in the colours of D-106 (gold unlock, dark aqua use, gray mechanic).
- **Tests**: `tools/tests/act3.txt` runs `/act3 selftest` (moon phase logic, the four recipe swaps, the sleeper tag) and raises a King Slime by console, then checks its sky slimes, its crystal drop and that split slimes are not kings.

Act 3 now has 57 quests (13 optional) [counted from the JSONC]. Open: a full moon night with a player on a slime farm, a train through a portal and a postbox delivery need a playtest.

## Review (P11, L19)

Playthrough review of the act and its bestiary pages (2026-12-13). Findings table, recipe lines and the mod depth check in [the L19 notes](research/notes/2026-12-13-p11-l19-act3-review.md); decisions D-184 to D-188 in [decisions.md](decisions.md).

- **The gate is built on a belt** (D-184): the Nether Sigil is `starcrumbs:sequenced_assembly/nether_sigil`, a rune of summer through a deployer (slimesteel ingot), a spout (360 mb `forge:molten_brass`) and a press, transitional item `starcrumbs:incomplete_nether_sigil`. The casting recipe is gone. The quest now depends on the deployer and shows the steps; the sigil carries a D-106 purpose line.
- **Slime flux in the mixer** (D-185): `starcrumbs:mixing/brass_with_slime_flux` replaces Create's heated mixer brass and adds 25 mb `forge:slime`, so every brass route keeps the act's rule.
- **The gate is testable** (D-186): `a3LightFrame` places the sigil's fire with a server flag (`netherSigilLighting`) that `nether_seal.js` lets through, instead of lending the player the `nether` stage. `/act3 sigil` lights a frame at a position from the console.
- **Kings only at home** (D-187): the Slime Moon raises a King Slime only near a player within the home radius of their own island center (1024 blocks until P13; 128 since L25, D-256) (`a3OnOwnIsland`).
- **Quests**: rewards pay into the next step (wand of the forest after the pure daisy, mana powder after manasteel, golden sheets after the deployer); the deployer quest teaches sequenced assembly; the apothecary names the wandering trader as the fallback for its seeds; the overslime line is corrected; PT text uses the mods' own names.
- **Robustness**: helper and handler bodies in the act 3 and creature scripts use `let` (pitfall of P10 L13).
- **Tests** (`tools/tests/act3.txt`): the sigil lights a full frame, leaves a broken frame dark, and plain fire stays sealed afterwards; `/act3 selftest` checks the sigil and mixer recipes, the clear flag and the own-island helper. All pass, with the server and KubeJS logs free of errors and warnings from these scripts [measured, smoke 2026-12-13].
- **Open**: a real player using the sigil on a frame (the right-click path around `a3LightFrame`), a sigil assembled on a real belt, and a Slime Moon on a visited island need a client playtest.

## Integration review (P11, L23)

Cross-act fixes from [the integration review](integration-review.md) that touch this act:

- **Tinkers is the only gear line** (D-225, the act 3 half of D-204): Botania's manasteel tools and armor, the livingwood bow and the crystal bow lose their recipes and leave JEI (`startup_scripts/act3_botania_gear.js`). No recipe consumed them, and the Tinkers manasteel material (*Mana-Mended Steel*) already carries mana repair. The manaweave robes (mage armor) and the glass pickaxe stay.
- **Purpose keys** (D-224): the tooltips use `starcrumbs.purpose.act3.*` (were `starcrumbs.tip.act3.*`), text unchanged.

## Boss trials (P14)
- The Sculptor's Call (D-342): brass, andesite alloy, calcite and an earth slime crystal summon the Sculptor in the overworld; his test pays zinc, pig iron and manasteel. Bestiary page at y 27.
