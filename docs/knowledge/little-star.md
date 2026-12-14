> **Summary.** The little star, Littlestar in English and Estrelinha in Portuguese: her story, her voice (typed text with a synthesized chime "blip" voice) and the gold star sticker album of every original event and cozy deed. The base is built (section 4, how to add a sticker); the client test and the remaining D-241 choices are open. Research map: [2026-12-13-little-star-album-voice.md](research/notes/2026-12-13-little-star-album-voice.md).

# The little star (study, 2026-12-13)

## 1. Who she is

A star fell during the first Star Shower over the island and decided to stay. She cannot do much, but she notices everything: she is the island's memory. That gives her two jobs, and both read systems the pack already has:

1. **Voice.** Every line the pack itself says (Almanac, event calls, birthday, act calls, tips) is her talking, with her face glyph (`U+E002`, font `starcrumbs:hud`) and her voice.
2. **Memory.** She keeps a sticker album of the moments the island lived. A sticker is a moment she saw, never a chore she set.

Tone: small, warm, a bit sleepy by day and bright at night; she speaks in short lines (one breath, at most ~60 characters per line), never gives orders, and gets excited about the sky.

Story beats she owns (no new system, only her lines): she arrives in the first Star Shower (Act 1); she is scared of the Iron Tide; she naps through the day; she gets quiet on the new moon (Convergence: "something old is listening"); she flies with the comet; at the Last Gate she says the only line that cannot be skipped.

## 2. The album

### Principles (from the research)
| # | Principle | Why |
|---|---|---|
| P1 | ~36 stickers in 5 themed pages of 6–8, plus 3 secret slots | Stardew bundles and Pokédex: themed and finite; BotW's 900 is fatigue |
| P2 | Nothing missable: seasonal and moon deeds come back | Stardew festivals return yearly; missable collectibles are the top complaint |
| P3 | A deed counts once; no grind counts (no "kill 250") | Bestiary and quests already count grind; the album is for moments |
| P4 | Every empty slot is a silhouette with a one-line hint in her voice | Pokédex "seen", A Short Hike hints that lead somewhere |
| P5 | Rewards are cosmetic and social, never power | Celeste and AC: pride works when the deed is fun; Sticker Star shows never spend stickers |
| P6 | Team album, each sticker credits who earned it and the day | Co-op pillar; the chronicle already stores "day and who" |
| P7 | The tracker must never lie | Cult of the Lamb's buggy tracker; one source of truth per sticker |

### Album vs chronicle vs quests (one home per fact)
- **Quests** count progress (acts, bestiary tiers, kitchen tools).
- **Chronicle** (`act6_end.js`, 19 milestones) tells the story of the climb.
- **Album** keeps moments: events, seasons, together, secrets. It does not copy a chronicle milestone; where both touch (Last Gate), the album sticker is about the moment (the fireworks with friends), not the kill.

### Pages and stickers
"Trigger" is what the game already knows; **new** means a small hook is needed. Art: 16×16 sticker in the hud-font style; several already exist (sun, snowman, rain, storm, coin, pennant, star, star face).

**Page 1: Sky & Stars** (the moon calendar)
| Sticker | Deed | Trigger |
|---|---|---|
| A wish caught | Pick up your first fallen star | **new**: first `starcrumbs:fallen_star` in inventory (`act1_starfall.js`) |
| The Star Shower | Stay outside under a whole Star Shower | **new**: online and under open sky from start to end of `#shower` |
| Slime Moon | See the King Slime crowned | stage `act3_slime_king` |
| Iron Tide | Ride an Iron Tide (32 melts) | stage `act2_tide_rider` |
| The new moon listens | Claim an Arcane Convergence | stage `arcane_convergence` claim (`act4_convergence.js:127`) |
| Comet Night | Bring down a comet | stage `act5_comet_slain` |
| A whole moon | See all 8 moon phases on the island | **new**: per-team bitmask of phases seen at midnight |

**Page 2: Seasons & Festivals**
| Sticker | Deed | Trigger |
|---|---|---|
| Spring Picnic / Summer Barbecue / Harvest Supper / Winter Feast | Hold each festival (4 stickers) | `persistentData.almanac.festivals` (`seasons_almanac.js:128`) |
| A year of feasts | All four festivals in one in-game year | **new**: same data, one serial |
| Summer Rush | Claim a Summer Rush | `act2RushClaims` |
| Before the Frost | Be ready before the frost | stage `act2_frost` |
| Happy birthday, island | Celebrate an island birthday | `islandBirth` (`island_birthday.js:27`) |

**Page 3: The Island** (cozy life)
| Sticker | Deed | Trigger |
|---|---|---|
| First supper | Cook a meal in the cooking pot | existing kitchen quest completion |
| A full pantry | One crop from each season harvested | **new**: per-team set of seasonal crops broken mature |
| Line in the water | Catch a fish | existing fishing quest completion |
| Market day | Finish a first Island Contract | Market contract quest completion |
| Ember awake | Wake the blazes | stage `blaze` |
| Storm gold | Gold from a lightning storm | stage `coop_storm_night` |

**Page 4: Together**
| Sticker | Deed | Trigger |
|---|---|---|
| A guest | Visit a friend's island | stage `coop_visitor` |
| A host | Receive a guest | stage `coop_host` |
| Tide watch | Hold an Iron Tide together | stage `coop_tide_watch` |
| Forge party | Win the Ancient Forge with friends near | stage `coop_forge_party` |
| The Long Burn | Keep the reactor 10 minutes | stage `reactor_stable` |
| Fellowship | Close the Last Gate as a party | stage `fellowship` |

**Page 5: Legends** (optional feats only)
| Sticker | Deed | Trigger |
|---|---|---|
| Rematch | Rekindle Ignis or rematch the Monstrosity | dungeon quest completion |
| Forge board | Any Ancient Forge win | `act5ForgeBoard` |
| Ascended | Reach Ascension tier 1 / 4 (2 stickers) | stages `ascended_1`, `ascended_4` |
| Mythic | Crown a mythic legend | stage `legend_mythic` |
| The monument | Raise the monument | `raiseMonument` (`act6_postgame.js:143`) |

**Secret slots** (shown only as "?" with a riddle; the quiet moon phases 3, 5, 6 have no event, so secrets live there)
| Sticker | Deed | Riddle (her voice) |
|---|---|---|
| Her name | Rename a fallen star "Estrelinha" / "Little Star" in an anvil; she answers | "Do I have a name?" |
| Stargazer | Look straight up for 10 s at midnight on a quiet moon (3, 5 or 6) | "Some nights nothing happens. Look anyway." |
| After the rain | Be outside when a rain ends by day (Botania draws the rainbow) | "The sky says sorry after crying." |

Count: 7 + 8 + 6 + 6 + 6 + 3 = 36.

### Rewards (cosmetic only)
| At | Reward |
|---|---|
| Each sticker | Toast with the sticker art and her line; `★ N` next to the coin on the HUD ticks up (with the coin-pop animation from the ideas) |
| 9 | Her face replaces the plain star on the HUD counter |
| 18 | The festival pennant gets a star once held (already in the ideas) |
| 27 | A "star lamp" decorative block for the island (glows, chimes softly at night) |
| 36 | She draws a constellation of the team's initials in the island sky for a night, and the album cover turns gold; the credits roll gets a line per team member with their sticker count |
| Secrets | Each gives a new line of hers; all three give her sleepy face variant |

## 3. The voice

### How it sounds
A small celesta/music-box "tin" synthesized by us (no samples to license), not a human voice: she is a star. Design taken from Celeste and Animalese:

- **Bank:** 4 syllables per mood (soft vowel-like timbres "ti", "na", "lu", "pi") of 40–60 ms, plus one closing syllable per mood. Moods for phase 1: `happy` and `sleepy`; `excited` later.
- **Pitch is musical, not random:** each line picks notes from a pentatonic scale (never off-key, sounds like humming); the note changes per word with a short glide (Springbound), not per letter. A `?` ends one step up; a `!` uses the emphasis syllable.
- **Rhythm:** a blip every second letter, skipping spaces and punctuation; never the same syllable twice in a row; pause 4 ticks on `,` and 8 on `.!?` (only at word end); text reveals ~1.5 characters per tick; a closing syllable when the line ends.
- **Accessibility (Animal Crossing precedent):** sounds in the `voice` category, so the Voice/Speech slider is her volume; a client toggle `full` / `simple` (one tick per word) / `off`; clicking or sneaking shows the whole line at once; only the Last Gate line refuses to skip.

The `.ogg` files are generated by a script in `tools/` (additive sine partials with a fast attack and a short decay, then a formant filter per vowel) so they can be regenerated and tuned; the generator and its parameters are the source, the `.ogg` files are build output committed as assets.

### Where it shows
A speech bubble under the sky window (top left), her face, the text typing out with the voice, gone 3 s after the line ends. When the line is done, the full line goes to chat as a record (face glyph + text), so nothing is lost. Title cards for events stay; she adds the subtitle line.

### How it is built
| Part | Where | Notes |
|---|---|---|
| `star.say(player, key, args, mood)` | new `kubejs/server_scripts/little_star.js` | The one helper; sends `player.sendData('starcrumbs_star', {key, args, mood})`; lines stay translation keys in `tools/strings.d` |
| Typing and voice | new `kubejs/client_scripts/little_star.js` | Queue per line; `ClientEvents.tick` reveals text, plays blips locally (no packet per character), writes the chat record at the end |
| Sounds | `kubejs/assets/starcrumbs/sounds.json` + `sounds/star/*.ogg` | One event per syllable, category `voice` |
| Migration | `almanacAnnounce`, `l14Announce`, `celebrate`, `broadcast`, inline `tell` lines | Move to `star.say` in batches; system lines (errors, admin) stay plain |

## 4. How the album is built (base, 2026-12-13)

Built as the base of S0–S2; nothing below is seen in a client yet [unverified in game; the server loads every script with no error, measured].

- **One source:** [tools/album/album.jsonc](../../tools/album/album.jsonc) holds pages, the 36 stickers (key, page, icon, trigger, en/pt title, hint, line), her album lines and the milestones. `tools/album/album.ps1` validates it and, from `pwsh tools/build-quests.ps1`, generates the `album` chapter (order 0, right after Welcome at -1), the lang keys and `kubejs/server_scripts/little_star/album_data.js`.
- **Since P13 (2026-12-13):** the album holds 50 stickers on 8 pages; P13 added "The Wilds" and "The Archipelago" pages and two Together stickers (D-281, L29 in [integration-review.md](integration-review.md)). The 18 and 27 reward thresholds are unchanged; the gold cover and the constellation now come at the full album (50, `album().total`), and islands that had it gold keep it.
- **D-305 (2026-12-13):** 51 stickers; "A New Colour" (`cross_pollinated`, The Island page, 7 of 8) for the first Serene Shrubbery hybrid flower in the inventory, awarded in `little_star/album.js`.
- **D-393 (2026-12-13):** 53 stickers; "Where the Light Points" (`lighthouse_lit`, a trip from a Wilds lighthouse) and "The Far Shore" (`wilds_far_shore`, 2500 blocks out) on The Archipelago page (6 of 8), from `lighthouses.js` ([hub-wilds.md](hub-wilds.md#lighthouses-d-390-to-d-393)).
- **Q4 (2026-12-14, D-440 to D-444):** 75 stickers on 11 pages. Three boss pages after Legends ("Boss Fights", "Bigger Fights", "The Biggest") hold one sticker per boss, in act order, and the Boss Hunter; each sticker line is her reaction to that boss's first kill, so a boss gets no second line of hers. The Sculptor's is a `script` trigger in `creatures_bosses.js` when he arrives. One quest may earn several stickers (a trial page earns its boss and "Uninvited Guests"). The 18 and 27 thresholds are unchanged; the gold cover now comes at 75. Roster: [hub-bestiary.md](hub-bestiary.md#boss-roster-q4).
- **Q2 (2026-12-14, D-475, D-476):** 80 stickers on 12 pages. Page "Songs & Wishes" after The Archipelago: A Wish on the Water and Wishing Together ([Wish Night](jukebox.md), `wish_night.js`), First Song, Dance Party and A Full Record Box (the Magic Jukebox, `jukebox.js`); all script triggers. Wish Night takes moon phase 3, so the Stargazer secret now waits for phases 5 and 6. The gold cover comes at 80.
- **Triggers:** `stage` (swept every 5 s and on login), `quest`/`quests` (`FTBQuestsEvents.completed`), or `script` (a one-line `global.littleStar.album.award(player, key)` where the deed happens: birthday, Forge Board win, monument, fallen star in the inventory, a fallen star renamed Littlestar/Estrelinha, all eight moon phases at midnight).
- **State:** `server.persistentData.littleStar.album[island][key] = {day, who}`, one album per Skyblock Builder island. `award` is idempotent: it records, gives stage `album_<key>` to the island members online (the sweep gives it to those who were away), and has her say the sticker line with the sticker chime. The quest book shows the sticker by a `gamestage` task on that stage, not a custom task.
- **The page:** chapter `images[]` per page: paper card, ribbon with the page icon, a dashed slot (purple "?" for secrets) with her hint on hover, and the gold star sticker with `dependency` on its quest. Art: `tools/art/album_art.py`, run on rotom.
- **Her voice:** `global.littleStar.say(player, langKey, args, opts)` (`little_star/core.js`) sends `starcrumbs_star` data; `kubejs/client_scripts/little_star.js` types it in a cream bubble under the sky window with her face and name tab, plays `ti/na/lu/pi` blips on a pentatonic walk (Voice slider), pauses on punctuation, skips on sneak, then keeps the line in chat. Sounds: `tools/sound/build.sh` on rotom (stdlib synthesis + sox).
- **HUD:** `sky_hud.js` shows the album count under the coin, with her face once it reaches 9.
- **Admin:** `/littlestar list`, and at op level `award <key>`, `say <langKey>`, `hello`, `reset` (test only).

**To add a sticker** (new event, festival, secret or cozy deed): add one entry to `album.jsonc` (a page has at most 8), add its trigger (a stage, quest keys, or a `script` trigger with one `award` call in the script that runs the deed), run `pwsh tools/build-quests.ps1`, then `packwiz refresh`. A new page needs an entry in `pages`; the layout places it.

## 5. Plan if approved (planned work, IDs LS-n)

| Phase | Tasks | Gate |
|---|---|---|
| S0 spike | LS-1 client `sendData` → client tick → local `playSound` with a vanilla sound; LS-2 client-side HUD text (Painter or a client render event); LS-3 `customTask` check reading server data | All three seen working in a client (Prism); otherwise fall back to actionbar typing |
| S1 voice | LS-4 sound generator + 10 `.ogg`; LS-5 `sounds.json`; LS-6 `star.say` server + client typing; LS-7 settings toggle; LS-8 migrate Almanac, birthday and event calls | kitsuneislife listens to her and approves the voice |
| S2 album engine | LS-9 `album.award` + data; LS-10 HUD `★ N`; LS-11 album chapter generator with page 1 | Page 1 earns stickers in a client |
| S3 all pages | LS-12 new hooks (fallen star, whole shower, moon phases, year of feasts, pantry); LS-13 the 36 sticker arts; LS-14 pages 2–5 and secrets | Every sticker awardable by `/star album test` and by real play in the smoke test |
| S4 rewards | LS-15 milestone rewards (face, pennant, star lamp, constellation, credits line) | Playtest |

## 6. Risks
- Client-side KubeJS sound and HUD drawing are [unverified]; S0 decides the approach before any art.
- Typing text on a busy screen can annoy: keep lines short, the bubble small, and the toggle easy to find.
- Team album with offline members: the award must land on the island, not on the online players.
- Translating lines: English and Portuguese lengths differ; the 60-character cap applies to both.

## 7. Decisions (D-241)
1. Names: decided by kitsuneislife, "Littlestar" (one word) and "Estrelinha".
2. The Legends page stays (36 stickers) [taken from the study, kitsuneislife may still drop it].
3. The voice stays synthesized: `/littlestar voice full|simple|off` lets each player tone it down.
4. The star lamp is a real block (`kubejs/startup_scripts/little_star_blocks.js`), given at 27 stickers.
5. The album cover is a sticker booster pack: pink while the album fills, gold foil once complete (kitsuneislife, 2026-12-13). Art is mirrored on its axis and checked pixel by pixel; the pack star is drawn by hand so its legs spread outward.

## 8. Littlestar as a companion (planned 2026-12-13, IDs LS-20+)

kitsuneislife asked for her to walk with the player through the whole pack: onboarding, tutorial, acts, quests, events, help, finale. Map of the touchpoints: [research note](research/notes/2026-12-13-little-star-album-voice.md) plus the inventory below. Rules: she speaks through `global.littleStar.say` only; one fact has one home (quest text keeps the detail, she gives the warm nudge); she speaks only at key moments (see "When she speaks" below); everything works the same for a team.

| Lote | What she does | Where |
|---|---|---|
| E onboarding (LS-20..23) | Greets on first join at the hub (before the island), points at the quest book and "Claim an island"; on the island: a 4-step first-day tour (quests, cobble loop, first night, the sky window and "something stirs"); a hello to a friend who joins an island | `little_star/onboarding.js`, `tools/strings.d/littlestar_onboarding.jsonc` |
| F journey (LS-24..27) | A line when each act gate quest completes (act ends, next begins), on chapter finals, on the Last Gate and in the credits roll (her goodbye, then the team's sticker counts); postgame Ascension lines | `little_star/journey.js`, `act6_end.js` credits only, `tools/strings.d/littlestar_journey.jsonc` |
| G guide (LS-28..31) | "Ask Littlestar": use a fallen star (right-click air) or `/littlestar ask` and she answers from context: the next open quest of the current act, tonight's sky event, the album count; gentle hints after long stalls in an act; a comfort line with a tip on the first deaths | `little_star/guide.js`, `tools/strings.d/littlestar_guide.jsonc` |

### As built (2026-12-13)
All three lotes are merged; the server loads all 45 scripts clean [measured]. Nothing has run with a player [unverified].
- **Onboarding** (`onboarding.js`): a hub greeting 5 s after the first login, then a pointer at the hub waystone (`hub.waystone`; `commons.js` says `hub.off` when the player touches it or after 2 minutes, D-322); two first-day tips (cobble, dusk) at least 10 quiet minutes apart; a line when the island is claimed; a hello when someone moves into an island; and, on the player's first island by any route, the quest book in hotbar slot 1 with the line `island.quest_book` (once per player, D-350). `/littlestar tour reset` (op). Players who already saw the old hello skip it all.
- **Journey** (`journey.js`): one line per act gate, the Key, the Fellowship, the walk home, the victory and the Ascension summit (tier IV). Each beat plays once per island. Quest ids come from the generated `quest_ids.js`. In the credits she says goodbye, the last line sleepy, then each member's own sticker count (`rewards.memberCounts`).
- **Guide** (`guide.js`): "ask her" by right-clicking a fallen star or with `/littlestar ask`. She names the next open quest by its title, then says tonight's event if the island knows it, else the album count. The client translates `{lang.key}` arguments, behind the flag `global.littleStar.keyArgs`.
  - A stall hint comes after 3 in-game days without progress in an act, at a calm moment, at most once per hint.
  - On deaths 1–3 she says one line: a tip if one fits, else comfort. `/littlestar guide reset` (op).
  - A void fall in the overworld or the End is no death since D-330 (Forgiving Void and `void_rescue.js`): the first one gets the edge tip once the player lands, and counts as that tip told (`global.littleStarVoidFall`).
- **Rewards** (`rewards.js`): the HUD pennant gets a star at 18 stickers; each member gets a star lamp at 27; the cover turns gold and a constellation of the team's initials appears at 36; the HUD counter shows her sleepy face once all three secrets are found.
- Open: the `SKY` table in `guide.js` copies `sky_hud.js` `EVENTS`; Ascension tiers past IV have no line.

### Verification pass (2026-12-13)
Every API the scripts call was checked against the real jars (vanilla mojmap, KubeJS, ftb-xmod-compat, FTB Quests, Skyblock Builder, Brigadier 1.1.8); the list is in [the log](../log/2026-12-13.md#littlestar-verification-pass) [measured]. The five `Commands.literal('littlestar')` registrations merge, because Brigadier's `addChild` merges same-named literals recursively [measured]. What the pass changed:
- **Pacing.** `core.js` records when each player last heard her; `global.littleStar.quietFor(player)` returns the ms since. The tour tips and the stall hints wait for 10 quiet minutes of *any* key-moment line of hers (raised from 2 after kitsuneislife found 2 too chatty), not only their own. The voice tip moved from her 3rd to her 8th line, so it no longer lands inside the hub greeting.
- **No double lines.** The album milestones are only `[9]`: at 18 and 27 the pennant and lamp lines speak. The act III journey line no longer repeats the Nether seal line said at the same moment.
- **Client** (`little_star.js`):
  - the chat record shows her face glyph (it was empty);
  - a skip happens only on the sneak press, not while sneak is held;
  - no line starts while a screen is open or the HUD is hidden;
  - with lines waiting, an unheld line shortens its hold;
  - past 8 queued lines the oldest goes straight to chat;
  - incoming data is wrapped in try/catch.
- **Robustness.** The quest-completed and inventory triggers in `album.js` are wrapped; `rewards.js` looks up `global.littleStar.album` at call time, so `/reload` order cannot leave it holding a stale album.
- **Reset scope.** `/littlestar reset` also clears the island's feast and pantry progress. Stage-trigger stickers come back on the next 5 s sweep, with their lines, while the condition still holds; offline members keep their `album_` stages until they log in.
- Accepted, by design: big moments queue several distinct lines in a row (act III and IV openings, 36 stickers, the third secret, the finale); the client's backlog speedup keeps them short. Journey beats that a member missed while offline are not replayed.

## 9. Commands and the in-game test

### Commands
| Command | Who | What |
|---|---|---|
| `/littlestar ask` | anyone | She answers: the next quest by name, then tonight's event or the album count (same as right-clicking a fallen star) |
| `/littlestar voice full\|simple\|off` | anyone | Her voice for this player only |
| `/littlestar award <key>` · `list` · `reset` · `say <key>` | op | Album: award a sticker, list them, reset the island's album, test a line |
| `/littlestar tour reset` | op | Replays the onboarding for this player |
| `/littlestar guide reset` | op | Clears the stall hint and first-death state |
| `/littlestar rewards reset` · `night` | op | Clears the given rewards; queues the 36-sticker constellation, which draws at the next night (now, if it is night) while members stand on the island |

### Checklist for the first client test (screenshot each)
1. Fresh world, first join at the hub: the greeting bubble types, her voice plays, and it pauses while a screen is open.
2. Claim an island: the claim line, then the cobble and dusk tips.
3. `/littlestar award star_shower`: the sticker toast at top right, the HUD counter, and the sticker on the album chapter page.
4. Open the quest book on the Album chapter: the pages, the ribbon, the empty dashed slots and the pink booster cover.
5. Right-click a fallen star in the air and at a block: the next quest's title is translated, not shown as `{starcrumbs.quest...}`.
6. `/littlestar voice simple` and `off`: the bubble keeps working.
7. Award 18, 27 and 36 stickers (`award` in a loop or `/littlestar list`): the pennant star, the star lamp in each member's inventory (place it: light, look, the night chime), the gold cover, and `/littlestar rewards night` for the constellation.
8. Die once by falling: comfort line plus the edge tip after the respawn. On a fresh player, walk off the island edge: the void drops you back on the island (blind for a moment, 2 hearts of damage) and she says the edge tip after landing.
9. Portuguese client: every line reads in pt_br.
10. Pacing and the client queue: `/littlestar say` five times quickly. The lines speed up while others wait, one sneak press skips exactly one line, an open inventory holds the next line, and each finished line lands in chat with her face.
11. Sound: the voice blips, the sticker and reward chimes, and the lamp's night chime are audible and not too loud.
12. Things only a client shows: the Painter bubble and toast (blit, item render), `withStyle` on the chat record, and the constellation particles over the island.

### When she speaks (2026-12-13, kitsuneislife's rule)
Hours of play must never feel chatty: she speaks in her bubble, with her voice, only at key moments, and every line is short, direct and playful (50 characters or fewer; one line per moment, never a paragraph).
- **Bubble and voice:** her first hello and the island claim; two first-day tips; each sticker; each reward; each act gate and the finale beats; her goodbye in the credits; a stall hint (after 3 in-game days stuck); one line on deaths 1–3; and anything the player asks (`/littlestar ask`, the fallen star, `/littlestar voice`).
- **Quiet chat line** (her face, no bubble, no voice): every other line the pack sends through `say()`. That covers event follow-ups, broadcasts, season notes and the album milestone and complete lines, which a reward line already covers.
- **How:** `core.js` `isMoment()` decides it. A line is a moment if its key starts with one of `MOMENT_PREFIXES` (`starcrumbs.onboarding.`, `starcrumbs.littlestar.`, `starcrumbs.rewards.`), if it carries a sticker, or if the caller passes `opts.moment`. Quiet lines do not count for the quiet gate.
- To promote a line to a key moment, pass `{ moment: true }`; think twice first.
