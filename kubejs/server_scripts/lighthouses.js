// priority: 0
// The Wilds lighthouses (D-390 to D-393, docs/knowledge/hub-wilds.md
// "Lighthouses"). Four lighthouse islets stand just outside the ring of home
// islands; each lights its lamp room at dusk and in storms, and its waystone
// is a one-way door to the matching edge of the Wilds.
// - Sites: kubejs/startup_scripts/lighthouse_guard.js (global.lighthouseSites),
//   which also keeps explosions out of the boxes.
// - Template: tools/islands/lighthouse.txt, built by
//   `pwsh tools/build-island.ps1 -Name lighthouse -Js` into
//   kubejs/server_scripts/islands/lighthouse.js. This script places it with
//   /setblock on the first start of a world (turned and recoloured per site),
//   then names each waystone ("North Light"...) and makes it Global, so the hub
//   waystone and every warp lists them.
// - The door: a player with the stage lighthouse_keeper (the Wilds quest "The
//   Lighthouse Keeper", which opens with Act II) who uses a lighthouse
//   waystone without sneaking lands on a safe island top at the Wilds edge in
//   that lighthouse's direction. Sneaking (or no stage yet) opens the normal
//   waystone menu, which is the way back to the hub. Home from the Wilds: any
//   waystone, then "The Commons" (D-322).
// - Landing: searched in the background once per site and kept in
//   server.persistentData.lighthouses; checked again on every trip and
//   searched again if the ground changed. Never a column without ground.
// - Care: lamps follow the sky, fire is put out, players cannot break or place
//   in a box (operators can), and missing blocks come back when a player
//   comes near (at most every 10 minutes per site).
// - Hooks (D-393): a Star Shower night drops two stars by a player who sails
//   from a lighthouse (once a night); stages lighthouse_trip, lighthouse_<site>,
//   lighthouse_all and wilds_far_shore feed the quests and album stickers.
// Commands (op): /lighthouses selftest | go <site> | repair <site> | landing <site>.
;(() => {
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let Heightmap = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types')
  let Props = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties')
  let ParticleTypes = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
  let WaystoneManager = Java.loadClass('net.blay09.mods.waystones.core.WaystoneManager')
  let WaystoneSyncManager = Java.loadClass('net.blay09.mods.waystones.core.WaystoneSyncManager')
  let WaystoneOrigin = Java.loadClass('net.blay09.mods.waystones.api.WaystoneOrigin')
  let WorldConfig = Java.loadClass('de.melanx.skyblockbuilder.config.common.WorldConfig')

  let TEMPLATE = 'lighthouse'
  let DATA = 'lighthouses'
  let FRESH_TICKS = 12000          // a world younger than this gets its lighthouses over anything
  let START_TICK = 100
  let SETUP_EVERY = 40             // place one site, or set up one waystone
  let SEARCH_EVERY = 20            // check one landing candidate
  let SWEEP_EVERY = 40             // visits, the unlock line, the far shore
  let CARE_EVERY = 100             // lamps, fire, repairs
  let BEAM_EVERY = 4
  let WAYSTONE_TRIES = 30
  let VISIT_RANGE = 12
  let BEAM_RANGE = 160
  let REPAIR_RANGE = 64
  let REPAIR_EVERY_MS = 10 * 60 * 1000
  let PLACE_MARGIN = 4             // no placing within this many blocks of a box
  let FAR_SHORE = 2500             // stage wilds_far_shore: standing on ground this far out
  let NIGHT_FROM = 12500
  let NIGHT_TO = 23500
  let SHOWER_STARS = 2
  // KubeJS 6's Rhino has no Math.PI (docs/knowledge/pitfalls.md); a NaN yaw
  // makes the trip's /tp fail after its stages are given.
  let PI = 3.141592653589793
  // Landing candidates: along the site's direction from the hub, from just
  // inside the Wilds edge (land fades in from 1000 to 1250) outward, with
  // sideways offsets; the first safe one wins, so it is the nearest island.
  let R_FROM = 1050
  let R_TO = 2450
  let R_STEP = 35
  let LATERAL = [0, 32, -32, 64, -64]
  let LAMP = { x: 8, y: 19, z: 7 }  // the lamp room centre in the template
  let UNSAFE = {
    'minecraft:magma_block': true, 'minecraft:campfire': true, 'minecraft:soul_campfire': true,
    'minecraft:cactus': true, 'minecraft:sweet_berry_bush': true, 'minecraft:powder_snow': true,
    'minecraft:pointed_dripstone': true, 'minecraft:fire': true, 'minecraft:soul_fire': true,
    'minecraft:lava': true, 'minecraft:water': true, 'minecraft:bubble_column': true
  }
  let FIRES = { 'minecraft:fire': true, 'minecraft:soul_fire': true }
  let FACING = { north: 'east', east: 'south', south: 'west', west: 'north' }

  let cache = {}          // site key -> world blocks
  let searchIdx = {}      // site key -> next candidate
  let waystoneTries = {}
  let lastRepair = {}
  let cooldown = {}
  let warned = {}

  function sites() { return global.lighthouseSites || [] }
  function siteByKey(key) {
    let all = sites()
    for (let i = 0; i < all.length; i++) if (all[i].key == key) return all[i]
    return null
  }
  function idOf(state) { return String(state.getBlock().getId()) }
  function run(server, cmd) { return server.runCommandSilent(`execute in minecraft:overworld run ${cmd}`) }
  function isOverworld(level) { return String(level.dimension) == 'minecraft:overworld' }

  function data(server) {
    let root = server.persistentData
    if (!root.contains(DATA)) root.put(DATA, {})
    return root.getCompound(DATA)
  }

  function warnOnce(key, text) {
    if (warned[key]) return
    warned[key] = true
    console.warn(`lighthouses: ${text}`)
  }

  // ---- the template, turned and recoloured per site -------------------------

  function rotXZ(x, z, rot, n) {
    for (let i = 0; i < rot; i++) { let t = x; x = n - 1 - z; z = t }
    return [x, z]
  }

  function rotState(spec, rot) {
    let s = spec
    for (let i = 0; i < rot; i++) {
      s = s.replace(/facing=(north|east|south|west)/, (m, f) => `facing=${FACING[f]}`)
      s = s.replace(/axis=(x|z)/, (m, a) => `axis=${a == 'x' ? 'z' : 'x'}`)
      s = s.replace(/rotation=(\d+)/, (m, r) => `rotation=${(Number(r) + 4) % 16}`)
    }
    return s
  }

  function toWorld(site, tx, ty, tz, n) {
    let half = Math.floor(n / 2)
    let xz = rotXZ(tx, tz, site.rot, n)
    return { x: site.x - half + xz[0], y: global.lighthouseBox.y0 + ty, z: site.z - half + xz[1] }
  }

  // [{x, y, z, spec, nbt, id}] bottom up, or null when the template is missing.
  function siteBlocks(site) {
    if (cache[site.key]) return cache[site.key]
    let t = (global.islandTemplates || {})[TEMPLATE]
    if (!t) { warnOnce('template', 'the lighthouse template is not loaded (kubejs/server_scripts/islands/lighthouse.js)'); return null }
    let n = t.size[0]
    let list = []
    t.blocks.forEach(b => {
      let at = toWorld(site, b[0], b[1], b[2], n)
      let spec = rotState(String(b[3]).replace('minecraft:red_concrete', `minecraft:${site.colour}_concrete`), site.rot)
      list.push({ x: at.x, y: at.y, z: at.z, spec: spec, nbt: String(b[4]).replace('SITE', site.key), id: spec.split('[')[0] })
    })
    cache[site.key] = list
    return list
  }

  function lampCentre(site) {
    let t = (global.islandTemplates || {})[TEMPLATE]
    let at = toWorld(site, LAMP.x, LAMP.y, LAMP.z, t ? t.size[0] : 17)
    return { x: at.x + 0.5, y: at.y + 0.5, z: at.z + 0.5 }
  }

  function setblock(server, b) { run(server, `setblock ${b.x} ${b.y} ${b.z} ${b.spec}${b.nbt}`) }

  function loadSite(level, site) {
    let h = global.lighthouseBox.half
    for (let cx = (site.x - h) >> 4; cx <= (site.x + h) >> 4; cx++) {
      for (let cz = (site.z - h) >> 4; cz <= (site.z + h) >> 4; cz++) level.getChunk(cx, cz)
    }
  }

  function boxEmpty(level, site) {
    let box = global.lighthouseBox
    for (let x = site.x - box.half; x <= site.x + box.half; x++) {
      for (let y = box.y0; y <= box.y1; y++) {
        for (let z = site.z - box.half; z <= site.z + box.half; z++) {
          if (!level.getBlockState(new BlockPos(x, y, z)).isAir()) return false
        }
      }
    }
    return true
  }

  // Places a site: 'placed', or 'skipped' when an older world already has
  // blocks in the box (a player's build is never cleared).
  function place(server, site, force) {
    let level = server.overworld()
    let blocks = siteBlocks(site)
    if (blocks == null) return 'missing'
    loadSite(level, site)
    if (!force && level.getLevelData().getGameTime() > FRESH_TICKS && !boxEmpty(level, site)) return 'skipped'
    let box = global.lighthouseBox
    run(server, `fill ${site.x - box.half} ${box.y0} ${site.z - box.half} ${site.x + box.half} ${box.y1} ${site.z + box.half} minecraft:air`)
    blocks.forEach(b => setblock(server, b))
    return 'placed'
  }

  // ---- waystones -----------------------------------------------------------

  function waystonePos(site) {
    let blocks = siteBlocks(site) || []
    for (let i = 0; i < blocks.length; i++) {
      let b = blocks[i]
      if (b.id == 'waystones:waystone' && b.spec.indexOf('half=lower') >= 0) return new BlockPos(b.x, b.y, b.z)
    }
    return null
  }

  // Names the site's waystone and makes it Global; false until it can.
  function setupWaystone(server, site) {
    let level = server.overworld()
    let pos = waystonePos(site)
    if (pos == null) return false
    level.getChunk(pos.x >> 4, pos.z >> 4)
    if (idOf(level.getBlockState(pos)) != 'waystones:waystone') return false
    let manager = WaystoneManager.get(server)
    let found = manager.getWaystoneAt(level, pos)
    // A waystone placed by /setblock can come back as InvalidWaystone until its
    // block entity is initialised; treat that like "not found" and retry later.
    if (!found.isPresent() || !found.get().isValid()) {
      let be = level.getBlockEntity(pos)
      if (be != null && !be.getWaystone().isValid()) be.initializeWaystone(level, null, WaystoneOrigin.VILLAGE)
      found = manager.getWaystoneAt(level, pos)
    }
    if (!found.isPresent() || !found.get().isValid()) return false
    let waystone = found.get()
    if (String(waystone.getName()) != site.name || !waystone.isGlobal()) {
      waystone.setName(site.name)
      waystone.setGlobal(true)
      manager.updateWaystone(waystone)
      WaystoneSyncManager.sendWaystoneUpdateToAll(server, waystone)
      console.info(`lighthouses: the ${site.key} waystone at ${pos.x} ${pos.y} ${pos.z} is now the Global "${site.name}"`)
    }
    return true
  }

  function setupStep(server) {
    let d = data(server)
    let all = sites()
    for (let i = 0; i < all.length; i++) {
      let site = all[i]
      if (d.getBoolean(`placed_${site.key}`) || d.getBoolean(`skipped_${site.key}`)) continue
      let result = place(server, site, false)
      if (result == 'placed') {
        d.putBoolean(`placed_${site.key}`, true)
        console.info(`lighthouses: placed the ${site.key} lighthouse at ${site.x} ${site.z}`)
      } else if (result == 'skipped') {
        d.putBoolean(`skipped_${site.key}`, true)
        console.warn(`lighthouses: the ${site.key} site (${site.x} ${site.z}) already has blocks; not placed (an operator can run /lighthouses repair ${site.key})`)
      }
      return
    }
    for (let i = 0; i < all.length; i++) {
      let site = all[i]
      if (!d.getBoolean(`placed_${site.key}`) || d.getBoolean(`ws_${site.key}`)) continue
      let tries = (waystoneTries[site.key] || 0) + 1
      if (tries > WAYSTONE_TRIES) continue
      waystoneTries[site.key] = tries
      if (setupWaystone(server, site)) d.putBoolean(`ws_${site.key}`, true)
      else if (tries == WAYSTONE_TRIES) console.warn(`lighthouses: could not set up the ${site.key} waystone`)
    }
  }

  // ---- the safe landing at the Wilds edge ----------------------------------

  function candidates(site) {
    let len = Math.hypot(site.x, site.z)
    let ux = site.x / len, uz = site.z / len
    let list = []
    for (let r = R_FROM; r <= R_TO; r += R_STEP) {
      LATERAL.forEach(l => list.push([Math.round(ux * r - uz * l), Math.round(uz * r + ux * l)]))
    }
    return list
  }

  function topAt(level, x, z) {
    level.getChunk(x >> 4, z >> 4)
    return level.getHeight(Heightmap.MOTION_BLOCKING_NO_LEAVES, x, z)
  }

  // A safe spot on the ground at column x, z ({x, y, z} with y the feet), or
  // null: solid full ground with no fluid or hazard, two free blocks above,
  // at least three solid blocks under it, and level ground 3 blocks around (so
  // not a rim, a spike or a roof edge).
  function safeAt(level, x, z) {
    let min = level.getMinBuildHeight()
    let top = topAt(level, x, z)
    if (top < min + 16 || top > 300) return null
    let ground = new BlockPos(x, top - 1, z)
    let gs = level.getBlockState(ground)
    if (gs.isAir() || !gs.getFluidState().isEmpty() || UNSAFE[idOf(gs)] || !gs.isCollisionShapeFullBlock(level, ground)) return null
    for (let dy = 0; dy <= 1; dy++) {
      let s = level.getBlockState(new BlockPos(x, top + dy, z))
      if (s.blocksMotion() || !s.getFluidState().isEmpty() || UNSAFE[idOf(s)]) return null
    }
    for (let dy = 2; dy <= 4; dy++) {
      if (level.getBlockState(new BlockPos(x, top - dy, z)).isAir()) return null
    }
    let around = [[3, 0], [-3, 0], [0, 3], [0, -3]]
    for (let i = 0; i < around.length; i++) {
      let h = topAt(level, x + around[i][0], z + around[i][1])
      if (h < min + 16 || Math.abs(h - top) > 2) return null
    }
    return { x: x, y: top, z: z }
  }

  function storeLanding(server, site, spot) {
    data(server).put(`landing_${site.key}`, { x: spot.x, y: spot.y, z: spot.z })
    console.info(`lighthouses: the ${site.key} light lands at ${spot.x} ${spot.y} ${spot.z} (${Math.round(Math.hypot(spot.x, spot.z))} blocks out)`)
  }

  // Checks one candidate for the first placed site with no landing yet.
  function searchStep(server) {
    let d = data(server)
    let all = sites()
    for (let i = 0; i < all.length; i++) {
      let site = all[i]
      if (!d.getBoolean(`placed_${site.key}`) || d.contains(`landing_${site.key}`)) continue
      let list = candidates(site)
      let idx = searchIdx[site.key] || 0
      if (idx >= list.length) { warnOnce(`search_${site.key}`, `no safe landing found for the ${site.key} light`); continue }
      searchIdx[site.key] = idx + 1
      let spot = safeAt(server.overworld(), list[idx][0], list[idx][1])
      if (spot != null) storeLanding(server, site, spot)
      return
    }
  }

  // The site's landing, checked again now; null (and a new search) if gone.
  function landingFor(server, site) {
    let d = data(server)
    let key = `landing_${site.key}`
    if (!d.contains(key)) {
      if ((searchIdx[site.key] || 0) >= candidates(site).length) { searchIdx[site.key] = 0; warned[`search_${site.key}`] = false }
      return null
    }
    let c = d.getCompound(key)
    let spot = safeAt(server.overworld(), c.getInt('x'), c.getInt('z'))
    if (spot == null) {
      d.remove(key)
      searchIdx[site.key] = 0
      console.info(`lighthouses: the ${site.key} landing is no longer safe; searching again`)
    }
    return spot
  }

  // ---- the trip --------------------------------------------------------------

  function stage(player, name) {
    if (player.stages.has(name)) return false
    player.stages.add(name)
    return true
  }

  function checkQuests(player) {
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
    } catch (err) {
      console.warn(`lighthouses: stage task check skipped: ${err}`)
    }
  }

  // Facing away from the hub, toward the Wilds (yaw 0 is south, 180 north).
  function outwardYaw(site) {
    let len = Math.hypot(site.x, site.z)
    return Math.round(Math.atan2(-site.x / len, site.z / len) * 180 / PI)
  }

  function starSpot(level, spot) {
    let x = spot.x + Math.floor(Math.random() * 13) - 6
    let z = spot.z + Math.floor(Math.random() * 13) - 6
    let top = topAt(level, x, z)
    if (top < level.getMinBuildHeight() + 16 || Math.abs(top - spot.y) > 8) return [spot.x, spot.y, spot.z]
    return [x, top, z]
  }

  function showerBonus(server, player, spot) {
    let level = server.overworld()
    if (!global.isStarShowerNight || !global.starfallAt || !global.isStarShowerNight(level)) return
    let night = Math.floor(level.getDayTime() / 24000) + 1
    let pd = player.persistentData
    if (pd.getInt('lighthouseShowerNight') == night) return
    pd.putInt('lighthouseShowerNight', night)
    player.tell(Text.translate('starcrumbs.lighthouse.shower').aqua())
    // A function per star, so each callback keeps its own delay (Rhino's
    // loop `let` is not a fresh binding per iteration).
    let fall = delay => server.scheduleInTicks(delay, () => {
      try {
        let at = starSpot(level, spot)
        global.starfallAt(server, at[0], at[1], at[2])
      } catch (err) {
        console.warn(`lighthouses: shower star failed: ${err}`)
      }
    })
    for (let i = 0; i < SHOWER_STARS; i++) fall(60 + i * 100)
  }

  function trip(player, site, force) {
    let id = String(player.getUuid())
    let now = Date.now()
    if (!force && cooldown[id] && now - cooldown[id] < 3000) return false
    cooldown[id] = now
    let server = player.getServer()
    let spot = landingFor(server, site)
    if (spot == null) {
      player.setStatusMessage(Text.translate('starcrumbs.lighthouse.searching').yellow())
      return false
    }
    let name = player.username
    let x = spot.x + 0.5, z = spot.z + 0.5
    run(server, `particle minecraft:end_rod ${player.x} ${player.y + 1} ${player.z} 0.4 0.8 0.4 0.05 40`)
    run(server, `playsound minecraft:block.beacon.activate block @a ${player.x} ${player.y} ${player.z} 1 1.4`)
    run(server, `tp ${name} ${x} ${spot.y} ${z} ${outwardYaw(site)} 0`)
    run(server, `effect give ${name} minecraft:slow_falling 5 0 true`)
    server.scheduleInTicks(2, () => {
      run(server, `particle minecraft:end_rod ${x} ${spot.y + 1} ${z} 0.5 1 0.5 0.03 50`)
      run(server, `playsound minecraft:block.amethyst_block.chime block @a ${x} ${spot.y} ${z} 1.5 0.9`)
      player.setStatusMessage(Text.translate('starcrumbs.lighthouse.arrived', Text.translate(`starcrumbs.lighthouse.name.${site.key}`)).gold())
    })
    stage(player, 'lighthouse_trip')
    stage(player, `lighthouse_${site.key}`)
    if (sites().every(s => player.stages.has(`lighthouse_${s.key}`))) stage(player, 'lighthouse_all')
    checkQuests(player)
    showerBonus(server, player, spot)
    return true
  }

  function nearSite(player, range) {
    let box = global.lighthouseBox
    if (player.y < box.y0 - 8 || player.y > box.y1 + 8) return null
    let all = sites()
    for (let i = 0; i < all.length; i++) {
      if (Math.hypot(player.x - all[i].x, player.z - all[i].z) <= range) return all[i]
    }
    return null
  }

  // ---- sweeps ----------------------------------------------------------------

  function sweep(server) {
    server.getPlayerList().getPlayers().forEach(player => {
      if (!isOverworld(player.level)) return
      try {
        if (!player.stages.has('wilds_far_shore') && Math.hypot(player.x, player.z) > FAR_SHORE && player.onGround()) {
          stage(player, 'wilds_far_shore')
          checkQuests(player)
        }
        // The keeper quest completes on a visit once Act II has opened it.
        if (!player.stages.has('lighthouse_keeper') && nearSite(player, VISIT_RANGE) != null) {
          stage(player, 'lighthouse_visited')
          checkQuests(player)
        }
        if (player.stages.has('lighthouse_keeper') && stage(player, 'lighthouse_told') && global.littleStar && global.littleStar.say) {
          global.littleStar.say(player, 'starcrumbs.lighthouse.star.unlocked', [], { moment: true })
        }
      } catch (err) {
        console.warn(`lighthouses: sweep failed for ${player.username}: ${err}`)
      }
    })
  }

  function lit(level) {
    let time = level.getDayTime() % 24000
    return (time >= NIGHT_FROM && time <= NIGHT_TO) || level.isRaining()
  }

  function repair(server, site) {
    let level = server.overworld()
    let blocks = siteBlocks(site)
    if (blocks == null) return 0
    loadSite(level, site)
    let fixed = 0
    let waystoneGone = false
    blocks.forEach(b => {
      if (idOf(level.getBlockState(new BlockPos(b.x, b.y, b.z))) == b.id) return
      if (b.id == 'waystones:waystone') waystoneGone = true
      setblock(server, b)
      fixed++
    })
    if (waystoneGone) {
      data(server).putBoolean(`ws_${site.key}`, false)
      waystoneTries[site.key] = 0
    }
    if (fixed > 0) console.info(`lighthouses: repaired ${fixed} blocks of the ${site.key} lighthouse`)
    return fixed
  }

  // Lamps, fire and repairs for each placed site that is loaded.
  function care(server) {
    let level = server.overworld()
    let d = data(server)
    let wanted = lit(level)
    let box = global.lighthouseBox
    let players = server.getPlayerList().getPlayers()
    sites().forEach(site => {
      if (!d.getBoolean(`placed_${site.key}`)) return
      if (!level.isLoaded(new BlockPos(site.x, 64, site.z))) return
      let blocks = siteBlocks(site) || []
      blocks.forEach(b => {
        if (b.id != 'minecraft:redstone_lamp') return
        let pos = new BlockPos(b.x, b.y, b.z)
        let state = level.getBlockState(pos)
        if (idOf(state) != b.id || (String(state.getValue(Props.LIT)) == 'true') == wanted) return
        // Flags 2 | 16: tell clients, no neighbour updates, so the lamp stays as set.
        level.setBlock(pos, state.cycle(Props.LIT), 18)
      })
      for (let x = site.x - box.half; x <= site.x + box.half; x++) {
        for (let y = box.y0; y <= box.y1; y++) {
          for (let z = site.z - box.half; z <= site.z + box.half; z++) {
            let pos = new BlockPos(x, y, z)
            if (FIRES[idOf(level.getBlockState(pos))]) level.removeBlock(pos, false)
          }
        }
      }
      let now = Date.now()
      if (lastRepair[site.key] && now - lastRepair[site.key] < REPAIR_EVERY_MS) return
      let near = false
      players.forEach(p => { if (isOverworld(p.level) && Math.hypot(p.x - site.x, p.z - site.z) <= REPAIR_RANGE) near = true })
      if (!near) return
      lastRepair[site.key] = now
      repair(server, site)
    })
  }

  // At night, two end-rod rays turn around each lamp room for players nearby:
  // a slow lighthouse sweep (one turn in 8 s; each point glows about 3 s).
  function beams(server) {
    let level = server.overworld()
    if (!lit(level)) return
    let d = data(server)
    let players = server.getPlayerList().getPlayers()
    let angle = (server.tickCount / BEAM_EVERY) * 9 * PI / 180
    sites().forEach(site => {
      if (!d.getBoolean(`placed_${site.key}`)) return
      let near = []
      players.forEach(p => { if (isOverworld(p.level) && Math.hypot(p.x - site.x, p.z - site.z) <= BEAM_RANGE) near.push(p) })
      if (near.length == 0) return
      let c = lampCentre(site)
      for (let ray = 0; ray < 2; ray++) {
        let a = angle + ray * PI
        for (let r = 3; r <= 27; r += 3) {
          let x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r
          near.forEach(p => level.sendParticles(p, ParticleTypes.END_ROD, true, x, c.y, z, 1, 0, 0, 0, 0))
        }
      }
    })
  }

  ServerEvents.tick(event => {
    let server = event.server
    let t = server.tickCount
    if (t < START_TICK) return
    let step = (every, name, fn) => {
      if (t % every != 0) return
      try { fn(server) } catch (err) { console.error(`lighthouses: ${name} failed: ${err}`) }
    }
    step(SETUP_EVERY, 'setup', setupStep)
    step(SEARCH_EVERY, 'landing search', searchStep)
    step(SWEEP_EVERY, 'sweep', sweep)
    step(CARE_EVERY, 'care', care)
    step(BEAM_EVERY, 'beams', beams)
  })

  // ---- protection and the door ---------------------------------------------

  function isOp(entity) { return entity != null && entity.isPlayer() && entity.hasPermissions(2) }

  BlockEvents.broken(event => {
    if (!isOverworld(event.level)) return
    let pos = event.block.pos
    if (global.lighthouseAt(pos.x, pos.y, pos.z, 0) == null || isOp(event.player)) return
    event.cancel()
    if (event.player != null) event.player.setStatusMessage(Text.translate('starcrumbs.lighthouse.protected').gold())
  })

  BlockEvents.placed(event => {
    if (!isOverworld(event.level)) return
    let pos = event.block.pos
    if (global.lighthouseAt(pos.x, pos.y, pos.z, PLACE_MARGIN) == null || isOp(event.entity)) return
    event.cancel()
    if (event.entity != null && event.entity.isPlayer()) event.entity.setStatusMessage(Text.translate('starcrumbs.lighthouse.protected').gold())
  })

  BlockEvents.rightClicked(event => {
    let player = event.player
    if (player == null || !isOverworld(event.level)) return
    let pos = event.block.pos
    let site = global.lighthouseAt(pos.x, pos.y, pos.z, 0)
    if (site == null) return
    let id = String(event.block.id)
    let main = String(event.hand) == 'MAIN_HAND'
    if (id == 'waystones:waystone') {
      if (player.isShiftKeyDown()) return            // the normal waystone menu
      if (!player.stages.has('lighthouse_keeper')) {
        stage(player, 'lighthouse_visited')
        checkQuests(player)
        if (main) player.setStatusMessage(Text.translate('starcrumbs.lighthouse.locked').yellow())
        return                                       // the menu still opens: the way back
      }
      event.cancel()
      if (main) trip(player, site, false)
      return
    }
    if (id.endsWith('_door') || player.hasPermissions(2)) return
    event.cancel()
  })

  // ---- commands --------------------------------------------------------------

  function selftest(server) {
    let results = []
    let check = (name, test) => {
      let ok = false
      try { ok = !!test() } catch (err) { results.push(`TEST FAIL lighthouses ${name} (threw ${err})`); return }
      results.push(`TEST ${ok ? 'PASS' : 'FAIL'} lighthouses ${name}`)
    }
    let level = server.overworld()
    let d = data(server)
    let all = sites()
    check('four sites are defined', () => all.length == 4)
    check('the template is loaded', () => !!(global.islandTemplates || {})[TEMPLATE])
    // Clear of every home island of rings 1 to 3: more than the home radius
    // (half the island distance) from each slot's island middle.
    let dist = Number(WorldConfig.islandDistance)
    all.forEach(site => {
      check(`${site.key} keeps clear of every home island`, () => {
        for (let gx = -3; gx <= 3; gx++) {
          for (let gz = -3; gz <= 3; gz++) {
            if (Math.hypot(site.x - (gx * dist + 6), site.z - (gz * dist + 6)) <= dist / 2 + global.lighthouseBox.half) return false
          }
        }
        return true
      })
      check(`${site.key} trip faces outward with a finite yaw`, () => isFinite(outwardYaw(site)))
      check(`${site.key} is placed`, () => d.getBoolean(`placed_${site.key}`))
      check(`${site.key} waystone stands in its box`, () => {
        let pos = waystonePos(site)
        level.getChunk(pos.x >> 4, pos.z >> 4)
        return global.lighthouseAt(pos.x, pos.y, pos.z, 0) == site && idOf(level.getBlockState(pos)) == 'waystones:waystone'
      })
      check(`${site.key} waystone is the Global "${site.name}"`, () => {
        let pos = waystonePos(site)
        level.getChunk(pos.x >> 4, pos.z >> 4)
        let found = WaystoneManager.get(server).getWaystoneAt(level, pos)
        return found.isPresent() && found.get().isGlobal() && String(found.get().getName()) == site.name
      })
      check(`${site.key} dock points at the hub`, () => {
        let b = siteBlocks(site)
        let dock = null
        b.forEach(e => { if (e.id == 'quark:spruce_post' && (dock == null || Math.hypot(e.x, e.z) < Math.hypot(dock.x, dock.z))) dock = e })
        return dock != null && Math.hypot(dock.x, dock.z) < Math.hypot(site.x, site.z) - 4
      })
      check(`${site.key} landing is in the Wilds and safe`, () => {
        // A test may run before the background search reaches a column, so
        // finish the search here.
        if (!d.contains(`landing_${site.key}`)) {
          let list = candidates(site)
          for (let i = searchIdx[site.key] || 0; i < list.length; i++) {
            let found = safeAt(level, list[i][0], list[i][1])
            if (found != null) { storeLanding(server, site, found); break }
          }
        }
        let spot = landingFor(server, site)
        return spot != null && Math.hypot(spot.x, spot.z) >= 1000
      })
    })
    check('no landing over the void (column at 0,0 is refused)', () => safeAt(level, 0, 0) == null)
    return results
  }

  ServerEvents.commandRegistry(event => {
    let Commands = event.commands
    let Arguments = event.arguments
    let withSite = (name, fn) => Commands.literal(name)
      .then(Commands.argument('site', Arguments.STRING.create(event)).executes(ctx => {
        let site = siteByKey(String(Arguments.STRING.getResult(ctx, 'site')))
        if (site == null) { ctx.source.sendFailure(Text.of('north, east, south or west')); return 0 }
        return fn(ctx, site)
      }))
    event.register(Commands.literal('lighthouses')
      .requires(source => source.hasPermission(2))
      .then(Commands.literal('selftest').executes(ctx => {
        let server = ctx.source.getServer()
        let lines
        try { lines = selftest(server) } catch (err) { lines = [`TEST FAIL lighthouses selftest threw ${err}`] }
        lines.forEach(line => server.runCommandSilent(`say ${line}`))
        return 1
      }))
      .then(withSite('go', (ctx, site) => trip(ctx.source.getPlayerOrException(), site, true) ? 1 : 0))
      .then(withSite('repair', (ctx, site) => {
        let server = ctx.source.getServer()
        let d = data(server)
        if (!d.getBoolean(`placed_${site.key}`)) {
          place(server, site, true)
          d.putBoolean(`placed_${site.key}`, true)
          d.remove(`skipped_${site.key}`)
        }
        let fixed = repair(server, site)
        ctx.source.sendSuccess(() => Text.of(`${site.name}: ${fixed} blocks repaired`), true)
        return 1
      }))
      .then(withSite('landing', (ctx, site) => {
        let spot = landingFor(ctx.source.getServer(), site)
        ctx.source.sendSuccess(() => Text.of(spot == null ? `${site.name}: searching` : `${site.name}: ${spot.x} ${spot.y} ${spot.z}`), false)
        return 1
      })))
  })
})()
