// priority: 80
// Littlestar's album rewards, all cosmetic (docs/knowledge/little-star.md,
// section 2). They hang on album.js through global.littleStar.album.onAward and
// a slow check of every online player, which also covers members who were away
// when the island earned them.
//   18 stickers  the festival pennant on the HUD gets a star (sky_hud.js)
//   27 stickers  every island member gets one star lamp (once each)
//   36 stickers  album_complete stage (the gold cover in the quest book) and
//                one night of the team's initials drawn in the island's sky
//   all secrets  her sleepy face on the HUD counter (sky_hud.js)
// State: server.persistentData.littleStar.rewards
//   lamp: { <island id>: { <player uuid>: true } }
//   names: { <player uuid>: last known name }   for the initials of members offline
//   constellation: { <island id>: { phase: pending | active | done, day } }
// API for other scripts: global.littleStar.rewards.sleepy(player) and
// .memberCounts(server, islandId) -> [{ name, n }], the stickers each member
// earned (for the credits roll).
// Admin: /littlestar rewards reset | night.
;(() => {
  const Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  if (!(global.littleStar && global.littleStar.album)) {
    console.error('little_star rewards: album.js did not load, rewards are off')
    return
  }
  // Looked up at call time, like every other Littlestar script.
  const album = () => global.littleStar.album
  const say = (player, key, args, opts) => global.littleStar.say(player, key, args, opts)
  const LAMP = 'modpack:star_lamp'
  const LAMP_AT = 27
  const PENNANT_AT = 18
  const COMPLETE_STAGE = 'album_complete'
  const SECRETS = ['her_name', 'stargazer', 'after_rain']
  const PASS_TICKS = 20       // constellation pass
  const CHECK_TICKS = 100     // per player catch-up
  const NIGHT_FROM = 13500, NIGHT_TO = 22500
  const HOME_RANGE = 96       // blocks from the island centre that count as "on the island"
  const MAX_INITIALS = 8
  const SKY_DISTANCE = 48     // the constellation hangs this far north of the island centre
  const SKY_HEIGHT = 40       // and this high above the viewers
  const PARTS = 3             // each pass draws a third of the points; end_rod lives ~3 passes

  // 5x7 letters, one string of bits per row; the star stands in for any other character.
  const FONT = {
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
    D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
    F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
    G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
    I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
    K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
    L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
    N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
    P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
    U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
    V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
    W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
    X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
    Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
    Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
    '*': ['00100', '00100', '01110', '11111', '01110', '01010', '10001']
  }

  function sub(parent, key) {
    if (!parent.contains(key)) parent.put(key, {})
    return parent.getCompound(key)
  }

  function root(server) {
    const data = server.persistentData
    if (!data.contains('littleStar')) data.put('littleStar', {})
    return sub(data.getCompound('littleStar'), 'rewards')
  }

  function teamOf(server, player) {
    const team = Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
    return team == null || team.isSpawn() ? null : team
  }

  function onlineMembers(server, island) {
    const out = []
    server.players.forEach(p => { if (album().islandOf(p) == island) out.push(p) })
    return out
  }

  function allSecrets(player) {
    return SECRETS.every(key => album().has(player, key))
  }

  // ---- 27: the star lamp, once for every member ----

  function giveLamp(player, island) {
    const got = sub(sub(root(player.server), 'lamp'), island)
    const id = String(player.getUUID())
    if (got.contains(id)) return
    player.give(Item.of(LAMP))
    got.putBoolean(id, true)
    say(player, 'modpack.rewards.lamp')
  }

  // ---- 36: the gold cover and the constellation ----

  function completeFor(player, island) {
    if (!player.stages.has(COMPLETE_STAGE)) player.stages.add(COMPLETE_STAGE)
    const constellation = sub(root(player.server), 'constellation')
    if (!constellation.contains(island)) constellation.put(island, { phase: 'pending', day: 0 })
  }

  function initialOf(name) {
    const m = /[A-Za-z0-9]/.exec(String(name))
    return m ? m[0].toUpperCase() : '*'
  }

  // Initials of every team member, online or not, in name order.
  function initialsOf(server, team) {
    const names = sub(root(server), 'names')
    const out = []
    team.getPlayers().forEach(uuid => {
      let name = String(names.getString(String(uuid)))
      if (name == '') {
        try {
          const profile = server.getProfileCache().get(uuid)
          if (profile.isPresent()) name = String(profile.get().getName())
        } catch (err) { /* unknown member: skip */ }
      }
      if (name != '') out.push(name)
    })
    out.sort()
    return out.slice(0, MAX_INITIALS).map(initialOf)
  }

  // Points of the initials, a vertical plane north of the island centre: facing
  // north, east is to the right, so the letters read left to right.
  function constellationPoints(initials, cx, cz, baseY) {
    const n = initials.length
    const s = n <= 4 ? 2.0 : 1.4
    const letterW = 5 * s
    const gap = 2 * s
    const total = n * letterW + (n - 1) * gap
    const x0 = cx - total / 2
    const points = []
    initials.forEach((ch, i) => {
      const rows = FONT[ch] || FONT['*']
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (rows[r].charAt(c) != '1') continue
          points.push([x0 + i * (letterW + gap) + c * s, baseY + (6 - r) * s, cz - SKY_DISTANCE])
        }
      }
    })
    return points
  }

  let pass = 0
  function constellationPass(server) {
    const constellation = sub(root(server), 'constellation')
    if (constellation.size() == 0) return
    const level = server.overworld()
    const dayTime = level.getDayTime()
    const tod = dayTime % 24000
    const day = Math.floor(dayTime / 24000)
    const night = tod >= NIGHT_FROM && tod < NIGHT_TO
    // Group the islanders standing on their own island by island.
    const groups = {}
    server.players.forEach(p => {
      if (String(p.level.dimension) != 'minecraft:overworld') return
      const team = teamOf(server, p)
      if (team == null || team.getIsland() == null) return
      const island = String(team.getId())
      if (!constellation.contains(island)) return
      const center = team.getIsland().getCenter()
      const dx = Number(p.getX()) - center.getX(), dz = Number(p.getZ()) - center.getZ()
      if (dx * dx + dz * dz > HOME_RANGE * HOME_RANGE) return
      if (!groups[island]) groups[island] = { team: team, cx: center.getX(), cz: center.getZ(), viewers: [], y: Number(p.getY()) }
      groups[island].viewers.push(p)
    })
    pass++
    Object.keys(groups).forEach(island => {
      const g = groups[island]
      const state = constellation.getCompound(island)
      const phase = String(state.getString('phase'))
      if (phase == 'done') return
      if (phase == 'pending') {
        if (!night) return
        state.putString('phase', 'active')
        state.putInt('day', day)
        g.viewers.forEach(p => say(p, 'modpack.rewards.constellation'))
      } else if (state.getInt('day') != day || !night) {
        state.putString('phase', 'done')
        return
      }
      const initials = initialsOf(server, g.team)
      if (initials.length == 0) return
      const baseY = Math.floor(g.y / 8) * 8 + SKY_HEIGHT
      const viewers = `@a[x=${Math.round(g.cx)},y=${Math.round(g.y)},z=${Math.round(g.cz)},distance=..200]`
      constellationPoints(initials, g.cx, g.cz, baseY).forEach((pt, i) => {
        if (i % PARTS != pass % PARTS) return
        server.runCommandSilent(`execute in minecraft:overworld run particle minecraft:end_rod ${pt[0].toFixed(1)} ${pt[1].toFixed(1)} ${pt[2].toFixed(1)} 0.12 0.12 0.12 0 3 force ${viewers}`)
      })
    })
  }

  // ---- Hooks ----

  album().onAward((player, key, n, island) => {
    try {
      const server = player.server
      const members = onlineMembers(server, island)
      if (n == PENNANT_AT) members.forEach(p => say(p, 'modpack.rewards.pennant'))
      if (n >= LAMP_AT) members.forEach(p => giveLamp(p, island))
      if (n == album().total) {
        members.forEach(p => { completeFor(p, island); say(p, 'modpack.rewards.gold') })
      }
      if (SECRETS.indexOf(key) >= 0 && allSecrets(player)) members.forEach(p => say(p, 'modpack.rewards.sleepy'))
    } catch (err) {
      console.error(`little_star rewards: award hook failed on ${key}: ${err}`)
    }
  })

  // Members who were away get the lamp and the gold cover now.
  function check(server) {
    server.players.forEach(player => {
      try {
        const island = album().islandOf(player)
        if (island == null) return
        const names = sub(root(server), 'names')
        const id = String(player.getUUID())
        const name = String(player.getName().getString())
        if (String(names.getString(id)) != name) names.putString(id, name)
        const n = album().count(player)
        if (n >= LAMP_AT) giveLamp(player, island)
        if (n >= album().total) completeFor(player, island)
      } catch (err) {
        console.error(`little_star rewards: check failed for ${player.getName().getString()}: ${err}`)
      }
    })
  }

  let ticks = 0
  ServerEvents.tick(event => {
    ticks++
    try {
      if (ticks % PASS_TICKS == 0) constellationPass(event.server)
      if (ticks % CHECK_TICKS == 0) check(event.server)
    } catch (err) {
      console.error(`little_star rewards: tick failed: ${err}`)
    }
  })

  PlayerEvents.loggedIn(event => {
    try { check(event.server) } catch (err) { console.error(`little_star rewards: login check failed: ${err}`) }
  })

  // Test only: take the island's rewards back, or start tonight's constellation.
  ServerEvents.commandRegistry(event => {
    const Commands = event.commands
    const op = source => source.hasPermission(2)
    event.register(Commands.literal('littlestar')
      .then(Commands.literal('rewards').requires(op)
        .then(Commands.literal('reset').executes(ctx => {
          const player = ctx.source.getPlayerOrException()
          const island = album().islandOf(player)
          if (island == null) return 0
          const rewards = root(player.server)
          sub(rewards, 'lamp').put(island, {})
          sub(rewards, 'constellation').remove(island)
          onlineMembers(player.server, island).forEach(p => p.stages.remove(COMPLETE_STAGE))
          return 1
        }))
        .then(Commands.literal('night').executes(ctx => {
          const player = ctx.source.getPlayerOrException()
          const island = album().islandOf(player)
          if (island == null) return 0
          sub(root(player.server), 'constellation').put(island, { phase: 'pending', day: 0 })
          return 1
        }))))
  })

  global.littleStar.rewards = {
    sleepy: player => {
      try { return allSecrets(player) } catch (err) { return false }
    },
    memberCounts: (server, island) => {
      const counts = {}
      const book = server.persistentData.getCompound('littleStar').getCompound('album').getCompound(String(island))
      book.getAllKeys().forEach(key => {
        const who = String(book.getCompound(String(key)).getString('who'))
        if (who != '') counts[who] = (counts[who] || 0) + 1
      })
      return Object.keys(counts).map(name => ({ name: name, n: counts[name] })).sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1))
    }
  }
})()
