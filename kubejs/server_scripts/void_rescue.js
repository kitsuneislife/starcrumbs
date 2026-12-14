// Void rescue (D-330). Forgiving Void (config/forgivingvoid-common.toml) catches
// a player who falls 32 blocks below the world and drops them from y 300 at
// the same x and z. Off a small sky island that column is usually empty, so
// the player would fall through the void again and again. This script moves
// the player, still in the void and before Forgiving Void triggers, over the
// last ground they stood on; a second fall within RETRY_MS goes to their
// respawn point instead (bed or island spawn, else the dimension's spawn).
// It also tells Littlestar (global.littleStarVoidFall in little_star/guide.js)
// so the edge tip still comes on a void fall, which no longer kills.
// Dimensions must match the ones Forgiving Void is on: the overworld and the
// End. The Nether's bedrock floor keeps players out of its void; a death
// there leaves a Corail Tombstone grave.
;(() => {
  let DIMS = { 'minecraft:overworld': true, 'minecraft:the_end': true }
  let END_SPAWN = [100, 0]   // the End's obsidian platform
  let RETRY_MS = 30000
  let ground = {}            // uuid -> { dim, x, z }, last block stood on
  let lastRescue = {}        // uuid -> ms of the last move
  let inVoid = {}            // uuid -> true while below the world
  let ticks = 0

  function fallback(player, level, dim) {
    let pos = player.getRespawnPosition()
    if (pos != null && String(player.getRespawnDimension().location()) == dim) return [pos.getX(), pos.getZ()]
    if (dim == 'minecraft:the_end') return END_SPAWN
    let spawn = level.getSharedSpawnPos()
    return [spawn.getX(), spawn.getZ()]
  }

  function rescue(player, level, dim, uuid) {
    let now = Date.now()
    let g = ground[uuid]
    let repeat = lastRescue[uuid] != null && now - lastRescue[uuid] < RETRY_MS
    let target = g != null && g.dim == dim && !repeat ? [g.x, g.z] : fallback(player, level, dim)
    lastRescue[uuid] = now
    player.teleportTo(target[0] + 0.5, player.getY(), target[1] + 0.5)
    console.info(`void_rescue: ${player.getName().getString()} over ${target[0]} ${target[1]} in ${dim}${repeat ? ' (repeat)' : ''}`)
    if (typeof global.littleStarVoidFall == 'function') global.littleStarVoidFall(player)
  }

  ServerEvents.tick(event => {
    // Every 2 ticks: a player at terminal speed (3.9 blocks a tick) spends
    // about 8 ticks in the 32 blocks between the world floor and the trigger.
    if (++ticks % 2 != 0) return
    let record = ticks % 10 == 0
    event.server.players.forEach(player => {
      try {
        if (player.isSpectator() || player.isCreative()) return
        let level = player.level
        let dim = String(level.dimension)
        let uuid = String(player.getUuid())
        if (player.getY() >= level.getMinBuildHeight()) {
          delete inVoid[uuid]
          if (record && player.onGround() && !player.isPassenger()) {
            ground[uuid] = { dim: dim, x: Math.floor(player.getX()), z: Math.floor(player.getZ()) }
          }
          return
        }
        if (!DIMS[dim] || inVoid[uuid]) return
        inVoid[uuid] = true
        rescue(player, level, dim, uuid)
      } catch (err) {
        console.error(`void_rescue: tick failed for ${player.getName().getString()}: ${err}`)
      }
    })
  })

  PlayerEvents.loggedOut(event => {
    let uuid = String(event.player.getUuid())
    delete ground[uuid]
    delete lastRescue[uuid]
    delete inVoid[uuid]
  })
})()
