> **Summary.** Study and proposal for the little star (Estrelinha): her story, her voice (typed text with a synthesized chime "blip" voice), and the gold star sticker album that collects every original event and cozy deed of the pack. Not built; the open choices are D-241. Research map: [2026-12-13-little-star-album-voice.md](research/notes/2026-12-13-little-star-album-voice.md).

# The little star (study, 2026-12-13)

## 1. Who she is

A star fell during the first Star Shower over the island and decided to stay. She cannot do much, but she notices everything: she is the island's memory. That gives her two jobs, and both read systems the pack already has:

1. **Voice.** Every line the pack itself says (Almanac, event calls, birthday, act calls, tips) is her talking, with her face glyph (`U+E002`, font `modpack:hud`) and her voice.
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
| A wish caught | Pick up your first fallen star | **new**: first `modpack:fallen_star` in inventory (`act1_starfall.js`) |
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
| `star.say(player, key, args, mood)` | new `kubejs/server_scripts/little_star.js` | The one helper; sends `player.sendData('modpack_star', {key, args, mood})`; lines stay translation keys in `tools/strings.d` |
| Typing and voice | new `kubejs/client_scripts/little_star.js` | Queue per line; `ClientEvents.tick` reveals text, plays blips locally (no packet per character), writes the chat record at the end |
| Sounds | `kubejs/assets/modpack/sounds.json` + `sounds/star/*.ogg` | One event per syllable, category `voice` |
| Migration | `almanacAnnounce`, `l14Announce`, `celebrate`, `broadcast`, inline `tell` lines | Move to `star.say` in batches; system lines (errors, admin) stay plain |

## 4. How the album is built

- **One source of truth:** server `persistentData.album[islandId][stickerId] = {day, who}`, written only by `album.award(server, island, stickerId, player)` in `little_star.js`. `award` is idempotent, says her line, fires the toast and updates the HUD count.
- **Hooks:** existing scripts call `album.award` where the deed already happens (one line each); stage-based stickers are swept on login and every 10 s, like `act4_nether.js` does for the blaze.
- **The page:** a dedicated FTB Quests chapter `album`, generated by `tools/build-quests.ps1` like the other 15. Each sticker is an `invisible` quest with a `custom` task whose `FTBQuestsEvents.customTask` check reads the album data. The chapter `images[]` draw the 5 pages: a silhouette image per slot with the hint as `hover`, and the gold sticker image with `dependency` on that sticker's quest, so it appears when earned [measured format, [ftbquests-format.md](ftbquests-format.md)].
- **Gates:** the audit and smoke test as usual; a `/star album` admin command to award, list and reset for tests.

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

## 7. Open decisions (D-241)
1. Names: "Estrelinha" in Portuguese; in English "Little Star" or a name of her own.
2. Is the Legends page in the album, or does the album stay cozy only (pages 1–4 and secrets, 30 stickers)?
3. Voice: our synthesized chime (recommended) or kitsuneislife's own recorded syllables, pitched up.
4. Is the star lamp block worth a new block (KubeJS startup), or is the reward only visual?
