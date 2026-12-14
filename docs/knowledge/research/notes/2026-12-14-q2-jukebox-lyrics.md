> **Summary.** Raw notes for lote Q2 (Wish Night and the Magic Jukebox, D-470 to D-476): what the Lyrics mod kitsuneislife named really does, the alternatives, and how KubeJS 2001.6.5 and vanilla 1.20.1 play records. The design is in [jukebox.md](../../jukebox.md).

# Q2 jukebox and lyrics (2026-12-14)

## The Lyrics mod (Modrinth `lyrics`, "LyricsPlus")
- Source: the Modrinth API (`/v2/project/lyrics`, `/v2/project/lyrics/version`), read 2026-12-14, and the project page https://modrinth.com/mod/lyrics.
- Forge 1.20.1 build exists: `4.0.0+forge-1.20.1` (2026-12-03), file `lyricsplus-4.0.0+forge-1.20.1.jar`, 560 KB. Sides: client required, server unsupported. License MIT. No source repository linked.
- What it does, per its page: reads the operating system's media session (Spotify, Apple Music, YouTube Music, browser tabs), looks the track up on LRCLIB (lrclib.net) and shows the synced lyrics as a HUD or in a "3D world mode".
- It has no hook on in-game sounds, records or jukeboxes [inferred from the description; the jar was not downloaded or inspected, since downloads need kitsuneislife's permission]. A record playing inside Minecraft is not a desktop media session, so the mod would show nothing for the Magic Jukebox.
- Decision: not added (D-472). Lyrics are floated by the server in a vanilla `text_display`, timed from LRC files. LRCLIB, the same open database the mod uses, is offered as an opt-in source in `music.ps1 -FetchLyrics` (GET `https://lrclib.net/api/get?artist_name=&track_name=&duration=`, field `syncedLyrics`), run only by kitsuneislife.

## Alternatives looked at
- Melodify (Modrinth): Fabric only, no Forge 1.20.1 build. Left.
- Etched (custom discs from URLs, Forge 1.20.1): fetches audio from SoundCloud/Bandcamp links at play time; no lyrics, adds an item economy of its own (blank discs, labels) and needs the network on every client. Left: the brief wants kitsuneislife's own files, played offline [unverified: from general knowledge of the mod, its page not re-read in this lote].
- A resource pack replacing vanilla disc sounds: loses the vanilla discs and gives no lyrics. Left.

## KubeJS 2001.6.5-build.26 (jar in run/server/mods) [measured from class names and strings]
- Item type `music_disc` (`RecordItemJS`), builder `.song(soundEvent, seconds)`; the sound event is resolved lazily from the registry.
- `StartupEvents.registry('sound_event', e => e.create(id))` registers a sound event.
- `JsonIO.readString`/`write` work on paths inside the game directory only (`KubeJS.verifyFilePath`).
- Block builder with no block entity is enough: state lives in `server.persistentData`.

## Vanilla 1.20.1 record playback
- `LevelRenderer.levelEvent(1010, pos, Item.getId(record))` starts the streamed record at `pos` for clients in range and shows "Now playing" from the item's `<descriptionId>.desc`; `1011` stops the record at `pos`.
- `RecordItem.getLengthInTicks()` is `seconds * 20`.
- Only mono sounds attenuate with distance; long sounds need `"stream": true` in `sounds.json`. `sounds.json` entries from several packs merge.

## Searches and dead ends
- No Python on primarina: the Modrinth API was read with PowerShell `Invoke-RestMethod`; the textures are drawn with System.Drawing in pwsh.
- No ffmpeg, ffprobe or sox on primarina [measured]: `music.ps1` reads Ogg Vorbis headers itself (channels, rate, last granule) so a mono .ogg needs no tool, and asks for `winget install --id Gyan.FFmpeg -e` for anything else.
