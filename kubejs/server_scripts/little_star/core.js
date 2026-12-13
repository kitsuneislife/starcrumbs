// priority: 95
// Littlestar (Estrelinha), the pack's voice (docs/knowledge/little-star.md).
// global.littleStar.say(player, key, args, opts) sends one line to a player's
// client, which types it out in her speech bubble with her chime voice and then
// keeps it in chat (kubejs/client_scripts/little_star.js); a line that is not a
// key moment (see MOMENT_PREFIXES) skips the bubble and goes straight to chat.
// Lines are lang keys (tools/strings.d, tools/album/album.jsonc) so both
// languages work; args are plain strings. opts: { mood: 'happy' (default) or 'sleepy', jingle: true (the
// sticker chime first), hold: ticks the finished line stays up, sticker: a
// sticker key (also slides its card in at the top right), moment: true (a key
// moment from outside her own files: bubble and voice) }.
// Every line carries the player's voice setting (full, simple or off), chosen
// with /littlestar voice <mode> (any player), kept in player.persistentData.
// Every new line the pack speaks to the player should go through say().
;(() => {
  const CHANNEL = 'modpack_star'
  const MODES = ['full', 'simple', 'off']
  const TELL_AT = 8   // her line count at which she mentions the voice setting, once (after the hub greeting)
  // Only key moments get her bubble and voice: her own lines (onboarding, journey,
  // guide, rewards), stickers, and calls that pass opts.moment. Every other line
  // (the act and hub scripts: event follow-ups, broadcasts, season notes) is a
  // quiet chat line with her face, so hours of play never feel chatty.
  const MOMENT_PREFIXES = ['modpack.onboarding.', 'modpack.littlestar.', 'modpack.rewards.']

  function isMoment(key, o) {
    if (o.moment || o.sticker) return true
    for (let i = 0; i < MOMENT_PREFIXES.length; i++) if (key.indexOf(MOMENT_PREFIXES[i]) == 0) return true
    return false
  }

  // Pacing shared by every unprompted line (tour steps, stall hints): when she last spoke to each player.
  const lastLine = {}   // player uuid -> epoch ms

  function quietFor(player) {
    const t = lastLine[String(player.getUUID())]
    return t == null ? Infinity : Date.now() - t
  }

  function voiceOf(player) {
    const v = String(player.persistentData.getString('littleStarVoice'))
    return MODES.indexOf(v) >= 0 ? v : 'full'
  }

  function stickerInfo(key) {
    const data = global.littleStarAlbumData
    const list = data && data.stickers ? data.stickers : []
    for (let i = 0; i < list.length; i++) if (list[i].key == key) return list[i]
    return null
  }

  function send(player, key, args, o) {
    const msg = {
      key: String(key),
      args: (args || []).map(a => String(a)),
      mood: o.mood || 'happy',
      jingle: !!o.jingle,
      hold: o.hold || 0,
      voice: voiceOf(player),
      quiet: !!o.quiet
    }
    if (o.sticker) {
      const s = stickerInfo(String(o.sticker))
      msg.sticker = String(o.sticker)
      msg.icon = s ? String(s.icon) : 'modpack:fallen_star'
    }
    player.sendData(CHANNEL, msg)
    if (!o.quiet) lastLine[String(player.getUUID())] = Date.now()
  }

  function say(player, key, args, opts) {
    const o = opts || {}
    try {
      if (!isMoment(String(key), o)) {
        send(player, key, args, { quiet: true })
        return
      }
      send(player, key, args, o)
      // Once, a few lines in, she tells the player the voice can be changed.
      const pd = player.persistentData
      const said = pd.getInt('littleStarSaid') + 1
      if (!pd.getBoolean('littleStarVoiceTold')) {
        pd.putInt('littleStarSaid', said)
        if (said >= TELL_AT) {
          pd.putBoolean('littleStarVoiceTold', true)
          send(player, 'modpack.littlestar.voice.tip', [], {})
        }
      }
    } catch (err) {
      console.error(`little_star: say ${key} failed: ${err}`)
    }
  }

  // /littlestar voice full|simple|off: any player. The album registers the
  // other /littlestar subcommands; Brigadier merges same-named literals.
  ServerEvents.commandRegistry(event => {
    const Commands = event.commands
    const voice = Commands.literal('voice')
    MODES.forEach(mode => {
      voice.then(Commands.literal(mode).executes(ctx => {
        const player = ctx.source.getPlayerOrException()
        player.persistentData.putString('littleStarVoice', mode)
        player.persistentData.putBoolean('littleStarVoiceTold', true)
        say(player, `modpack.littlestar.voice.${mode}`)
        return 1
      }))
    })
    event.register(Commands.literal('littlestar').then(voice))
  })

  global.littleStar = global.littleStar || {}
  global.littleStar.say = say
  // ms since her last line to this player (Infinity if none since the last load).
  global.littleStar.quietFor = quietFor
  // The client translates "{lang.key}" arguments (quest titles, item names).
  global.littleStar.keyArgs = true
})()
