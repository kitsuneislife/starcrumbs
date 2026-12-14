> **Summary.** Technical traps hit while building this pack, each with its fix, so the next change does not repeat them. Covers packwiz, PowerShell on primarina, KubeJS 6 / Rhino, FTB Quests and the test server. Mod-compatibility checks after adding a mod are in [customization.md](customization.md).

# Pitfalls

## packwiz
- `.packwizignore` must be a denylist; gitignore negations (`!path`) are ignored and an allowlist empties the index [measured].
- `packwiz curseforge add` pulls dependencies from CurseForge, even when a Modrinth copy is already there (it happened with Architectury). After the add, restore the Modrinth `.pw.toml` (`git checkout -- mods/<dep>.pw.toml`) and run `packwiz refresh`.
- `packwiz.exe` lives in `~/.local/bin` and is not on the Bash PATH; call it by its full path.
- After any file change, run `packwiz refresh` and commit `index.toml` and `pack.toml` with the change they describe. To split two changes into two commits, take one file out of the tree, refresh and commit, then put it back and refresh again.
- A config copied from `run/server` has CRLF endings on Windows; normalize it to LF before `packwiz refresh`, or the hash in `index.toml` stops matching after git normalizes the file and the smoke test fails with `Hash invalid`.
- A synced file edited after `packwiz refresh` makes the smoke test fail in packwiz-installer with `<file>: Update cancelled by user!` (or `Hash invalid!` for a mod jar mid-download). Refresh right before every smoke run and edit nothing synced while it runs. Parallel lotes share the scratchpad, so give smoke logs a lote prefix (`l8_smoke.log`).

## PowerShell 7 (primarina has no Python or Node)
- `@{}` hashtables are case-insensitive: legend keys `s` and `S` collided, so stone became sand. Use `[hashtable]::new([StringComparer]::Ordinal)`.
- An `[ordered]` dictionary with int keys indexes by position, not by key. Use a plain hashtable and sort the keys.
- `ConvertFrom-Json` accepts `//` and `/* */` comments, so JSONC sources need no preprocessing [measured].
- Write generated game files as UTF-8 without a BOM and with LF endings (`[IO.File]::WriteAllText` with `UTF8Encoding($false)`).
- In `pwsh -Command '...'` inside Bash single quotes, a doubled `''` closes and reopens the Bash string, so the inner quotes disappear and replacements silently fail. Use the Edit tool or a script file for anything with quotes.

## KubeJS 6 / Rhino
- `JsonIO.write` does not create folders: create `kubejs/probe` first, or the write throws an `IOException`.
- Java streams (`holder.tags()`, `registry.getTags()`) throw `IllegalAccessException` from Rhino, because the concrete stream class is not public. Use non-stream APIs, for example `entityType.is(TagKey)` over `registry.keySet()`.
- A `const` inside a `try` block of an event handler throws "redeclaration of var" from the second call on (P10 L13, the Slime Moon death handler). Use `let` inside handlers and helper bodies; keep `const` for top-level values.
- Tinkers ships melting recipes for vanilla items that assume vanilla contents. When we change what an item is made of (cauldron, stonecutter), also remove or rewrite its melting recipe. The progression audit catches this.
- On a 1.20.1 `Ingredient`, `getItems()` does not exist from a script; use `ingredient.getItemIds()`.
- Cucumber (Mystical Agriculture) writes `config/cucumber-tags.json` from each recipe worker thread, which corrupts the file. Keep `allowAsyncStreams=false` in `kubejs/config/common.properties`.
- Several scripts may register the same root command (`/act2` in three files); Brigadier merges them, and only the first registration's root `.requires` counts, while a repeated sub-literal silently replaces the earlier one. Put `.requires(...)` on each top-level sub-command, never on the shared root, and give every sub-command a unique name (P11-L23, D-231).

- Java getters without arguments are properties in KubeJS: `level.players` works, `level.players()` throws "is not a function". Such a mistake only fails when the handler runs, so the startup check stays green.
- An event handler is untested until the event fires. Fire it from the server console with `smoke-server.ps1 -Tests` (a file in `tools/tests`) and assert with `execute if ... run say TEST PASS ...`.
- `event.forEachRecipe` walks only recipes loaded from data packs, not the ones scripts add with `event.custom` or `event.shaped`; those are in `event.addedRecipes`. `tools/audit/dump.js` read only the first until P4, so every `starcrumbs:` recipe reached the audit as an empty recipe with result air.
- On a dedicated server, list items through `ItemStack` only (`Item.of(id)`): wrapping a mod `Item` or `Block` object makes Rhino reflect over client classes and log ERRORs. Java streams (`ItemStack#getTags`, registry tag listings) throw an IllegalAccessException on `ReferencePipeline$Head`, and a `java.util.Map` keyed by `ResourceLocation` reads `.keySet` as a key lookup (ClassCastException); copy it into `new HashMap(...)` first. Item tag names come from `server.getResourceManager().listResources('tags/items', ...)`, members from `Ingredient.of('#tag').getItemIds()` (D-421).
- `Math.PI` is undefined in KubeJS 6's Rhino (so `Math.cos(Math.random() * Math.PI)` is NaN, and a NaN passed to a Java `int` throws "Cannot convert NaN"); `Math.random`, `floor` and `sqrt` work. Found in P10-L12.
- `server.getRecipeManager().getRecipes()` sometimes resolves, from Rhino, to the collection of recipe *types*, so a scan over it sees nothing (the first element is `ae2:entropy`, with no `getResultItem`). It depends on the run, so a test can pass once and fail the next time. Walk `getRecipeIds()` and call `byKey(id).get()` instead, as `tools/audit/dump.js` does (P9-L9, again in P10 at the merge).
- `DamageSource.getMsgId()` and `EntityType.getCategory()` are not reachable from scripts in this pack; read the damage id from `String(source)` ("DamageSource (<id>)") and use `entity.isMonster()` (P10-L12).
- Overloaded Java methods fail from Rhino with "The choice of Java method ... is ambiguous" when KubeJS can coerce the argument to two overloads (a string or a player to both `String` and `UUID`; JS numbers to `int` and `float`). Name the overload: `obj['teamExists(java.lang.String)'](name)`, `file['getOrCreateTeamData(net.minecraft.world.entity.Entity)'](player)`, `g['drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'](...)`. This works on instances only and only under the runtime name; obfuscated `m_…` names and static methods such as `Component.Serializer.fromJson` are not reachable that way, so build styled text with `Text.of({ text, font, color })` instead. `Level.getGameTime()` is not found at runtime; use `level.getLevelData().getGameTime()` [measured by a probe script, 2026-12-13].
- Waystones: a waystone placed by `/setblock` can resolve to `InvalidWaystone` (no `setName`) until its block entity is initialised, so check `isValid()` and retry; `WaystoneManager.getWaystoneAt` only resolves in a loaded chunk, so a selftest must forceload the site [measured, 2026-12-13, lighthouses].

- `Entity.setYRot` is not reachable from Rhino either; set a summoned entity's yaw through its `Rotation:[yawf,0f]` NBT (`act5_forge_board.js`).

## Worldgen (1.20.1)
- `minecraft:clamp` takes its `input` only inline: a reference such as `"starcrumbs:archipelago/column_mask"` fails the registry with "Unbound values ... Not a JSON object". Use `max(min, min(max, ref))`, which accept references. JSON parsing and the C# noise model do not catch it; only a server start does.

## FTB Quests 2001.4.x
- Ids are quoted 16-digit hex strings in the range 2 to 7FFFFFFFFFFFFFFF. An invalid or duplicate id is replaced at random, which breaks progress. `build-quests.ps1` hashes stable keys instead. Never rename a quest key once players have a world.
- Item tag tasks need FTB Filter System (`ftbfiltersystem:item_tag(...)`). There is no built-in tag task on this version.
- Typed doubles are required for `size`, `default_quest_size` and `icon_scale`; a plain int is ignored.
- Command rewards pass through `String.format`, so a literal `%` breaks them.
- If the server rewrites the quest files on load, a value was invalid. Check after a run with `diff -rq config/ftbquests run/server/config/ftbquests`. Full format: [ftbquests-format.md](ftbquests-format.md).

## Test server
- `smoke-server.ps1 -Fresh` deletes `run/server`, including `eula.txt`, so it must run with `-AcceptEula`. kitsuneislife gave consent for this use.
- An old world keeps the biome and templates it was generated with; config changes to islands or biomes need a fresh world to show.
- The server never runs the client: rendering, HUD and quest-book looks need a Prism launch.
- The smoke server has no player, so code that runs only on login, on a player tick or in the client (Littlestar onboarding, the guide, the bubble, island creation in `commons.js`) never runs there; five interop bugs passed a clean smoke and broke on the first real join (2026-12-13). After touching such code, read `logs/kubejs/server.log` and `client.log` of a Prism session, or test the call in a temporary `ServerEvents.loaded` probe.
- Forge logs levels as `[thread/ERROR]` and KubeJS as `[ERROR]`. A check for `\[ERROR\]` alone misses every Forge error; `smoke-server.ps1` matches both since P4-T0.
- A lagging server runs several queued console lines in one tick, and a chunk just force-loaded is not entity-ticking yet. Console tests that summon or count mobs failed at random until the runner waited on `time query gametime` after each line; use `@wait <ticks>` in `tools/tests/*.txt` for anything that needs time (the stray conversion needs 440 ticks).
- GitHub rate-limits anonymous downloads; parallel `-Fresh` runs failed fetching the packwiz installer. `smoke-server.ps1` now caches the jars in `run/cache`.
- Merging two branches that each add a key to the same JSONC object can leave the key twice. PowerShell's `ConvertFrom-Json` keeps the last one silently, so the audit lost the first block's sources. Search for duplicate keys after merging `tools/audit/progression.jsonc`.
- Only one smoke server fits in RAM (-Xmx4G on 16 GB); `smoke-server.ps1` holds the named mutex `Local\modpack-smoke-server` so parallel agents queue.
- A test that kills a splitting mob (a comet core, a slime) on a small barrier floor can lose its children: they hop off and fall out of the counting radius within two seconds. The act 5 comet test uses a 25×25 floor and a 16-block radius (P11 merge, 2026-12-13).
- Apotheosis can log `Failed to execute LootRule minecraft:golden_helmet/apotheosis:mythic/ABILITY/0.3!` while a test generates End or Nether structures: a mythic golden helmet rolled for a mob has no ability affix to pick. It is random, harmless and not from pack scripts, but the smoke counts it as an ERROR line; rerun before blaming a change (seen once in three runs, 2026-12-13).
- Cataclysm: Spellbooks 1.2.9 (the newest for 1.20.1) needs `Ancient_Remnant_Rework_Renderer`, which L_Ender's Cataclysm removed after 3.16. On 3.24+ the **client** crashes in common_setup while the server loads fine, so the smoke test misses it. Cataclysm is pinned at 3.16 until Spellbooks updates [measured 2026-12-13].
- Pinning a mod back does not pin its library back. Cataclysm 3.16 accepts `lionfishapi [2.4,)`, so Forge loaded Lionfish 3.0, which made `BasicEntityModel.root()` abstract; every Cataclysm model then threw `AbstractMethodError` on first render (a JEI tooltip of a Cataclysm item, D-450). Neither the server smoke nor the client start renders a model. When downgrading a mod, downgrade its libraries to versions from the same date, and pin both [measured 2026-12-14].
