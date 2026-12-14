// priority: 85
// Littlestar as the player's first friend (docs/knowledge/little-star.md,
// section 8, lote E). She greets at the hub, reacts to the welcome quests,
// gives two first-day tips on the island (each fired by a real event, said
// once, only when she has been quiet a while) and greets a friend who moves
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
  let Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  let KEY = 'littleStarTour'
  let SWEEP_TICKS = 20
  let LOGIN_WAIT = 100      // let the client settle before the hub greeting
  let GAP = 12000           // at most one tip per 10 minutes
  let QUIET_MS = 600000     // and only after 10 minutes without any line of hers
  let COBBLE_FALLBACK = 4800
  let DUSK_FROM = 11000, NIGHT_TO = 23000
  let STEPS = ['hub', 'act1', 'cobble', 'album', 'dusk', 'sky', 'stirs']
  // Welcome quest ids: SHA-256 of "starcrumbs:quest/welcome/<key>", see
  // Get-QuestId in tools/build-quests.ps1. Keys never change, so these stay.
  let QUEST_KEYS = {
    // Only the claim is a key moment; the other welcome quests speak for themselves.
    '34F92A4173A5D7BD': 'claim'
  }
  let BOOK = 'ftbquests:book'
  let BOOK_KEY = 'questBookGiven'   // player.persistentData, survives respawn
  let MAIN_SLOTS = 36               // hotbar 0-8, then the main inventory
  let ALL_SLOTS = 41                // plus armour 36-39 and the off hand 40
  let loginAt = {}   // player uuid -> game time of the login

  function say(player, key, args, opts) {
    global.littleStar.say(player, `starcrumbs.onboarding.${key}`, args || [], opts || {})
  }

  // Level.getGameTime() is not reachable from Rhino at runtime; LevelData is.
  function now(server) { return server.overworld().getLevelData().getGameTime() }

  function tourOf(player) {
    let pd = player.persistentData
    if (!pd.contains(KEY)) pd.put(KEY, {})
    return pd.getCompound(KEY)
  }

  function islandTeam(player) {
    let team = Skyblock.get(player.server.overworld()).getTeamFromPlayer(player.getUuid())
    return team == null || team.isSpawn() ? null : team
  }

  function islandId(player) {
    let team = islandTeam(player)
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
    // commons.js takes the player home once they touch the hub waystone
    // (D-322); one who already did needs no pointer.
    if (!player.persistentData.getBoolean('commonsLeaving')) say(player, 'hub.waystone')
    mark(player, tour, 'hub')
  }

  function loginReady(player) {
    let t = loginAt[String(player.getUuid())]
    return t == null || now(player.server) - t >= LOGIN_WAIT
  }

  // One day-one step on the island, if its event happened and the gap passed.
  function tourStep(player, tour) {
    let level = player.level
    if (String(level.dimension) != 'minecraft:overworld') return
    let t = now(player.server)
    if (t - tour.getLong('last') < GAP) return
    // Any other line of hers (an event, a sticker, a hint) earns ten quiet minutes.
    if (global.littleStar.quietFor(player) < QUIET_MS) return
    let dayTime = level.getDayTime()
    let tod = dayTime % 24000
    let night = tod >= DUSK_FROM && tod < NIGHT_TO
    let done = s => tour.getBoolean(s)
    let fire = (step, key) => { say(player, key); mark(player, tour, step) }

    if (!done('dusk') && night) return fire('dusk', 'tour.dusk')
    if (!done('cobble') && (holdingLava(player) || (t - tour.getLong('arrived') >= COBBLE_FALLBACK && carriesLava(player)))) return fire('cobble', 'tour.cobble')
  }

  // The quest book (D-350): on the player's first island, however they got
  // there (the hub trip, the Welcome quest, a friend's invite), once per
  // player. It goes to the first hotbar slot; whatever the starter kit put
  // there moves to the first free slot. A full inventory gets it like any
  // gift. A player who already carries one only gets the flag. The flag is
  // set first, so a failure cannot repeat every sweep; it falls back to give.
  function questBook(player, tour) {
    let pd = player.persistentData
    if (pd.getBoolean(BOOK_KEY)) return
    pd.putBoolean(BOOK_KEY, true)
    let inv = player.inventory
    try {
      for (let i = 0; i < ALL_SLOTS; i++) if (String(inv.getStackInSlot(i).id) == BOOK) return
      let first = inv.getStackInSlot(0)
      let free = first.isEmpty() ? 0 : -1
      for (let i = 1; i < MAIN_SLOTS && free < 0; i++) if (inv.getStackInSlot(i).isEmpty()) free = i
      if (free < 0) {
        player.give(Item.of(BOOK))
      } else {
        if (free > 0) inv.setStackInSlot(free, first.copy())
        inv.setStackInSlot(0, Item.of(BOOK))
      }
    } catch (err) {
      console.error(`little_star: quest book slot failed for ${player.getName().getString()}: ${err}`)
      player.give(Item.of(BOOK))
    }
    say(player, 'island.quest_book')
    tour.putLong('last', now(player.server))
  }

  // A friend moved in: the newcomer is greeted, the island hears the name.
  function moved(player, tour, id) {
    let team = islandTeam(player)
    let size = 1
    try { size = team.getPlayers().size() } catch (err) { console.error(`little_star: onboarding team size failed: ${err}`) }
    if (size < 2) return
    say(player, 'join.hello')
    let name = String(player.getName().getString())
    player.server.players.forEach(p => {
      if (p != player && sameIsland(p, id)) say(p, 'join.moved_in', [name])
    })
    tour.putLong('last', now(player.server))
  }

  function sweep(server) {
    server.players.forEach(player => {
      try {
        let tour = tourOf(player)
        if (!tour.contains('island')) {
          init(player, tour)
          if (tour.getString('island') != '') tour.putLong('arrived', now(server))
        }
        let id = islandId(player)
        let was = String(tour.getString('island'))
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
          questBook(player, tour)
          return
        }
        questBook(player, tour)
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
    try { loginAt[String(event.player.getUuid())] = now(event.server) } catch (err) { console.error(`little_star: onboarding login failed: ${err}`) }
  })

  // A warm line when each welcome quest completes.
  FTBQuestsEvents.completed(event => {
    try {
      let code = String(event.object.codeString).replace(/[^0-9a-fA-F]/g, '').toUpperCase()
      let quest = QUEST_KEYS[code]
      if (!quest) return
      event.onlineMembers.forEach(p => {
        let tour = tourOf(p)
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
    let Commands = event.commands
    event.register(Commands.literal('littlestar')
      .then(Commands.literal('tour').requires(s => s.hasPermission(2))
        .then(Commands.literal('reset').executes(ctx => {
          let player = ctx.source.getPlayerOrException()
          player.persistentData.remove(KEY)
          player.persistentData.putBoolean('littleStarHello', false)
          return 1
        }))))
  })
})()
