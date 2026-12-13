// priority: 0
// Waystones in the Archipelago (P13-L29-T4, D-296; L25's travel rules are in
// docs/knowledge/world-commons.md).
// - The hub waystone: the hub template (tools/islands/hub.txt) holds one
//   waystone at the centre of its plaza (D-320). On the first start this
//   script names it "The Commons" and makes it Global, so every player can
//   warp home to the hub from any waystone, warp stone or scroll. No operator
//   has to set it up in creative. Its origin is "village", so it cannot be
//   broken (generatedWaystonesUnbreakable).
// - Touching a waystone on a wild island (past 1000 blocks, overworld) gives
//   the stage wilds_waystone: the wilds quest "waystone" and the album sticker
//   wilds_waystone.
//   `/archipelago selftest` (archipelago_checks.js) checks the hub waystone.
;(() => {
  let WaystoneManager = Java.loadClass('net.blay09.mods.waystones.core.WaystoneManager')
  let WaystoneSyncManager = Java.loadClass('net.blay09.mods.waystones.core.WaystoneSyncManager')
  let WaystoneOrigin = Java.loadClass('net.blay09.mods.waystones.api.WaystoneOrigin')
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')

  let NAME = 'The Commons'
  let DONE_KEY = 'hubWaystone'     // server data: the hub waystone was set up
  // The hub template origin (hub.js): Skyblock Builder places it at 0,64,0;
  // the world spawn point itself may sit a few blocks off (-8 64 24 measured).
  let HUB = global.commonsHub.origin
  let SEARCH = 12                  // blocks around the hub origin to look for it
  let EVERY = 40                   // ticks between tries until the hub exists
  let TRIES = 60
  let RADIUS = 1000                // where the Wilds begin
  let WAYSTONE_RE = /^waystones:([a-z_]+_)?waystone$/

  // The lower half of the waystone in the hub template, or null.
  function findHub(level) {
    for (let dy = -4; dy <= 8; dy++) {
      for (let dx = -SEARCH; dx <= SEARCH; dx++) {
        for (let dz = -SEARCH; dz <= SEARCH; dz++) {
          let pos = new BlockPos(HUB.x + dx, HUB.y + dy, HUB.z + dz)
          let state = level.getBlockState(pos)
          if (String(state.getBlock().getId()) == 'waystones:waystone' && String(state).indexOf('half=lower') >= 0) return pos
        }
      }
    }
    return null
  }

  // The registered waystone of the hub, set up if needed: null when the hub
  // has no waystone block (yet).
  function hubWaystone(server, setup) {
    let level = server.overworld()
    let pos = findHub(level)
    if (pos == null) return null
    let manager = WaystoneManager.get(server)
    let found = manager.getWaystoneAt(level, pos)
    if (!found.isPresent() && setup) {
      let be = level.getBlockEntity(pos)
      if (be != null && !be.getWaystone().isValid()) be.initializeWaystone(level, null, WaystoneOrigin.VILLAGE)
      found = manager.getWaystoneAt(level, pos)
    }
    if (!found.isPresent()) return { pos: pos, waystone: null }
    let waystone = found.get()
    if (setup && (String(waystone.getName()) != NAME || !waystone.isGlobal())) {
      waystone.setName(NAME)
      waystone.setGlobal(true)
      manager.updateWaystone(waystone)
      WaystoneSyncManager.sendWaystoneUpdateToAll(server, waystone)
      console.info(`waystones: the hub waystone at ${pos.x} ${pos.y} ${pos.z} is now the Global "${NAME}"`)
    }
    return { pos: pos, waystone: waystone }
  }
  global.hubWaystone = (server) => hubWaystone(server, false)

  let tries = 0
  ServerEvents.tick(event => {
    let server = event.server
    if (tries >= TRIES || server.tickCount % EVERY != 0) return
    if (server.persistentData.getBoolean(DONE_KEY)) { tries = TRIES; return }
    tries++
    try {
      let hub = hubWaystone(server, true)
      if (hub != null && hub.waystone != null && hub.waystone.isGlobal()) {
        server.persistentData.putBoolean(DONE_KEY, true)
        tries = TRIES
      } else if (tries == TRIES) {
        console.warn('waystones: no hub waystone found in the hub template')
      }
    } catch (err) {
      console.warn(`waystones: hub setup failed: ${err}`)
      tries = TRIES
    }
  })

  BlockEvents.rightClicked(event => {
    let player = event.player
    if (player == null || event.level.isClientSide() || player.stages.has('wilds_waystone')) return
    if (!WAYSTONE_RE.test(String(event.block.id))) return
    if (String(event.level.dimension) != 'minecraft:overworld') return
    let pos = event.block.pos
    if (Math.sqrt((pos.x + 0.5) * (pos.x + 0.5) + (pos.z + 0.5) * (pos.z + 0.5)) <= RADIUS) return
    player.stages.add('wilds_waystone')
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
    } catch (err) {
      console.warn(`waystones: stage task check skipped: ${err}`)
    }
  })
})()
