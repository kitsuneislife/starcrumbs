// priority: 90
// The Commons (P13 L25, docs/knowledge/world-commons.md): own islands close to
// the hub, 256 blocks apart (config/skyblockbuilder/world.json5, D-253).
// - First join (D-254, D-322): a new player stays at the hub until they touch
//   its waystone (Littlestar points at it); then she says they are off, and a
//   few seconds later they get their own island. After 2 minutes without a
//   touch she takes them anyway. Either way the hub waystone is activated for
//   them, so they can come back. A player who got an island another way (the
//   Welcome quest, a friend's invite) is only settled, with no trip and no
//   line. Friends still share one island through /skyblock invite and accept.
// - Home climate (D-255): every island gets plains in a 96-block square at all
//   heights (vanilla /fillbiome), once, so seasons and crops match for every
//   team (D-007) whatever biome the terrain gives.
// - Home radius (D-256): global.commonsHomeRadius() is half the island
//   distance (128), read from Skyblock Builder; the act 2 and act 3 home checks
//   use it.
// - Raids off (D-257) and the co-op stages of tools/quests/coop.l25.jsonc
//   (D-260): coop_neighbours, coop_bridge, coop_lights.
// Admin and tests: /commons selftest | island <name> | plains <x> <z> | born <player>.
;(() => {
  let Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
  let WorldConfig = Java.loadClass('de.melanx.skyblockbuilder.config.common.WorldConfig')
  let LightLayer = Java.loadClass('net.minecraft.world.level.LightLayer')
  let UUID = Java.loadClass('java.util.UUID')
  let AABB = Java.loadClass('net.minecraft.world.phys.AABB')
  let WitherBoss = Java.loadClass('net.minecraft.world.entity.boss.wither.WitherBoss')
  let PlayerWaystones = Java.loadClass('net.blay09.mods.waystones.core.PlayerWaystoneManager')

  let BORN_KEY = 'commonsBorn'    // player flag: the first-join island was handled
  let LEAVING_KEY = 'commonsLeaving'  // player flag: on the way from the hub (onboarding.js reads it)
  let HUB_WAIT = 2400             // ticks at the hub before Littlestar takes a new player home anyway
  let GO_DELAY = 80               // ticks from her "off to your island" line to the trip
  let RETRY_DELAY = 300           // ticks between failed tries
  let BORN_TRIES = 3
  let LOOP = 20
  let PLAINS_EVERY = 100
  let PLAINS_KEY = 'commonsPlains'   // server data: island id -> 1 done, -n failed tries
  let PLAINS_FROM = -42           // square from the template origin (the spark island is 13 wide)
  let PLAINS_SIZE = 96
  let PLAINS_STEP = 32            // /fillbiome takes at most 32768 blocks: 32 x 32 x 32 boxes
  let PLAINS_TRIES = 3
  let COMMONS_RADIUS = 1000       // the Commons disc (charter contract with L24 and L27)
  let COOP_EVERY = 100
  let NEAR = 24                   // blocks: "at" an island centre or a bridge midpoint
  let NEIGHBOUR_MAX = 1.5         // island distances: side and diagonal neighbours
  let LIGHT_MIN = 10              // block light on a lit bridge
  let NIGHT_FROM = 13000, NIGHT_TO = 23000

  let pending = {}   // player uuid -> { due: game time, tries, going: the trip is set }
  let ticks = 0

  function islandDistance() { return Number(WorldConfig.islandDistance) }
  function homeRadius() { return Math.floor(islandDistance() / 2) }
  global.commonsIslandDistance = islandDistance
  global.commonsHomeRadius = homeRadius

  function data(server) { return Skyblock.get(server.overworld()) }

  function islandOf(server, player) {
    let team = data(server).getTeamFromPlayer(player.getUuid())
    return team == null || team.isSpawn() || team.getIsland() == null ? null : team
  }

  function now(server) { return Number(server.tickCount) }

  // coop_bridge and coop_lights are album stickers (sky_road, sky_lights):
  // the album speaks for them, so Littlestar never says two lines at once.
  let SPOKEN = { coop_neighbours: true }

  function stage(player, name) {
    if (player.stages.has(name)) return
    player.stages.add(name)
    if (SPOKEN[name]) global.littleStar.say(player, `starcrumbs.commons.${name}`)
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
    } catch (err) {
      console.warn(`commons: stage task check skipped: ${err}`)
    }
  }

  // ---- Home climate ----

  function plainsMap(server) {
    let root = server.persistentData
    if (!root.contains(PLAINS_KEY)) root.put(PLAINS_KEY, {})
    return root.getCompound(PLAINS_KEY)
  }

  // Plains in a square around a template origin, at every height. Loads the
  // chunks first (fillbiome refuses unloaded ones) and returns true when samples
  // at the corners, the middle, the floor and the ceiling all read plains.
  // Idempotent: plains over plains changes nothing.
  function plainsAt(server, ox, oz) {
    let level = server.overworld()
    let x0 = ox + PLAINS_FROM, z0 = oz + PLAINS_FROM
    let x1 = x0 + PLAINS_SIZE - 1, z1 = z0 + PLAINS_SIZE - 1
    let yMin = level.getMinBuildHeight(), yMax = level.getMaxBuildHeight() - 1
    for (let cx = x0 >> 4; cx <= x1 >> 4; cx++) {
      for (let cz = z0 >> 4; cz <= z1 >> 4; cz++) level.getChunk(cx, cz)
    }
    for (let x = x0; x <= x1; x += PLAINS_STEP) {
      for (let z = z0; z <= z1; z += PLAINS_STEP) {
        for (let y = yMin; y <= yMax; y += PLAINS_STEP) {
          let xe = Math.min(x + PLAINS_STEP - 1, x1), ze = Math.min(z + PLAINS_STEP - 1, z1), ye = Math.min(y + PLAINS_STEP - 1, yMax)
          server.runCommandSilent(`execute in minecraft:overworld run fillbiome ${x} ${y} ${z} ${xe} ${ye} ${ze} minecraft:plains`)
        }
      }
    }
    let ok = true
    ;[[x0, z0], [x1, z1], [x0, z1], [x1, z0], [ox, oz]].forEach(p => {
      ;[yMin, 64, yMax].forEach(y => {
        if (server.runCommandSilent(`execute in minecraft:overworld if biome ${p[0]} ${y} ${p[1]} minecraft:plains`) < 1) ok = false
      })
    })
    return ok
  }

  function plainsFor(server, team) {
    let map = plainsMap(server)
    let id = String(team.getId())
    let state = map.contains(id) ? map.getInt(id) : 0
    if (state == 1 || state <= -PLAINS_TRIES) return
    let c = team.getIsland().getCenter()
    if (plainsAt(server, c.getX(), c.getZ())) {
      map.putInt(id, 1)
      return
    }
    map.putInt(id, state - 1)
    if (state - 1 <= -PLAINS_TRIES) console.error(`commons: plains failed ${PLAINS_TRIES} times for island ${team.getName()} at ${c.getX()} ${c.getZ()}`)
  }

  // Every island, however it was made (first join, the claim quest, an
  // operator), gets its plains once; one island per pass.
  function plainsPass(server) {
    let map = plainsMap(server)
    let next = null
    data(server).getTeams().forEach(team => {
      if (next != null || team.isSpawn() || team.getIsland() == null) return
      let id = String(team.getId())
      let state = map.contains(id) ? map.getInt(id) : 0
      if (state != 1 && state > -PLAINS_TRIES) next = team
    })
    if (next != null) plainsFor(server, next)
  }

  // ---- First join ----

  // The hub waystone "The Commons" (waystones.js) joins the player's list, so
  // they can always come back, even if they never touched it.
  function rememberHub(server, player) {
    try {
      let hub = global.hubWaystone(server)
      if (hub == null || hub.waystone == null) return
      if (!PlayerWaystones.isWaystoneActivated(player, hub.waystone)) PlayerWaystones.activateWaystone(player, hub.waystone)
    } catch (err) {
      console.warn(`commons: could not activate the hub waystone for ${player.getName().getString()}: ${err}`)
    }
  }

  // speak: Littlestar welcomes the player home (only after our own trip; an
  // island from the Welcome quest has the quest's own line).
  function born(server, player, speak) {
    let pd = player.persistentData
    pd.putBoolean(BORN_KEY, true)
    pd.remove(LEAVING_KEY)
    rememberHub(server, player)
    let team = islandOf(server, player)
    if (team == null) return false
    plainsFor(server, team)
    let c = team.getIsland().getCenter()
    if (Math.sqrt(c.getX() * c.getX() + c.getZ() * c.getZ()) > COMMONS_RADIUS - 64) {
      console.warn(`commons: island ${team.getName()} at ${c.getX()} ${c.getZ()} lies past the Commons (D-253: 24 to 29 teams fit)`)
    }
    if (!speak) return true
    global.littleStar.say(player, 'starcrumbs.commons.born')
    player.tell(Text.translate('starcrumbs.commons.share').gray())
    return true
  }

  // Runs Skyblock Builder's own create command as the player, so its hooks,
  // starter kit (inventory.json5: per team) and teleport all apply. The island
  // is named after the player unless that name is taken.
  function createFor(server, player) {
    if (islandOf(server, player) != null) return born(server, player, true)
    let name = String(player.getName().getString())
    let arg = data(server)['teamExists(java.lang.String)'](name) ? '' : ` "${name}"`
    server.runCommandSilent(`execute as ${player.getUuid()} in minecraft:overworld run skyblock create${arg}`)
    if (islandOf(server, player) == null) return false
    return born(server, player, true)
  }

  // The trip is set: Littlestar says so, and the island comes GO_DELAY later.
  function leaveHub(server, player, entry) {
    entry.going = true
    entry.due = now(server) + GO_DELAY
    player.persistentData.putBoolean(LEAVING_KEY, true)
    global.littleStar.say(player, 'starcrumbs.onboarding.hub.off')
  }

  PlayerEvents.loggedIn(event => {
    try {
      let player = event.player
      if (player.persistentData.getBoolean(BORN_KEY)) return
      if (islandOf(event.server, player) != null) {
        player.persistentData.putBoolean(BORN_KEY, true)
        return
      }
      // A player who logged out mid-trip leaves on the next login straight away.
      let going = player.persistentData.getBoolean(LEAVING_KEY)
      pending[String(player.getUuid())] = { due: now(event.server) + (going ? GO_DELAY : HUB_WAIT), tries: 0, going: going }
    } catch (err) {
      console.error(`commons: first-join check failed: ${err}`)
    }
  })

  // Touching the hub waystone (Waystones activates it for the player on the
  // same click) sets the trip home.
  BlockEvents.rightClicked(event => {
    try {
      let player = event.player
      if (player == null || event.level.isClientSide()) return
      let entry = pending[String(player.getUuid())]
      if (entry == null || entry.going) return
      if (String(event.block.id) != 'waystones:waystone' || !global.commonsHub.contains(event.block.pos)) return
      if (String(event.level.dimension) != 'minecraft:overworld') return
      leaveHub(player.server, player, entry)
    } catch (err) {
      console.error(`commons: hub waystone touch failed: ${err}`)
    }
  })

  function bornPass(server) {
    let t = now(server)
    Object.keys(pending).forEach(id => {
      let entry = pending[id]
      let player = server.getPlayerList().getPlayer(UUID.fromString(id))
      // Offline: the next login tries again (the flag is still unset).
      if (player == null || player.persistentData.getBoolean(BORN_KEY)) { delete pending[id]; return }
      // An island from elsewhere (the Welcome quest, a friend's invite): settle, no trip.
      if (islandOf(server, player) != null) {
        born(server, player, false)
        delete pending[id]
        return
      }
      if (t < entry.due) return
      // The hub wait ran out with no touch: Littlestar takes them anyway.
      if (!entry.going) return leaveHub(server, player, entry)
      try {
        if (createFor(server, player)) { delete pending[id]; return }
      } catch (err) {
        console.error(`commons: island for ${player.getName().getString()} failed: ${err}`)
      }
      entry.tries++
      entry.due = t + RETRY_DELAY
      if (entry.tries >= BORN_TRIES) {
        delete pending[id]
        player.persistentData.remove(LEAVING_KEY)
        console.error(`commons: no island for ${player.getName().getString()} after ${BORN_TRIES} tries; the Welcome claim quest still creates one`)
      }
    })
  }

  // ---- Co-op across the sky ----

  function onGround(player) {
    if (player.isSpectator() || player.getAbilities().flying || player.isFallFlying()) return false
    return player.onGround() || player.isPassenger()
  }

  function coopPass(server) {
    let level = server.overworld()
    let tod = level.getDayTime() % 24000
    let night = tod >= NIGHT_FROM && tod < NIGHT_TO
    let teams = []
    data(server).getTeams().forEach(team => {
      if (team.isSpawn() || team.getIsland() == null) return
      let c = team.getIsland().getCenter()
      teams.push({ id: String(team.getId()), x: c.getX(), z: c.getZ() })
    })
    let maxD = islandDistance() * NEIGHBOUR_MAX
    let maxSq = maxD * maxD
    server.players.forEach(p => {
      if (String(p.level.dimension) != 'minecraft:overworld') return
      let own = islandOf(server, p)
      if (own == null) return
      let ownId = String(own.getId())
      let oc = own.getIsland().getCenter()
      let px = Number(p.getX()), pz = Number(p.getZ())
      teams.forEach(o => {
        if (o.id == ownId) return
        let dx = px - o.x, dz = pz - o.z
        if (dx * dx + dz * dz <= NEAR * NEAR) stage(p, 'coop_neighbours')
        let nx = o.x - oc.getX(), nz = o.z - oc.getZ()
        if (nx * nx + nz * nz > maxSq) return
        // The midpoint between two neighbours is open sky: standing or riding
        // there means someone built the way across.
        let mx = (o.x + oc.getX()) / 2 - px, mz = (o.z + oc.getZ()) / 2 - pz
        if (mx * mx + mz * mz > NEAR * NEAR || !onGround(p)) return
        stage(p, 'coop_bridge')
        if (night && level.getBrightness(LightLayer.BLOCK, p.blockPosition()) >= LIGHT_MIN) stage(p, 'coop_lights')
      })
    })
  }

  // ---- Loops ----

  ServerEvents.loaded(event => {
    // D-257: raids would bring pillager waves to islands 256 blocks apart.
    event.server.runCommandSilent('gamerule disableRaids true')
  })

  ServerEvents.tick(event => {
    if (++ticks % LOOP != 0) return
    let server = event.server
    try { bornPass(server) } catch (err) { console.error(`commons: first-join pass failed: ${err}`) }
    if (ticks % PLAINS_EVERY == 0) {
      try { plainsPass(server) } catch (err) { console.error(`commons: plains pass failed: ${err}`) }
    }
    if (ticks % COOP_EVERY == 0) {
      try { coopPass(server) } catch (err) { console.error(`commons: co-op pass failed: ${err}`) }
    }
  })

  // ---- Admin and self-test ----

  function selftest(server) {
    let lines = []
    let check = (name, fn) => {
      let ok = false
      try { ok = !!fn() } catch (err) { name = `${name} (threw ${err})` }
      lines.push(`TEST ${ok ? 'PASS' : 'FAIL'} commons ${name}`)
    }
    check('island distance is 256', () => islandDistance() == 256)
    check('home radius is 128', () => homeRadius() == 128)
    check('raids are off', () => server.runCommandSilent('gamerule disableRaids') == 1)
    let made = []
    data(server).getTeams().forEach(team => {
      if (!team.isSpawn() && String(team.getName()).startsWith('l25 test')) made.push(team)
    })
    check('two test islands exist', () => made.length >= 2)
    if (made.length >= 2) {
      let a = made[0].getIsland().getCenter(), b = made[1].getIsland().getCenter()
      check('neighbour islands sit one island distance apart', () => { let dx = a.getX() - b.getX(), dz = a.getZ() - b.getZ(); return dx * dx + dz * dz == 256 * 256 })
      let map = plainsMap(server)
      check('test islands got plains', () => map.getInt(String(made[0].getId())) == 1 && map.getInt(String(made[1].getId())) == 1)
    }
    // A Wither tagged l25w by tools/tests/p13-l25.txt, born in cell (1,0).
    let wither = null
    server.overworld().getEntitiesOfClass(WitherBoss, new AABB(0, -200, -250, 520, 600, 260)).forEach(e => { if (wither == null && e.getTags().contains('l25w')) wither = e })
    check('a test wither exists', () => wither != null)
    if (wither != null) {
      let away = global.commonsGuardAway
      check('the wither may break blocks in its own cell', () => !away(wither, wither.getX(), wither.getZ()))
      check('the wither breaks nothing in the next island cell', () => away(wither, wither.getX() + 256, wither.getZ()))
      check('the wither is vanilla in the Wilds', () => !away(wither, 3000, 3000))
    }
    return lines
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    event.register(Commands.literal('commons')
      .then(Commands.literal('selftest').requires(s => s.hasPermission(2)).executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL commons selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(Commands.literal('island').requires(s => s.hasPermission(2))
        .then(Commands.argument('name', Arguments.STRING.create(event)).executes(ctx => {
          let team = data(ctx.source.getServer()).createTeam(Arguments.STRING.getResult(ctx, 'name'))
          return team == null ? 0 : 1
        })))
      .then(Commands.literal('plains').requires(s => s.hasPermission(2))
        .then(Commands.argument('x', Arguments.INTEGER.create(event))
          .then(Commands.argument('z', Arguments.INTEGER.create(event)).executes(ctx => {
            return plainsAt(ctx.source.getServer(), Arguments.INTEGER.getResult(ctx, 'x'), Arguments.INTEGER.getResult(ctx, 'z')) ? 1 : 0
          }))))
      .then(Commands.literal('born').requires(s => s.hasPermission(2))
        .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
          let player = Arguments.PLAYER.getResult(ctx, 'player')
          player.persistentData.putBoolean(BORN_KEY, false)
          return createFor(ctx.source.getServer(), player) ? 1 : 0
        }))))
  })
})()
