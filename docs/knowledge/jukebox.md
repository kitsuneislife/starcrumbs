> **Summary.** Wish Night and the Magic Jukebox (lote Q2, D-470 to D-476): a moon-calendar night when a fallen star tossed into water becomes a wish, answered at dawn with a Starlit Record; a KubeJS jukebox block that plays records, floats the song's name and synced lyrics above itself and makes Littlestar dance; nine custom discs whose audio and lyrics kitsuneislife supplies from his own copies through `tools/jukebox/music.ps1`, never through git. Raw research in [research/notes/2026-12-14-q2-jukebox-lyrics.md](research/notes/2026-12-14-q2-jukebox-lyrics.md).

# Wish Night and the Magic Jukebox

## How a player meets it
1. On the 7th night of a new world and every 8 nights after (moon phase 3, the thin waning crescent before the new-moon Convergence), the sky HUD names **Wish Night** and its dusk card says to toss a star into water; Littlestar says so at the first one.
2. The player drops (Q) a fallen star (Act 1's Starfall) into water at night. She catches it; a column of light goes up with a chime. Sticker "A Wish on the Water"; "Wishing Together" when two of an island wish the same night.
3. At dawn the sky writes back: a seasonal cozy gift (petals, sunflowers, pumpkin pie or cookies) and a Starlit Record the island has not been given yet. An island's first wish also brings the **Magic Jukebox** and Caramelldansen, the first disc.
4. Use a record on the jukebox to play it, and use it again to take it out. The song's name floats above it (`♪ Artist - Title`), then each lyric line as it is sung when the game folder holds that song's lyrics. A little star of particles hops round the box with notes. The first record ever played gives "First Song"; each Starlit Record's first play on the island gets her own line about its mood; two players by a playing box give "Dance Party"; hearing all nine gives "A Full Record Box".
5. More records come from each season's festival sticker (spring to winter) and from the curio dealer at the Market (16 emeralds, a disc the island lacks, once an hour; a spare jukebox for 12).

The quest book explains both in Seasons & Kitchen (quests "Wish Night" and "The Magic Jukebox", right of the festivals); the album's page 11 "Songs & Wishes" holds the five stickers.

## Why it is built this way
- **The Lyrics mod is not used (D-472).** LyricsPlus (Modrinth `lyrics`) has a Forge 1.20.1 build, but it is client-only and reads the desktop's media session (Spotify, browsers) to fetch lyrics from LRCLIB; it has no hook on in-game records [inferred from its page; jar not inspected]. A jukebox playing inside Minecraft would never reach it. So the server floats the lyrics itself in a vanilla `text_display` entity, which every client sees with no mod, positioned in the world as kitsuneislife asked.
- **The lowest rung that works (D-470, D-473).** Discs are KubeJS `music_disc` items with KubeJS sound events, so vanilla handles the streaming, the attenuation, the "Now playing" line and the stop. The jukebox is a plain KubeJS block with no block entity: its state lives in `server.persistentData.jukebox`, and playback uses the vanilla level events 1010 (play record at a position) and 1011 (stop). It accepts any `#minecraft:music_discs` item, vanilla discs included.
- **No copyrighted audio or lyrics in the repo (D-472, D-474).** The songs belong to their artists. The repo holds the disc ids, names, colours, Littlestar's own lines and the code; the audio is built into a local resource pack and the lyrics into `local/starcrumbs/lyrics/` of the game folder, both from files kitsuneislife owns, both under `music/` and `local/`, which `.gitignore` and `.packwizignore` exclude. A disc without its audio still "plays": the name floats, she dances, but no sound is heard.
- **Mono audio.** Minecraft attenuates only mono sounds by distance; a stereo record would play at full volume everywhere. `music.ps1` always writes mono Ogg Vorbis, with `"stream": true` (long files).

## kitsuneislife's steps to add songs
Put each song in `music/` at the repo root, named by disc id (`caramelldansen.mp3`) or `Artist - Title.mp3`. Optional: `<same name>.png` (the disc label takes its three main colours) and `<same name>.lrc` (synced lyrics).

1. Install ffmpeg once (user scope, no admin): `winget install --id Gyan.FFmpeg -e`, then open a new terminal.
2. Build and install: `pwsh tools/jukebox/music.ps1`. Add `-FetchLyrics` to ask LRCLIB for synced lyrics of songs without an `.lrc` (it sends the artist and title to lrclib.net).
3. Restart Minecraft. The script enables the pack "Starcrumbs Music" in `options.txt` when the game is closed; otherwise enable it in Options > Resource Packs.

A song that matches no disc becomes a new disc in `tools/jukebox/discs.jsonc` (rewrite its line there, then `pwsh tools/build-quests.ps1`), and the script rebuilds the quests, textures and `index.toml`. Packwiz downloads the client ZIP from Catbox. For a new build, update the URL and SHA-256 in `resourcepacks/starcrumbs-music.pw.toml` and run `packwiz refresh`. On a dedicated server, copy `music/build/lyrics/*.json` to `<server>/local/starcrumbs/lyrics/` so the server can float the lyrics.

## The discs (D-471)
`tools/jukebox/discs.jsonc` is the one source: id, title, artist, seconds (rewritten by `music.ps1` from the real file), three label colours, a motif and her line. `pwsh tools/build-quests.ps1` writes `kubejs/startup_scripts/jukebox_data.js`, the lang keys (`item.starcrumbs.disc_<id>`, `.desc` "Artist - Title", `starcrumbs.littlestar.disc.<id>`) and the 16x16 textures (a Night Navy record, Plum Ink rim, lilac shine, the label colours and a motif: star, heart, note, moon, wave or sparkle).

| id | Song | Label |
|---|---|---|
| caramelldansen (first) | Caramella Girls, Caramelldansen | pink, heart |
| let_the_light_in | Lana Del Rey, Let the Light In | cream and honey, sparkle |
| bershy | radio, Bershy | sea green, wave |
| oddloop | Frederic, Oddloop | orange, note |
| otsukare_summer | Halcali, Otsukare Summer | sky and leaf, star |
| wuthering_heights | Kate Bush, Wuthering Heights | crimson, moon |
| mood_ring | Lorde, Mood Ring | lilac, sparkle |
| nonsense | Sabrina Carpenter, Nonsense | charcoal and pink, note |
| space_song | Beach House, Space Song | dusk blue, star |

The ninth, **Space Song** (Beach House, 2015), is our pick: slow dream pop that sounds like the night sky over the islands, the pack's quiet side next to eight brighter songs, and its title is Littlestar's story (a star far from home). Considered and left: "Ride on Shooting Star" (the pillows), too loud for a lullaby slot.

## Code map
- `kubejs/startup_scripts/jukebox.js`: the sound events `starcrumbs:music.<id>`, the disc items `starcrumbs:disc_<id>`, the block `starcrumbs:magic_jukebox` (model `models/block/magic_jukebox.json`, textures from `tools/jukebox/jukebox.ps1`).
- `kubejs/server_scripts/jukebox.js` (pitfall: the text display is built as a tag with `text` put as a string, as `act5_forge_board.js` does; summon or `data merge` SNBT logged "Display entity Not a string"): tags (`minecraft:music_discs`, `minecraft:mineable/axe`), play, eject, break, the lyrics display (updated every 4 ticks, re-sent every 2 s, orphans from an older load swept every 10 s), the dance, the stickers, `global.jukebox.gift(player, reason)` and the festival hook; `/jukebox selftest | gift <player>`.
- `kubejs/server_scripts/wish_night.js`: the night window, the dropped-star watch (10 s), the dawn gift, the stickers; `/wishnight selftest | grant <player>`.
- `sky_hud.js` and `little_star/guide.js` gained phase 3; `little_star/triggers.js` keeps the Stargazer secret on the quiet phases 5 and 6.
- Lyrics file: `local/starcrumbs/lyrics/<id>.json`, `{"version":1,"lines":[[ms,"text"],...]}`, written by `music.ps1` from LRC (`[mm:ss.xx]`, several stamps per line, `[offset:]`).
- Tests: `tools/tests/q2-jukebox.txt` runs both selftests (discs, sound events, tags, block, the lyrics read from `local/`, line timing, SNBT escaping, gift choice, a played, ejected and broken box, the Wish Night window).

## Checks that need a client [unverified]
- The record is heard from the box and fades with distance; the now-playing line shows "Artist - Title"; ejecting stops it.
- The text display reads well two blocks above the box, with the gold note; lyric lines change on time (an `.lrc` offset may need tuning).
- Littlestar's dance and the notes look right and stay light on frame rate.
- Wish Night: the HUD line and dusk card, a star tossed from a dock lands in water and goes up, the dawn gift.
- The disc and jukebox textures in hand, in JEI and in the album.
