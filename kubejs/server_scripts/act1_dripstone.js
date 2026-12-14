// priority: 0
// Twerking speeds up dripstone (D-529, docs/knowledge/act1-spark.md).
// Squat Grow (D-526) only grows bonemealable plants, sugar cane and cactus, so
// a pointed dripstone ignores it. Here each new crouch gives every hanging
// dripstone within RANGE blocks a CHANCE of one extra random tick: the vanilla
// tick that drips lava into a cauldron, dries mud into clay and grows the
// stalactite. Tuned slower than saplings: on average about 34 crouches per
// lava cauldron and 11 per clay, against ~19 and ~6.5 minutes of waiting.
;(function () {
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let Blocks = Java.loadClass('net.minecraft.world.level.block.Blocks')
  let BlockStateProperties = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties')
  let RANGE = 3
  let CHANCE = 0.5
  let crouching = {}

  // The top of a hanging dripstone, where vanilla runs the drip and growth.
  function isStalactiteStart(level, pos, state) {
    if (!state.is(Blocks.POINTED_DRIPSTONE)) return false
    if (String(state.getValue(BlockStateProperties.VERTICAL_DIRECTION)) != 'down') return false
    return !level.getBlockState(pos.above()).is(Blocks.POINTED_DRIPSTONE)
  }

  function squat(player) {
    let level = player.level
    let random = level.getRandom()
    let base = player.blockPosition()
    for (let dx = -RANGE; dx <= RANGE; dx++) {
      for (let dy = -RANGE; dy <= RANGE + 2; dy++) {
        for (let dz = -RANGE; dz <= RANGE; dz++) {
          let pos = new BlockPos(base.x + dx, base.y + dy, base.z + dz)
          let state = level.getBlockState(pos)
          if (!isStalactiteStart(level, pos, state) || random.nextFloat() >= CHANCE) continue
          state.randomTick(level, pos, random)
          level.server.runCommandSilent(`execute in ${level.dimension} run particle minecraft:happy_villager ${pos.x + 0.5} ${pos.y + 0.2} ${pos.z + 0.5} 0.2 0.2 0.2 0 2`)
        }
      }
    }
  }

  PlayerEvents.tick(event => {
    let player = event.player
    let id = String(player.uuid)
    let down = player.isShiftKeyDown() && !player.isSpectator()
    let was = crouching[id] === true
    crouching[id] = down
    if (!down || was) return
    try {
      squat(player)
    } catch (err) {
      console.warn(`act1_dripstone: squat failed for ${player.username}: ${err}`)
    }
  })

  PlayerEvents.loggedOut(event => { delete crouching[String(event.player.uuid)] })
})()
