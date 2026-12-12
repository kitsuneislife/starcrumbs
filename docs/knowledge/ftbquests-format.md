> **Summary.** On-disk quest format of FTB Quests 2001.4.22 (Forge 1.20.1, FTB Library 2001.2.13, file `version: 13`), read from the `1.20.1/main` source and cross-checked against real files from public 1.20.1 packs. Quests live in `config/ftbquests/quests/` as SNBT files (`data.snbt`, `chapter_groups.snbt`, `chapters/*.snbt`, `reward_tables/*.snbt`); text is stored inline, and `{key}` substitutions resolve through the client's lang files. The server loads the files and syncs them to clients; progress is stored per FTB Teams team.
> Evidence tags: [measured] = read in source or in a real pack file, [inferred] = deduced from code, [unverified] = not checked. Nothing here was loaded in a running game; examples are built from the code and the real files.

# FTB Quests on-disk format (1.20.1, 2001.4.22)

Audience: a script that generates quest files without the in-game editor. Version pins and links are in [Sources](#sources).

## 1. Directory layout and text storage

```
config/ftbquests/quests/
  data.snbt              file-level settings (one per pack)
  chapter_groups.snbt    list of chapter groups (id + title + icon); optional
  chapters/<name>.snbt   one file per chapter, holds its quests, tasks, rewards, images, links
  reward_tables/<name>.snbt   one file per reward table
<world>/ftbquests/<team-uuid>.snbt   per-team progress (runtime data, not authored)
```

- [measured] The loader reads `data.snbt`, then `chapter_groups.snbt` if present, then every `*.snbt` in `chapters/` and in `reward_tables/` (`BaseQuestFile.readDataFull`). Any file name works; the `.snbt` extension is required.
- [measured] Quests, tasks, rewards and quest links are nested inside their chapter file. There is no separate quest, task or reward file.
- [measured] The default chapter group is implicit. Chapters with `group: ""` (or a missing/unknown group id) go into it. Only non-default groups appear in `chapter_groups.snbt`.
- [measured] Chapter order inside a group comes from each chapter's `order_index`. Reward table order comes from `order_index` in the table file. Missing values sort first (`-1`).
- [measured] There are no lang files on this version. Titles, subtitles and descriptions are stored inline as strings in the SNBT. The mod's own `assets/ftbquests/lang/en_us.json` only holds UI strings.
- [measured] Translatable text: a `{key}` substitution in any rich-text string is looked up with the client-side `I18n.get(key)` (FTB Library `ClientTextComponentUtils.defaultStringToComponent`). If the key is missing, the key text itself is shown. The lang entries must be in a client-side resource: a resource pack, a mod, or `kubejs/assets/<ns>/lang/en_us.json`. ATM-9 uses `{atm9.quest...}` keys and TerraFirmaGreg uses `{quests.ae2...}` keys stored under `kubejs/assets/tfg/lang/<locale>/`. [measured, real packs]
- [inferred] On a dedicated server the lang files are not needed server-side; players need them in their client or in a pack they download.

### Text syntax (title, subtitle, description lines, chapter subtitle, hover lines)

One string is parsed by `TextUtils.parseRawText`:

1. [measured] If it matches `^[{\[]\s*"` it is parsed as vanilla raw JSON text (`{"text":"..","color":".."}` or a JSON array). This is where clickable and hover text lives: `clickEvent` and `hoverEvent` work as in `/tellraw`. Real example: `"[ \"\", {\"text\":\"Discord: \"}, { \"text\": \"https://discord.gg/x\", \"underlined\": \"true\", \"clickEvent\": { \"action\": \"open_url\", \"value\": \"https://discord.gg/x\" } }]"`.
2. [measured] Otherwise it is FTB rich text (`TextComponentParser`):
   - `&0`-`&9`, `&a`-`&f` colours; `&k &l &m &n &o` styles; `&r` reset; `&#RRGGBB` hex colour. `§` works too. `&` followed by a space or a trailing `&` produces a red error text.
   - `\\n` (backslash n) becomes a line break; an empty string `""` as a description line gives a blank line.
   - Escape a literal `{`, `&` with a backslash.
   - `{...}` is a substitution (no nesting):
     - `{some.lang.key}` (no colon) is a translation key.
     - `{image:<texture> width:W height:H align:left|center|right fit:true text:Hover%20text}` is an inline image. Properties are space-separated `key:value`; `%20` is a space. `text` becomes the hover tooltip. Real example: `{image:atm:textures/questpics/ars/imbuement.png width:200 height:150 align:1}` (an unknown align falls back to centre).
     - `{open_url:https://example.com text:Click%20me}` is a clickable link; `text` is required.
     - `{@pagebreak}` as its own description line starts a new page in the quest view (`Quest.PAGEBREAK_CODE`).
3. [measured] Substitutions inherit the `&` style active before them. A translated value is parsed again as rich text, so lang values may contain `&` codes.

Quest `subtitle` is one string. Chapter `subtitle` is a list of strings. Quest `description` is a list of strings (one per line).

Image paths in `{image:...}` and chapter `images[].image` follow FTB Library `Icon.getIcon`: `namespace:textures/x.png` (needs `.png`/`.jpg` suffix), `item:minecraft:diamond`, `https://...`, `color:#RRGGBB`, or a sprite id. [measured]

## 2. IDs, references, reload, sync

- [measured] An id is a 64-bit number written as a quoted 16-digit uppercase hex string: `"415BA265E2C00859"`. It is parsed with `Long.parseLong(hex, 16)`. A leading `#` is stripped. Case does not matter when reading.
- [measured] Valid range is `0000000000000002` to `7FFFFFFFFFFFFFFF`. The mod generates ids as `Math.abs(random long)`, so the first digit is 0-7. A value above `7FFF...` makes `parseLong` throw; the loader catches that and silently assigns a new random id (and the references to the old id break). `0` and `1` are reserved (`1` is the file itself).
- [measured] One id space covers chapter groups, chapters, quests, tasks, rewards, quest links and reward tables. A duplicate or invalid id is replaced by a random one at load and the file is marked for rewrite. Which of two duplicates keeps the id depends on directory iteration order, so avoid duplicates.
- [measured] Always quote ids. In SNBT an unquoted word that looks numeric (for example `0000000000000001`, or one ending in `d`/`f`/`l`/`b`/`s` after digits) is parsed as a number, not a string.
- [measured] Dependencies reference other objects by their hex id string: `dependencies: ["4F086B3CF27D5C1A", "66D86E1EDEBF542B"]`. The target can be in another chapter. Ids that do not resolve are dropped (`removeInvalidDependencies`). Forward references are fine because all ids are registered before any `readData` runs.
- [measured] `quest_links[].linked_quest` is a string parsed with `Long.parseLong(s, 16)` (no `#`, no tag lookup).
- [measured] **`table_id` in `random`/`choice`/`loot`/`all_table` rewards is different: it is a decimal long, not a hex string** (`table_id: 727499692191347770L`; that equals the table file's `id: "0A18991D9745743A"`). A string value reads as 0 (no table). Convert with `Long.parseLong(hex, 16)`. Confirmed in ATM-9.
- [measured] Objects also accept `tags: ["lower_case_tag"]` (pattern `[a-z0-9_]*`). An id field may be written `"#tag"` and resolves to the first object with that tag. [inferred] Resolution depends on load order (tags are filled in `readData`), so use hex ids in generated files. A tag that is also valid hex (such as `#beef`) is read as that hex id.
- [inferred] Progress is stored by id in the world's team files. If a script regenerates ids on every run, all progress is orphaned. Derive ids deterministically (for example a stable hash of a slug) and keep them stable.

Loading and reloading:

- [measured] `ServerQuestFile.load()` runs at `SERVER_STARTED` and reads `Platform.getConfigFolder()/ftbquests/quests`. In singleplayer the integrated server reads the instance's `config/`.
- [measured] `/ftbquests reload` re-reads the folder and re-syncs every client (`doReload`). It needs permission level 2 or the `ftbquests.editor` permission; a player sender must also be in editing mode (`/ftbquests editing_mode true`). The console works. The mod warns that reload is not meant for live servers.
- [inferred] A restart always works. `load()` also re-reads the world's team files, so reload on a world with live progress may roll back in-memory progress to the last save. Reload only on a test world.
- [measured] The server holds the authoritative copy; at login it sends the whole quest file to the client with `SyncQuestsMessage` (`writeNetDataFull`). Clients (including dedicated-server players) do not need the quest files. Only the server's `config/ftbquests/` matters.
- [measured] On world save the server rewrites all quest files only if its in-memory state is dirty. Dirty is set by in-game edits, by any id fix-up, and by a `version` in `data.snbt` that is not 13 (or a missing `data.snbt`). Rewriting sorts keys, drops comments and normalises formatting. Hand edits made while the server runs can be overwritten by that save. Put `version: 13` in `data.snbt` to avoid a needless rewrite.

## 3. `data.snbt` (file settings)

Minimal working example [inferred, from `BaseQuestFile.readData`]:

```snbt
{
	version: 13
	title: "My Pack"
	default_quest_shape: "circle"
	progression_mode: "flexible"
}
```

| Key | Type / values | Default | Note |
|---|---|---|---|
| `version` | int | 0 | Must be 13 to avoid rewrite [measured] |
| `title`, `icon`, `tags`, `disable_toast` | string, item, list, bool | empty | Shared by every quest object (see section 4 note) |
| `default_reward_team` | bool | false | Rewards are one claim per team when true |
| `default_consume_items` | bool | false | Default for item tasks and chapter `consume_items` |
| `default_autoclaim_rewards` | `"disabled"` `"enabled"` `"no_toast"` `"invisible"` | `disabled` | |
| `default_quest_shape` | `circle diamond gear heart hexagon none octagon pentagon rsquare square` | `circle` in code | `"default"` is read as empty. Shape names are the texture folders in the mod [measured]; an unknown name falls back to the first shape |
| `default_quest_disable_jei` | bool | false | The only persisted JEI flag (see pitfalls) |
| `emergency_items` | list of compounds | empty | Each entry must be a compound `{ id: "minecraft:bread", Count: 1 }`; a plain string reads as empty and is dropped [measured] |
| `emergency_items_cooldown` | int (seconds) | 300 | |
| `drop_loot_crates` | bool | false | |
| `loot_crate_no_drop` | `{ passive: int, monster: int, boss: int }` | 4000 / 600 / 0 | Weights for "no crate drops" |
| `disable_gui` | bool | false | |
| `grid_scale` | double | 0.5 | |
| `pause_game` | bool | false | |
| `lock_message` | string | `""` | |
| `progression_mode` | `"linear"` `"flexible"` | `linear` | |
| `detection_delay` | int | 20 | Range 0-200 in the editor |
| `drop_book_on_death` | bool | false | |
| `show_lock_icons` | bool | true | Missing key means true |
| `hide_excluded_quests` | bool | false | |

## 4. Chapters (`chapters/<name>.snbt`)

Minimal working example [inferred]:

```snbt
{
	id: "1A2B3C4D5E6F7081"
	filename: "start"
	group: ""
	order_index: 0
	title: "Getting Started"
	icon: "minecraft:crafting_table"
	subtitle: ["First steps"]
	quests: [ ]
	quest_links: [ ]
}
```

| Key | Type | Note |
|---|---|---|
| `id` | hex string | Required in practice; a missing id gets a random one |
| `filename` | string | Set it equal to the file name without `.snbt`. `readData` overwrites the loader's file-derived name with this key; a missing key becomes the hex id and the file is renamed on the next save [measured] |
| `group` | hex string or `""` | Chapter group id |
| `order_index` | int | Order within the group |
| `title`, `icon`, `tags`, `disable_toast` | see below | Common to every object |
| `subtitle` | list of strings | |
| `always_invisible` | bool | Hidden chapter; its rewards auto-claim [measured] |
| `default_quest_shape` | shape name or `""` | `""` inherits `data.snbt` |
| `default_quest_size` | **double** | Only read when the tag type is double (`1.5d` or `1.5`). An int such as `2` is ignored [measured: `contains(key, TAG_DOUBLE)`] |
| `default_hide_dependency_lines` | bool | |
| `default_min_width` | int | |
| `progression_mode` | `"default"` `"linear"` `"flexible"` | Omit to inherit |
| `consume_items` | bool | Omit for default |
| `hide_quest_details_until_startable`, `hide_quest_until_deps_visible`, `hide_quest_until_deps_complete` | bool | Chapter defaults for the quest tristates |
| `default_repeatable_quest` | bool | |
| `require_sequential_tasks` | bool | |
| `autofocus_id` | hex string | Quest to focus on open |
| `images` | list of compounds | See below |
| `quests` | list of quest compounds | Section 5 |
| `quest_links` | list of link compounds | See below |

Common object keys (every chapter, group, quest, task, reward, table): `title` (string, rich text), `icon` (item as `"mod:item"` string or `{ id, Count, tag }` compound, or the custom icon item below), `tags` (list of strings), `custom_id` (legacy, appended to tags), `disable_toast` (bool; not on rewards or tables). [measured]

Custom image icon, real example from Create: Astral: `icon: { id: "ftbquests:custom_icon", Count: 1b, tag: { Icon: "createastral:textures/item/logos_binted.png" } }`. [measured, real pack]

Chapter groups (`chapter_groups.snbt`):

```snbt
{
	chapter_groups: [
		{ id: "2084F3F6FB861C5B", title: "Basics" }
		{ id: "22FB35B0FEF1343D", title: "{mypack.group.late}", icon: "minecraft:nether_star" }
	]
}
```

[measured] The real ATM-9 file uses this shape. A group has only the common keys.

Chapter `images` entries [measured, `ChapterImage.readData`]: `image` (icon string, see section 1), `x`, `y`, `width`, `height`, `rotation` (all doubles), `color` (int RGB, default white), `alpha` (int 0-255, default 255), `order` (int draw order), `hover` (list of strings), `click` (string), `dev` (bool, editors only), `corner` (bool), `dependency` (quest id: the image shows after that quest completes). `click` is `scheme:path`: `https://...`, `command:/cmd` (client command), or `#<id>` to open a quest object. Real example:

```snbt
images: [{
	alpha: 150
	height: 5.0d
	image: "gtceu:textures/gui/icon/gregtech_logo.png"
	rotation: 0.0d
	width: 5.0d
	x: 0.1d
	y: 0.6d
}]
```

`quest_links` entries: `{ id: "...", linked_quest: "<quest hex id>", x: -8.5d, y: -7.0d, shape: "...", size: 1.0d }`. Real example confirmed in TheWinterRescue. The link shows an existing quest in another place; the target must exist, or the link is dropped on save. [measured]

## 5. Quests (inside `quests: [...]`)

Minimal working example (one quest, one task, one reward) [inferred; the shapes match real files]:

```snbt
{
	id: "2B3C4D5E6F708192"
	x: 0.0d
	y: 0.0d
	title: "Wood"
	subtitle: "Punch a tree"
	description: [
		"Start with &6wood&r."
		""
		"Then craft a &ltable&r."
	]
	dependencies: ["1111111111111111"]
	tasks: [{
		id: "3C4D5E6F70819203"
		type: "item"
		item: "minecraft:oak_log"
		count: 4
	}]
	rewards: [{
		id: "4D5E6F7081920314"
		type: "xp"
		xp: 10
	}]
}
```

| Key | Type | Default | Note |
|---|---|---|---|
| `id` | hex | | |
| `x`, `y` | double (an int is accepted) | 0 | Grid position, in quest-size units |
| `shape` | shape name | inherit chapter, then file | `"default"` reads as empty |
| `size` | double | 0 = chapter `default_quest_size` | |
| `icon_scale` | **double** | 1 | Only read when typed double [measured] |
| `title` | string | first task's title | |
| `subtitle` | string | | |
| `description` | list of strings | | One line each |
| `guide_page` | string | | Opened through the `guide` click scheme [inferred] |
| `dependencies` | list of hex strings | none | |
| `dependency_requirement` | `all_completed` `one_completed` `all_started` `one_started` | `all_completed` | |
| `min_required_dependencies` | int | 0 | Written with a `(byte)` cast by the mod, so values above 127 wrap when saved [measured] |
| `max_completable_dependents` | int | 0 | Mutually exclusive branches: once N dependents are completed the rest are excluded [measured] |
| `hide_dependency_lines` | bool tristate | chapter default | Omit for default. Same for every tristate below |
| `hide_dependent_lines` | bool | false | |
| `hide_until_deps_visible` | tristate | chapter default | Older files use `hide` for this [measured] |
| `hide_until_deps_complete` | tristate | chapter default | |
| `hide_text_until_complete` | tristate | | |
| `hide_details_until_startable` | tristate | | |
| `hide_lock_icon` | bool | false | |
| `invisible` | bool | false | Hidden until completed |
| `invisible_until_tasks` | int | 0 | With `invisible`: becomes visible after this many tasks complete |
| `optional` | bool | false | Does not block progression |
| `can_repeat` | tristate | chapter `default_repeatable_quest` | |
| `repeat_cooldown` | int (seconds) | 0 | |
| `min_width` | int | 0 | |
| `require_sequential_tasks` | tristate | chapter default | |
| `progression_mode` | `"default"` `"linear"` `"flexible"` | default | |
| `ignore_reward_blocking` | bool | false | |
| `tasks` | list of task compounds | | |
| `rewards` | list of reward compounds | | |

- [measured] Quest-level `disable_jei` is a config screen field but is **not written or read** in `Quest.writeData`/`readData` on this version. Do not expect it to persist; use `default_quest_disable_jei` in `data.snbt`.
- [measured] A "tristate" key is a boolean: absent = inherit default, `true` or `false` = forced. Do not write `"default"`.
- [measured] A quest with `dependencies: []` is always visible; with dependencies it is visible when any dependency is visible, unless `hide_until_deps_complete` or `hide_until_deps_visible` resolve true.
- [unverified] Behaviour of a quest with zero tasks (whether it completes immediately) was not checked.

### Task compounds

Every task: `id` (hex), `type` (string, `"item"` if missing), optional `title`, `icon`, `tags`, `disable_toast`, `optional_task` (bool). [measured]

An unknown `type` loads as a custom task titled `Unknown type: <type>` and keeps no data, so a later in-game save loses its fields. [measured] Types from other mods are written `modid:type`; FTB Quests types are bare.

| `type` | Keys (type, default) | Real file seen |
|---|---|---|
| `item` | `item` (string id or `{ id, Count, tag }`; absent matches any item), `count` (long, 1), `consume_items` (bool), `only_from_crafting` (bool), `match_nbt` (bool), `weak_nbt_match` (bool), `task_screen_only` (bool) | yes |
| `checkmark` | none | yes |
| `kill` | `entity` (plain entity id, default `minecraft:zombie`), `value` (long, 100) | yes (`value: 5L`) |
| `advancement` | `advancement` (id), `criterion` (string, `""` = whole advancement) | yes |
| `dimension` | `dimension` (id, such as `minecraft:the_nether`) | yes |
| `biome` | `biome` (id, or `#namespace:tag`) | no |
| `structure` | `structure` (id, or `#namespace:tag`) | no |
| `location` | `dimension`, `ignore_dimension` (bool), `position` (`[I; x, y, z]`), `size` (`[I; w, h, d]`) | no |
| `stat` | `stat` (custom stat id, such as `minecraft:deaths`), `value` (int) | yes |
| `observation` | `observe_type` (int 0-6: block, block_tag, block_state, block_entity, block_entity_type, entity_type, entity_type_tag), `to_observe` (string), `timer` (long) | yes (`observe_type: 0`, `timer: 0L`) |
| `fluid` | `fluid` (id), `amount` (long, one bucket by default), `nbt` (compound) | no |
| `xp` | `value` (long, 1), `points` (bool: points vs levels) | no |
| `gamestage` | `stage` (string; needs a stage provider such as KubeJS or GameStages) | no |
| `forge_energy` | `value` (long, min 1), `max_input` (long) | no |
| `custom` | no persisted keys beyond the common ones | no |

Notes:
- [measured] Tag matching for items: this version has no built-in tag task. It matches an item filter stack through adapters from FTB Filter System or Item Filters (FTB Quests 2001.4.x registers them via FTB XMod Compat). Both are written as the `item` compound:
  - FTB Filter System: `item: { Count: 1, id: "ftbfiltersystem:smart_filter", tag: { "ftbfiltersystem:filter": "ftbfiltersystem:item_tag(minecraft:planks)" } }`. Real examples use `ftbfiltersystem:item_tag(gtceu:circuits/iv)` and `or(item(a:b)item(c:d))`.
  - Item Filters (used by ATM-9): `item: { Count: 1, id: "itemfilters:tag", tag: { value: "forge:ingots/bronze" } }`.
  - The filter item's mod must be installed on the server; without it the stack is a plain missing item and matches nothing useful. [inferred]
- [measured] NBT matching: with `match_nbt` absent, the item's NBT is compared only if the item is in item tag `ftbquests:match_nbt` (or `itemfilters:check_nbt`). `match_nbt: true` forces it, `false` disables it. `weak_nbt_match: true` ignores extra NBT on the checked item.
- [measured] `consume_items` unset uses the chapter value, then `data.snbt` `default_consume_items`. When consuming, the player clicks the task to submit items.
- [measured] Compound items need the item id under `id` and the count under `Count`. The stack count in the compound is ignored for item tasks; use `count`. For `item` rewards, `count` wins, and if it is 0 the stack's `Count` is used.
- [unverified] `observation.timer` units (assumed ticks), the exact custom-task script hook (KubeJS through XMod Compat), and fluid `amount` units (assumed millibuckets on Forge via Architectury `bucketAmount()`).

### Reward compounds

Every reward: `id`, `type` (`"item"` if missing), optional `title`, `icon`, `tags`, `team_reward` (bool tristate), `auto` (`"default"` `"disabled"` `"enabled"` `"no_toast"` `"invisible"`), `exclude_from_claim_all` (bool), `ignore_reward_blocking` (bool). [measured]

| `type` | Keys | Real file seen |
|---|---|---|
| `item` | `item` (as for tasks), `count` (int), `random_bonus` (int: adds 0..N random), `only_one` (bool) | yes |
| `xp` | `xp` (int points) | yes |
| `xp_levels` | `xp_levels` (int) | no |
| `command` | `command` (string), `elevate_perms` (bool), `silent` (bool) | yes |
| `random` | `table_id` (decimal long) | yes |
| `choice` | `table_id` | no |
| `loot` | `table_id` | yes |
| `all_table` | `table_id` | no |
| `toast` | `description` (string) | no |
| `advancement` | `advancement` (id), `criterion` | no |
| `gamestage` | `stage` (string), `remove` (bool) | no |
| `custom` | no persisted keys beyond the common ones | no |

- [measured] `random` picks one weighted entry on claim; `choice` lets the player pick one entry; `loot` and `all_table` are the other table-backed variants (`all_table` extends `loot`). The exact difference between `loot` and `random` on claim was not traced. [unverified]
- [measured] `random`, `choice`, `loot` and `all_table` rewards default `exclude_from_claim_all` to true. Real files set it explicitly.
- [measured] Command placeholders are `{p}` (player name), `{x}` `{y}` `{z}`, `{chapter}` and `{quest}` (hex ids), `{team}` (team name), `{team_id}` (short id), `{long_team_id}` (UUID), `{member_count}`, `{online_member_count}`. Selectors such as `@p` also work. The default command is `/say Hi, @p!`. A real example: `command: "/playsound minecraft:ui.toast.challenge_complete master @s ~ ~ ~ 1"`, `elevate_perms: true`, `silent: true`, `auto: "invisible"`.
- [measured] After substituting placeholders the command goes through `String.format`. A literal `%` in the command will throw or misformat; write `%%` for a percent sign. [inferred for the `%%` fix]
- [measured] `elevate_perms: true` runs the command at permission level 2 as the player. `silent: true` suppresses command output.

### Reward tables (`reward_tables/<name>.snbt`)

Minimal working example (id `1B2C3D4E5F607182` = `1958007344816222594`) [inferred; matches the real ATM-9 table files]:

```snbt
{
	id: "1B2C3D4E5F607182"
	order_index: 0
	title: "Starter Bag"
	icon: "minecraft:bundle"
	loot_size: 1
	rewards: [
		{ item: "minecraft:bread", count: 4, random_bonus: 2, weight: 10.0f }
		{ item: "minecraft:apple", weight: 5.0f }
		{ type: "xp", xp: 20, weight: 1.0f }
	]
}
```

A quest reward that uses it: `{ id: "...", type: "random", table_id: 1958007344816222594L }`.

Table keys [measured, `RewardTable.readData`]: `id`, `order_index`, `title`, `icon`, `loot_size` (int, how many entries per roll), `empty_weight` (float, chance of nothing), `use_title` (bool), `hide_tooltip` (bool), `rewards` (list), `loot_crate` (compound: `string_id`, `item_name`, `color` int, `glow` bool, `drops: { passive, monster, boss }`), `loot_table_id` (string; written by the mod, purpose not traced). Each table entry is a reward compound without `id`: `type` is omitted for items, `weight` is a float (default `1.0`). A table entry needs no quest.

## 6. Teams

- [measured] Progress is stored per FTB Teams team id (`TeamData`, files in `<world>/ftbquests/`). A solo player has a player team; a party team shares one progress record. All members of the team see and contribute to the same quest state.
- [measured] Joining a party merges the player's own progress into the party; leaving gives the player their old progress back, but rewards already claimed stay claimed (`ServerQuestFile.playerChangedTeam`). A new party copies the creator's player-team progress (`teamCreated`).
- [measured] Reward claims: when a reward is a team reward (`team_reward: true`, or unset with `default_reward_team: true`) the claim key uses a nil UUID, so the team can claim it once. Otherwise each member claims it separately. Auto-claim for a team reward goes to the submitting player only; for a personal reward it goes to every online member.
- [measured] Other flags: `exclude_from_claim_all` (leave the reward out of the "claim all" button), chapter `always_invisible`, and quest `max_completable_dependents` (mutually exclusive branches). [inferred] `ignore_reward_blocking` on rewards and quests exempts them from the `/ftbquests block_rewards` command.
- [unverified] FTB Teams 2001.3.2 internals were not read; the team behaviour above comes only from how FTB Quests calls the FTB Teams API.

## 7. Pitfalls

1. [measured] **Quote every id and every string containing `:`, spaces or other symbols.** The parser reads an unquoted word as a number if it looks like one, so an unquoted `id: 0000000000000010` becomes an int and an id such as `1234D` becomes a double. Keys with a colon need quotes too (`"ftbfiltersystem:filter": "..."`).
2. [measured] **Numeric types.** `0.5` and `0.5d` are doubles, `5L` is a long, `5.0f` a float, `5` an int, `1b` a byte; a plain `1` int is accepted wherever the code calls `getDouble`/`getLong`/`getInt`. Exceptions that need a real double: chapter `default_quest_size` and quest `icon_scale`. `true`/`false` are booleans.
3. [measured] **Lists must have one element type.** `[1, 2.0]` is a parse error. `[ ]` is fine.
4. [measured] Whole-line comments starting with `//` or `#` are ignored (`SNBTParser`). Trailing comments on a code line are not. Commas between entries are optional; newlines separate them.
5. [measured] A file that fails to parse is logged (`Failed to read <path>`) and skipped silently. A broken `data.snbt` means defaults plus a rewrite on the next save; a broken chapter file means that chapter does not load.
6. [inferred] **Encoding.** Files are read as UTF-8. Write UTF-8 without a BOM: a BOM would be read as part of the first token and the file would fail. Windows PowerShell 5 `Out-File -Encoding utf8` adds a BOM; PowerShell 7 and .NET `UTF8Encoding($false)` do not.
7. [measured] No try/catch around per-object `readData` in `readDataFull`. Bad values that throw inside `readData` (an invalid resource location such as `Minecraft:Zombie` or one with spaces in `kill.entity`/`advancement`/`stat`/`dimension`, `observe_type` outside 0-6, a non-hex `linked_quest`) can abort loading of the whole quest file. [inferred] Validate resource locations (lowercase, `[a-z0-9_.-]`, one colon) in the generator.
8. [measured] Reward `table_id` is a decimal long, not the hex id (section 2). A hex string silently produces a reward with no table.
9. [measured] Missing item ids (mod not installed) load as a "missing item" placeholder instead of failing; the original stack is kept in the file.
10. [measured] `Count` in an item compound is read as an int, so `Count: 1` works (the vanilla byte form `1b` also works).
11. [measured] Keep `filename` equal to the chapter file's name (section 4). Renaming a file without updating `filename` makes the mod rename it on the next save.
12. [measured] Mod-written files use tab indentation and sorted keys; the order of keys in a hand-written file does not matter.
13. [inferred] Hand-written ids should be generated once and committed. Ids in the pack's git repo are the only link between the quest definition and the players' saved progress.

## 8. Cross-check against real packs

All five repositories ship `config/ftbquests/quests/` with `version: 13` in `data.snbt`, which matches `BaseQuestFile.VERSION = 13`. [measured] I did not verify the exact FTB Quests build each pack was last saved with. [unverified]

| What was cross-checked | Where |
|---|---|
| `data.snbt` keys, `grid_scale: 0.5d`, `loot_crate_no_drop`, custom icon compound | ATM-9, Create: Astral |
| chapter keys (`filename`, `group`, `order_index`, `images`, `quest_links`, `default_quest_shape`), quest keys (`dependencies`, `size: 1.5d`, `shape`, `disable_toast`), `checkmark`/`item`/`dimension`/`advancement` tasks, `xp`/`random`/`loot` rewards, `{key}` titles and `{image:...}` lines | ATM-9 |
| `table_id: 727499692191347770L` = hex id `0A18991D9745743A` of `reward_tables/ae2_basic_rewards.snbt`; reward table entry shape (`weight: 5.0f`, `random_bonus`, enchanted-book compound) | ATM-9 |
| `kill` (`value: 5L`), `itemfilters:tag` item compound | ATM-9 |
| `ftbfiltersystem:smart_filter` with `ftbfiltersystem:item_tag(...)` and `or(...)` | TerraFirmaGreg Modpack-Modern |
| `stat`, `observation` (`observe_type: 0`, `timer: 0L`), `quest_links`, raw-JSON lines with `clickEvent` | TheWinterRescue |
| `command` reward (`auto: "invisible"`, `elevate_perms`, `silent`), raw-JSON text | GregTech-Odyssey |

## Sources

Mod and library source (the version pin was read from each repo's `gradle.properties`: `mod_version=2001.4.22`, `mod_version=2001.2.13`):

- FTB Quests, branch `1.20.1/main`, commit `a74ee04bf80e7fba2c8475112a07ace4a4abd0a6`: <https://github.com/FTBTeam/FTB-Quests/tree/a74ee04bf80e7fba2c8475112a07ace4a4abd0a6>. Files read: `common/src/main/java/dev/ftb/mods/ftbquests/quest/` (`BaseQuestFile`, `QuestObjectBase`, `QuestObject`, `Chapter`, `ChapterGroup`, `ChapterImage`, `Quest`, `QuestLink`, `ServerQuestFile`, `TeamData`, `QuestKey`, `ProgressionMode`, `DependencyRequirement`, `loot/RewardTable`, `loot/LootCrate`, `task/*`, `reward/*`), `util/NBTUtils`, `util/TextUtils`, `item/MissingItem`, `command/FTBQuestsCommands`, `FTBQuestsEventHandler`, `net/SyncQuestsMessage`, `integration/item_filtering/ItemMatchingSystem`, `forge/.../FTBQuestsForge`.
- FTB Library, branch `1.20.1/main`, commit `a5e77c17763c56b1fda75a11e24849f9fee92fb1`: <https://github.com/FTBTeam/FTB-Library/tree/a5e77c17763c56b1fda75a11e24849f9fee92fb1>. Files read: `snbt/SNBT`, `snbt/SNBTParser`, `snbt/SNBTUtils`, `util/TextComponentParser`, `util/client/ClientTextComponentUtils`, `util/client/ImageComponent`, `util/client/ClientUtils`, `util/StringUtils`, `icon/Icon`, `config/Tristate`.
- FTB Filter System, branch `1.20.1/main`, commit `50367556334ea0cc5c326e2bbebdc17d6bdca4a0`: <https://github.com/FTBTeam/FTB-Filter-System/tree/50367556334ea0cc5c326e2bbebdc17d6bdca4a0> (`SmartFilterItem`, `ItemTagFilter`, README).

Real packs (files read through the GitHub API on 2026-12-12; commit is the latest at read time):

- AllTheMods/ATM-9, branch `main`, `255ca23b91cebbb57130074e0bf7b86c266ac2a6`: <https://github.com/AllTheMods/ATM-9/tree/255ca23b91cebbb57130074e0bf7b86c266ac2a6/config/ftbquests/quests>
- TerraFirmaGreg-Team/Modpack-Modern, `06c3f4bcd969a18028d02f28ab516d3a9fbe0b00`: <https://github.com/TerraFirmaGreg-Team/Modpack-Modern/tree/06c3f4bcd969a18028d02f28ab516d3a9fbe0b00/config/ftbquests/quests> (lang under `kubejs/assets/tfg/lang/`)
- TeamMoegMC/TheWinterRescue, `9815b3045a5ba76aa27f6bb3916c1622a4a26f69`: <https://github.com/TeamMoegMC/TheWinterRescue/tree/9815b3045a5ba76aa27f6bb3916c1622a4a26f69/config/ftbquests/quests>
- GregTech-Odyssey/GregTech-Odyssey, `bbd00a8187b0922cccb82b4bf1b86bed5e249fdc`: <https://github.com/GregTech-Odyssey/GregTech-Odyssey/tree/bbd00a8187b0922cccb82b4bf1b86bed5e249fdc/config/ftbquests/quests>
- Laskyyy/Create-Astral, branch `Astral-Experimental`, `42e9155ced8e9aae97b3ce922c574e9036c4b41f`: <https://github.com/Laskyyy/Create-Astral/tree/42e9155ced8e9aae97b3ce922c574e9036c4b41f/config/ftbquests/quests>

Not read: FTB Teams source (2001.3.2), KubeJS and FTB XMod Compat (custom task and reward hooks), FTB Quests wiki.
