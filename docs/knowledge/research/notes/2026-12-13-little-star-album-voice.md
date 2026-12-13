> **Summary.** Research map for the little star: how other games build sticker albums and collections, how talking "blip" voices are made, and what Forge 1.20.1, KubeJS 6 and FTB Quests allow. Leads to [little-star.md](../../little-star.md) and the open D-241.

# Little star: album and voice research (2026-12-13)

Web research by a subagent, pack inventory by a second one; claims tagged [sourced] (a page says it), [inferred] or [unverified]. One page fetched (thesolarprincess.org) carried hidden text aimed at AI agents; it was ignored and only the article content used.

## A. Collections and sticker albums

| Game | What it does | Taken / left | Source |
|---|---|---|---|
| Animal Crossing NH | Nook Miles earned by normal play, in tiers; each gives a passport title; v2.0 added cozy ones (cook 10/30/50) | Taken: deeds from normal play, cosmetic/social reward | [Gamer Guides](https://gamerguides.com/animal-crossing-new-horizons/guide/nook-miles/nook-miles-achievements), [GamesRadar](https://www.gamesradar.com/nine-new-animal-crossing-new-horizons-nook-miles-achievements-focus-on-farming-cooking-and-new-arrivals) |
| Stardew Valley | Collections record first obtain; Community Center: 6 rooms, 30 bundles, some "any N of these", completion restores the building | Taken: themed pages, "any N of" slots, completion changes the world | [Bundles](https://stardewvalleywiki.com/Bundles), [Collections](https://stardewvalleywiki.com/Collections) |
| Zelda BotW | 900 Korok seeds; the full set gives a joke (golden poop); real rewards come early | Taken: front-load the payoff, the full set is a wink. Left: the size (checklist fatigue) | [Zelda Dungeon](https://www.zeldadungeon.net/?p=126854), [Nintendo Life](https://www.nintendolife.com/news/2017/03/heres_what_you_get_for_collecting_all_900_korok_seeds_in_zelda_breath_of_the_wild) |
| Celeste | 175 strawberries, reward is pride ("Impress Your Friends") and the epilogue count | Taken: pride is enough when the deed itself is fun | [Celeste Wiki](https://celestegame.fandom.com/wiki/File:Crystal_Heart_C-Side.png) |
| Hollow Knight | Hunter's Journal: 1 to 20 kills per entry; a secret entry appears near the end | Taken: one secret entry near the end | [HK wiki](https://hollowknight.wiki/w/Hunter%27s_Journal_%28Hollow_Knight%29) |
| Pokédex | Milestones at 30/100/200/400, then a charm and a diploma; "seen" silhouettes before "caught" | Taken: milestone steps, silhouettes for empty slots | [Serebii SV](https://serebii.net/scarletviolet/pokedexcompletion.shtml) |
| A Short Hike | Collectibles pull players to new places; ~20 feathers, 7–12 suffice | Taken: soft requirement below the total; hints that lead somewhere | [Game Developer](https://www.gamedeveloper.com/disciplines/road-to-the-igf-adam-robinson-yu-s-i-a-short-hike-i-), [Wikipedia](https://en.wikipedia.org/wiki/A_Short_Hike) |
| Cult of the Lamb, Spiritfarer | 4 fragments give a cosmetic; one guide warns the tracker is buggy | Taken: the tracker must be reliable | [TheGamer](https://www.thegamer.com/cult-of-the-lamb-every-talisman-piece-locations-guide/) |
| Paper Mario Sticker Star | Stickers are spent in combat; critics hated losing them | Left: stickers are never spent or lost | [GamesBeat](https://gamesbeat.com/paper-mario-sticker-star-review/) |
| Design articles | Collectibles tied to rewards turn into map-icon chores; keep them "rare, meaningful, never mandatory"; signal when near; make them reviewable | Taken as principles | [GamesRadar](https://www.gamesradar.com/feathers-orbs-and-shame-how-modern-collectibles-have-failed-us-and-how-they-can-do-better), [Game Developer](https://www.gamedeveloper.com/design/how-to-make-catchy-collectibles) |

Dead ends: Stardew Perfection page (403), no Kirby sticker album source.

## B. Talking voices

| Source | How it works | Taken | Link |
|---|---|---|---|
| Undertale | One short sound per letter; tap shows the full line, second tap advances; a few lines refuse skipping | Per-letter blip, skip to full line | [solar princess](https://thesolarprincess.org/blog/en/undertaledialogue.html), [CYF docs](https://rhenaudthelukark.github.io/CreateYourFrisk/pages/cyf-text.html) (1 char per 4 frames default) |
| Animal Crossing | Animalese: each letter's sound, pitch by personality; GameCube also offered "Babblese" (one sound) and "Silence" | Accessibility modes (full / simple / off) | [Nookipedia](https://nookipedia.com/wiki/Silence) |
| animalese.js | 26-letter bank, 0.15 s per letter, plays first 0.075 s; pitch by playback rate; `shorten` keeps first and last letter of each word | Short samples, pitch by rate; random ±0.2 in ports | [repo](https://github.com/Acedio/animalese.js) |
| Celeste | Synthesized vowels played on a keyboard; per emotion three sets (quick, emphasis, sentence end); random order, never the same twice; closing syllable when text ends | Moods, never-repeat, closing syllable | [Shacknews](https://shacknews.com/article/125697/devs-share-insight-into-celestes-dialogue-design-process), [FMOD Celeste](https://fmod.com/docs/studio/appendix-a-celeste.html) |
| Springbound devlog | Pitch changes per word with a 0.1 s glide, small vibrato, pitch range within 7 semitones | Change pitch per word, not per letter | [Springbound](https://brycetown.substack.com/p/springbound-devlog-4-making-critters-talk) |
| Godot plugins | Per-voice rate, base pitch, random range; ~0.25 s pause on `.!?`, shorter on `,`, only at word end; at most one blip per frame | Punctuation pauses, one blip per tick | [gd_dialog](https://github.com/QueenChristina/gd_dialog), [StraySpark](https://www.strayspark.studio/docs/godot-dialog-system/ui) |
| Night in the Woods | Voices dropped so players imagine them | A reminder to keep blips soft | [Thumbsticks](https://www.thumbsticks.com/gdc-18-sound-design-night-in-the-woods/) |

Unverified: Undertale's exact timing, Animalese rising pitch on questions, Banjo-Kazooie's sample method.

## C. Minecraft 1.20.1 feasibility

- No Forge 1.20.1 mod plays a sound per character [sourced, Modrinth search]: Talkbox (typewriter, no blips, ARR), Blabby World, Inner Voice, Easy NPC, VNDialog; Blabber is Fabric only. The datapack [Title Writer](https://modrinth.com/datapack/title-writer) types title/actionbar text with a per-character sound from the server.
- `sounds.json` entries take volume, pitch and weight; variants are picked at random [sourced, [Forge docs](https://docs.minecraftforge.net/en/1.20.1/gameeffects/sounds/)]. `LocalPlayer.playSound` plays only to the local user; server `Player.playSound` plays to others but not that player. The engine caps about 247 channels ([MC-180398](https://bugs.mojang.com/browse/MC-180398)); one blip per tick is far below it [inferred].
- KubeJS 6: server `player.sendData(channel, data)` reaches a client `NetworkEvents.dataReceived`; `ClientEvents.tick` runs per client tick [sourced, [DeepWiki](https://deepwiki.com/KubeJS-Mods/KubeJS/7.3-network-communication)]. Playing a sound from a client script and drawing HUD text from the client side are [unverified]: spike first.
- Typing from the server means one packet per character and uneven timing on a real server [inferred]; chat cannot be typed progressively [inferred]; the actionbar can be rewritten each tick and ignores `/title times` ([MC-101624](https://bugs.mojang.com/browse/MC-101624)).
- FTB Quests 1.20.1 [measured in [ftbquests-format.md](../../ftbquests-format.md)]: chapter `images[]` take a `dependency` quest id and show only after it completes, plus `hover` text; quests support `invisible`, `hide_until_deps_complete`; tasks include `checkmark` and `custom`; rewards include `toast` and `command`. FTB XMod Compat (installed) gives `FTBQuestsEvents.customTask` with a check timer [sourced, [KubeJS wiki](https://kubejs.com/wiki/addons/ftb-xmod-compat)].

## Pack inventory (read-only sweep)

The full table of original events, their triggers and stage keys was gathered by reading `kubejs/server_scripts` and the hub docs; the album table in [little-star.md](../../little-star.md) keeps only what the design uses. Findings worth keeping:
- The moon calendar has five events (phases 0, 1, 2, 4, 7); phases 3, 5 and 6 are free. Magma Tide is a gateway, not a moon night.
- The pack has no custom sounds (no `sounds.json`, no `.ogg`); all audio is vanilla `playsound`.
- No secrets, easter eggs or streaks exist yet.
- Narrator lines are scattered: `almanacAnnounce` (`seasons_almanac.js:69`), `l14Announce` (`act4_convergence.js:43`), `celebrate` (`island_birthday.js:27`), `act6Core.title`/`tellraw` (`act6_end.js:192-196`), `broadcast` (`act6_draconic.js:285`), and many inline `p.tell(Text.translate(...))`.
- Team data: islands from Skyblock Builder (`SkyblockSavedData.getTeamFromPlayer`), mirrored to FTB Teams by `island_teams.js`; stages are per player and scripts loop island members; server `persistentData` keys per system.
