// priority: 100
// The spawn hub "The Commons" (D-320, tools/islands/hub.txt). Skyblock Builder
// places the hub template at 0 64 0 (spawn.json5 Height), so these are world
// coordinates; keep them in step with hub.txt.
// - global.commonsHub: the hub's box, its waystone and the Debris Board spot,
//   read by commons.js (the first-join trip), waystones.js and
//   act5_forge_board.js.
// - Protection: Skyblock Builder's spawn protection (spawn.json5: one chunk
//   around chunk 0,0, so x and z -16 to 31) already cancels breaking, placing,
//   block and entity use (except the waystone and graves), explosions and mob
//   griefing for everyone but operators. Fluids and pistons cannot reach the
//   hub from outside that square (16 blocks or more away). The one gap is fire
//   (a lightning strike on the leaves or planks), so this script puts out any
//   fire inside the hub box every 5 seconds while the hub is loaded.
;(() => {
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')

  let ORIGIN = { x: 0, y: 64, z: 0 }
  let SIZE = { x: 11, y: 10, z: 11 }
  let FIRE_EVERY = 100
  let FIRES = { 'minecraft:fire': true, 'minecraft:soul_fire': true }

  function contains(pos) {
    let x = Number(pos.x), y = Number(pos.y), z = Number(pos.z)
    return x >= ORIGIN.x && x < ORIGIN.x + SIZE.x &&
      y >= ORIGIN.y && y < ORIGIN.y + SIZE.y + 2 &&
      z >= ORIGIN.z && z < ORIGIN.z + SIZE.z
  }

  global.commonsHub = {
    origin: ORIGIN,
    size: SIZE,
    // The lower half of the waystone, at the centre of the plaza.
    waystone: { x: ORIGIN.x + 5, y: ORIGIN.y + 4, z: ORIGIN.z + 5 },
    // The Debris Board text: just east of the west plaque's face (x 2), at
    // its middle (z 4 to 6, y 69 to 70), facing east (yaw -90).
    board: { x: ORIGIN.x + 2.03, y: ORIGIN.y + 5.45, z: ORIGIN.z + 5.5, yaw: -90 },
    contains: contains
  }

  function putOutFires(server) {
    let level = server.overworld()
    if (!level.isLoaded(new BlockPos(ORIGIN.x + 5, ORIGIN.y, ORIGIN.z + 5))) return
    for (let x = ORIGIN.x; x < ORIGIN.x + SIZE.x; x++) {
      for (let y = ORIGIN.y; y < ORIGIN.y + SIZE.y + 2; y++) {
        for (let z = ORIGIN.z; z < ORIGIN.z + SIZE.z; z++) {
          let pos = new BlockPos(x, y, z)
          if (FIRES[String(level.getBlockState(pos).getBlock().getId())]) level.removeBlock(pos, false)
        }
      }
    }
  }

  let ticks = 0
  ServerEvents.tick(event => {
    if (++ticks % FIRE_EVERY != 0) return
    try { putOutFires(event.server) } catch (err) { console.error(`hub: fire check failed: ${err}`) }
  })
})()
