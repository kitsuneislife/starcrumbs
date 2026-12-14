// priority: 60
// Wish Night (D-475, docs/knowledge/jukebox.md): the moon
// calendar's quiet waning crescent (phase 3, the night before the new moon)
// becomes a night for wishes. Toss a fallen star (Act 1's Starfall) into water
// at night: Littlestar catches it, a column of light carries the wish up, and
// at dawn the sky writes back with a small seasonal gift, and a Starlit Record
// the island does not have yet (global.jukebox.gift). An island's first wish
// also brings the Magic Jukebox. One wish per player a night; the star is
// spent. Stickers: "A Wish on the Water" (first wish) and "Wishing Together"
// (two of an island wish the same night).
// The sky HUD names the night and shows its title card (sky_hud.js, phase 3);
// her first Wish Night line comes once per player, at dusk.
// State: server.persistentData.wishNight {wished: {uuid: night + 1},
// pending: {uuid: night + 1}, islands: {island: {night, n}}}.
// Commands (op): /wishnight selftest | grant <player> (the dawn gift, now).
;(() => {
  let SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
  let STAR = 'starcrumbs:fallen_star'
  let PHASE = 3
  let DAY = 24000
  let NIGHT_FROM = 13000, NIGHT_TO = 23000
  let WATCH_TICKS = 200   // a tossed star is watched this long for water
  let CHECK_EVERY = 5
  let SWEEP_EVERY = 100
  // Small, cosy and sideways (album rule P5): flowers, sun, pie, cookies.
  let SEASON_GIFTS = [['minecraft:pink_petals', 4], ['minecraft:sunflower', 2], ['minecraft:pumpkin_pie', 2], ['minecraft:cookie', 6]]

  let watched = []   // {entity, uuid, until}
  let ticks = 0

  function say(player, key, args, opts) {
    if (global.littleStar && global.littleStar.say) global.littleStar.say(player, key, args || [], opts || {})
  }
  function album() { return global.littleStar && global.littleStar.album }
  function award(player, key) {
    let a = album()
    if (a && a.known(key)) a.award(player, key)
  }

  // Vanilla's moon phase is the day count mod 8 (calendar.js).
  function isWishTime(dayTime) {
    let tod = dayTime % DAY
    return tod >= NIGHT_FROM && tod < NIGHT_TO && Math.floor(dayTime / DAY) % 8 == PHASE
  }
  function isWishNight(level) {
    return String(level.dimension) == 'minecraft:overworld' && isWishTime(Number(level.getDayTime()))
  }

  function state(server) {
    let data = server.persistentData
    if (!data.contains('wishNight')) data.put('wishNight', {})
    let w = data.getCompound('wishNight')
    ;['wished', 'pending', 'islands'].forEach(k => { if (!w.contains(k)) w.put(k, {}) })
    return w
  }

  function playerByUuid(server, uuid) {
    let found = null
    server.players.forEach(p => { if (String(p.getUuid()) == uuid) found = p })
    return found
  }

  function light(server, x, y, z) {
    let at = `${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`
    let run = cmd => server.runCommandSilent(`execute in minecraft:overworld run ${cmd}`)
    run(`particle minecraft:end_rod ${x.toFixed(2)} ${(y + 3).toFixed(2)} ${z.toFixed(2)} 0.08 3 0.08 0.02 80 force`)
    run(`particle minecraft:firework ${at} 0.3 0.3 0.3 0.05 30 normal`)
    run(`playsound minecraft:block.amethyst_block.chime ambient @a ${at} 1 1.6`)
    run(`playsound minecraft:entity.firework_rocket.launch ambient @a ${at} 0.7 1.2`)
    server.scheduleInTicks(30, () => run(`playsound minecraft:entity.firework_rocket.twinkle ambient @a ${at} 0.6 1.4`))
  }

  function wish(server, player, entity) {
    if (!isWishNight(entity.level)) return
    let w = state(server)
    let uuid = String(player.getUuid())
    let night = Math.floor(Number(entity.level.getDayTime()) / DAY)
    if (w.getCompound('wished').getInt(uuid) == night + 1) {
      say(player, 'starcrumbs.wish.one_a_night')
      return
    }
    let x = entity.x, y = entity.y, z = entity.z
    entity.discard()
    w.getCompound('wished').putInt(uuid, night + 1)
    w.getCompound('pending').putInt(uuid, night + 1)
    light(server, x, y, z)
    say(player, 'starcrumbs.littlestar.wish.sent')
    award(player, 'wish_made')
    let a = album()
    let island = a ? a.islandOf(player) : null
    if (island == null) return
    let islands = w.getCompound('islands')
    if (!islands.contains(island)) islands.put(island, {})
    let i = islands.getCompound(island)
    if (i.getInt('night') != night + 1) { i.putInt('night', night + 1); i.putInt('n', 0) }
    i.putInt('n', i.getInt('n') + 1)
    if (i.getInt('n') >= 2) award(player, 'wish_together')
  }

  // The dawn gift: a Starlit Record (and the Magic Jukebox with an island's
  // first one) plus something for the season.
  function grant(player) {
    let server = player.server
    state(server).getCompound('pending').remove(String(player.getUuid()))
    let r = global.jukebox ? global.jukebox.gift(player, 'wish') : { jukebox: false, disc: null }
    let season = SeasonHelper.getSeasonState(server.overworld()).getSeason().ordinal()
    let g = SEASON_GIFTS[season] || SEASON_GIFTS[0]
    player.give(Item.of(g[0], g[1]))
    server.runCommandSilent(`execute as ${player.getUuid()} at @s run playsound minecraft:block.note_block.chime ambient @s ~ ~ ~ 0.8 1.5`)
    // An island's first gift brings the jukebox, whose own line speaks then.
    if (!r.jukebox) say(player, r.disc != null ? 'starcrumbs.littlestar.wish.granted_disc' : 'starcrumbs.littlestar.wish.granted')
  }

  function sweep(server) {
    let level = server.overworld()
    let day = Math.floor(Number(level.getDayTime()) / DAY)
    let pending = state(server).getCompound('pending')
    let wishTime = isWishNight(level)
    server.players.forEach(p => {
      try {
        let uuid = String(p.getUuid())
        // Night N was stored as N + 1; its gift comes from the next day on.
        if (pending.contains(uuid) && day >= pending.getInt(uuid)) grant(p)
        if (wishTime && String(p.level.dimension) == 'minecraft:overworld' && !p.persistentData.getBoolean('wishNightTold')) {
          p.persistentData.putBoolean('wishNightTold', true)
          say(p, 'starcrumbs.littlestar.wish.dusk')
        }
      } catch (err) {
        console.error(`wish_night: sweep failed for ${p.getName().getString()}: ${err}`)
      }
    })
  }

  ItemEvents.dropped(event => {
    try {
      if (String(event.item.id) != STAR || event.itemEntity == null) return
      if (!isWishNight(event.player.level)) return
      watched.push({ entity: event.itemEntity, uuid: String(event.player.getUuid()), until: ticks + WATCH_TICKS })
    } catch (err) {
      console.error(`wish_night: drop failed: ${err}`)
    }
  })

  ServerEvents.tick(event => {
    ticks++
    let server = event.server
    if (watched.length && ticks % CHECK_EVERY == 0) {
      watched = watched.filter(wt => {
        try {
          let e = wt.entity
          if (e.isRemoved() || ticks > wt.until) return false
          if (!e.isInWater()) return true
          let player = playerByUuid(server, wt.uuid)
          if (player != null) wish(server, player, e)
        } catch (err) {
          console.error(`wish_night: watch failed: ${err}`)
        }
        return false
      })
    }
    if (ticks % SWEEP_EVERY == 0) sweep(server)
  })

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL wishnight ${name} (threw ${err})`); return }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} wishnight ${name}`)
    }
    check('the waning crescent night is Wish Night', () => isWishTime(3 * DAY + 15000) && isWishTime(11 * DAY + NIGHT_FROM))
    check('its day, its dawn and other nights are not', () => !isWishTime(3 * DAY + 5000) && !isWishTime(3 * DAY + NIGHT_TO) && !isWishTime(4 * DAY + 15000) && !isWishTime(2 * DAY + 15000))
    check('the fallen star exists', () => !Item.of(STAR).isEmpty())
    check('every season has a real gift', () => SEASON_GIFTS.length == 4 && SEASON_GIFTS.every(g => !Item.of(g[0]).isEmpty()))
    check('the season is read for the gift', () => SeasonHelper.getSeasonState(server.overworld()).getSeason().ordinal() < SEASON_GIFTS.length)
    check('the jukebox gift is ready', () => global.jukebox != null && typeof global.jukebox.gift == 'function')
    check('the album knows both wish stickers', () => album() != null && album().known('wish_made') && album().known('wish_together'))
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('wishnight').requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL wishnight selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(Commands.literal('grant').then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        grant(Arguments.PLAYER.getResult(ctx, 'player'))
        return 1
      }))))
  })

  global.wishNight = { isWishTime: isWishTime, PHASE: PHASE }
})()
