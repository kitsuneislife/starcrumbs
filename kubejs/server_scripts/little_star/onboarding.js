// priority: 85
// Littlestar as the player's first friend (docs/knowledge/little-star.md,
// section 8, lote E). She greets at the hub, reacts to the welcome quests,
// walks the first day on the island (each step fired by a real event, said
// once, at most one tour line every ~2 minutes) and greets a friend who moves
// in. Lines: tools/strings.d/littlestar_onboarding.jsonc.
//
// State: player.persistentData.littleStarTour (compound)
//   island: the island id last seen ('' at the hub); done flags: hub, act1,
//   cobble, album, dusk, sky, stirs, q_<quest>; last: game time of the last
//   tour line; arrived: game time of the first sweep on an island.
// A player who was already greeted before this file existed (the old
// littleStarHello flag) gets every day-one step marked done: no repeats.
// Admin: /littlestar tour reset (op, test only).
;(() => {
  const Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  const KEY = 'littleStarTour'
  const SWEEP_TICKS = 20
  const LOGIN_WAIT = 100      // let the client settle before the hub greeting
  const GAP = 2400            // at most one tour line per 2 minutes
  const QUIET_MS = 120000     // and only after 2 minutes without any line of hers
  const COBBLE_FALLBACK = 4800
  const DUSK_FROM = 11000, NIGHT_TO = 23000, NIGHT_FROM = 13000
  const STEPS = ['hub', 'act1', 'cobble', 'album', 'dusk', 'sky', 'stirs']
  // Moon phases whose event stays a mystery until the stage (sky_hud.js EVENTS).
  const MYSTERY = { 2: 'act2_iron_tide', 4: 'nether', 7: 'blaze' }
  // Welcome quest ids: SHA-256 of "modpack:quest/welcome/<key>", see
  // Get-QuestId in tools/build-quests.ps1. Keys never change, so these stay.
  const QUEST_KEYS = {
    '024A2ECEA2F0702B': 'hello',
    '14687BAD28151243': 'claim',
    '0516A7305F9CF5E3': 'tools',
    '615E7BC6DED0C60C': 'seasons',
    '53BDB0931BF7A52C': 'road_ahead'
  }
  const loginAt = {}   // player uuid -> game time of the login

  function say(player, key, args, opts) {
    global.littleStar.say(player, `modpack.onboarding.${key}`, args || [], opts || {})
  }

  function now(server) { return server.overworld().getGameTime() }

  function tourOf(player) {
    const pd = player.persistentData
    if (!pd.contains(KEY)) pd.put(KEY, {})
    return pd.getCompound(KEY)
  }

  function islandTeam(player) {
    const team = Skyblock.get(player.server.overworld()).getTeamFromPlayer(player.getUUID())
    return team == null || team.isSpawn() ? null : team
  }

  function islandId(player) {
    const team = islandTeam(player)
    return team == null ? '' : String(team.getId())
  }

  function sameIsland(p, id) { return id != '' && islandId(p) == id }

  function mark(player, tour, step) {
    tour.putBoolean(step, true)
    tour.putLong('last', now(player.server))
  }

  // The first sweep for a player: nothing is said, the flags are set.
  function init(player, tour) {
    tour.putString('island', islandId(player))
    if (player.persistentData.getBoolean('littleStarHello')) STEPS.forEach(s => tour.putBoolean(s, true))
  }

  function holdingLava(player) {
    try {
      return String(player.mainHandItem.id) == 'minecraft:lava_bucket' || String(player.offHandItem.id) == 'minecraft:lava_bucket'
    } catch (err) {
      return false
    }
  }

  function carriesLava(player) {
    try { return player.inventory.count('minecraft:lava_bucket') > 0 } catch (err) { return false }
  }

  function atHub(player, tour) {
    if (tour.getBoolean('hub') || !loginReady(player)) return
    player.persistentData.putBoolean('littleStarHello', true)
    say(player, 'hub.hello')
    say(player, 'hub.book')
    say(player, 'hub.claim')
    mark(player, tour, 'hub')
  }

  function loginReady(player) {
    const t = loginAt[String(player.getUUID())]
    return t == null || now(player.server) - t >= LOGIN_WAIT
  }

  // One day-one step on the island, if its event happened and the gap passed.
  function tourStep(player, tour) {
    const level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return
    const t = now(player.server)
    if (t - tour.getLong('last') < GAP) return
    // Any other line of hers (an event, a sticker, a hint) also earns two quiet minutes.
    if (global.littleStar.quietFor(player) < QUIET_MS) return
    const dayTime = level.getDayTime()
    const tod = dayTime % 24000
    const night = tod >= DUSK_FROM && tod < NIGHT_TO
    const phase = Math.floor(dayTime / 24000) % 8
    const done = s => tour.getBoolean(s)
    const fire = (step, key) => { say(player, key); mark(player, tour, step) }

    if (!done('dusk') && night) return fire('dusk', 'tour.dusk')
    if (done('dusk') && !done('sky')) return fire('sky', 'tour.sky')
    if (!done('stirs') && tod >= NIGHT_FROM && tod < NIGHT_TO && MYSTERY[phase] && !player.stages.has(MYSTERY[phase])) return fire('stirs', 'tour.stirs')
    if (!done('cobble') && (holdingLava(player) || (t - tour.getLong('arrived') >= COBBLE_FALLBACK && carriesLava(player)))) return fire('cobble', 'tour.cobble')
    if (!done('act1')) return fire('act1', 'tour.act1')
    if (!done('album')) {
      global.littleStar.say(player, 'modpack.album.line.album')
      mark(player, tour, 'album')
    }
  }

  // A friend moved in: the newcomer is greeted, the island hears the name.
  function moved(player, tour, id) {
    const team = islandTeam(player)
    let size = 1
    try { size = team.getPlayers().size() } catch (err) { console.error(`little_star: onboarding team size failed: ${err}`) }
    if (size < 2) return
    say(player, 'join.hello')
    const name = String(player.getName().getString())
    player.server.players.forEach(p => {
      if (p != player && sameIsland(p, id)) say(p, 'join.moved_in', [name])
    })
    tour.putLong('last', now(player.server))
  }

  function sweep(server) {
    server.players.forEach(player => {
      try {
        const tour = tourOf(player)
        if (!tour.contains('island')) {
          init(player, tour)
          if (tour.getString('island') != '') tour.putLong('arrived', now(server))
        }
        const id = islandId(player)
        const was = String(tour.getString('island'))
        if (id == '') {
          tour.putString('island', '')
          atHub(player, tour)
          return
        }
        if (id != was) {
          tour.putString('island', id)
          tour.putLong('arrived', now(server))
          // A friend's island that already has company: a move-in, not a claim.
          moved(player, tour, id)
          return
        }
        tourStep(player, tour)
      } catch (err) {
        console.error(`little_star: onboarding sweep failed for ${player.getName().getString()}: ${err}`)
      }
    })
  }

  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks < SWEEP_TICKS) return
    ticks = 0
    sweep(event.server)
  })

  PlayerEvents.loggedIn(event => {
    try { loginAt[String(event.player.getUUID())] = now(event.server) } catch (err) { console.error(`little_star: onboarding login failed: ${err}`) }
  })

  // A warm line when each welcome quest completes.
  FTBQuestsEvents.completed(event => {
    try {
      const code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
      const quest = QUEST_KEYS[code]
      if (!quest) return
      event.onlineMembers.forEach(p => {
        const tour = tourOf(p)
        if (tour.getBoolean(`q_${quest}`)) return
        tour.putBoolean(`q_${quest}`, true)
        tour.putLong('last', now(p.server))
        say(p, `quest.${quest}`)
      })
    } catch (err) {
      console.error(`little_star: onboarding quest line failed: ${err}`)
    }
  })

  ServerEvents.commandRegistry(event => {
    const Commands = event.commands
    event.register(Commands.literal('littlestar')
      .then(Commands.literal('tour').requires(s => s.hasPermission(2))
        .then(Commands.literal('reset').executes(ctx => {
          const player = ctx.source.getPlayerOrException()
          player.persistentData.remove(KEY)
          player.persistentData.putBoolean('littleStarHello', false)
          return 1
        }))))
  })
})()
