// priority: 95
// Littlestar (Estrelinha), the pack's voice (docs/knowledge/little-star.md).
// global.littleStar.say(player, key, args, opts) sends one line to a player's
// client, which types it out in her speech bubble with her chime voice and then
// keeps it in chat (kubejs/client_scripts/little_star.js). Lines are lang keys
// (tools/strings.d, tools/album/album.jsonc) so both languages work; args are
// plain strings. opts: { mood: 'happy' (default), jingle: true (the sticker
// chime first), hold: ticks the finished line stays up }.
// Every new line the pack speaks to the player should go through say().
;(() => {
  const CHANNEL = 'modpack_star'

  function say(player, key, args, opts) {
    const o = opts || {}
    try {
      player.sendData(CHANNEL, {
        key: String(key),
        args: (args || []).map(a => String(a)),
        mood: o.mood || 'happy',
        jingle: !!o.jingle,
        hold: o.hold || 0
      })
    } catch (err) {
      console.error(`little_star: say ${key} failed: ${err}`)
    }
  }

  global.littleStar = global.littleStar || {}
  global.littleStar.say = say
})()
