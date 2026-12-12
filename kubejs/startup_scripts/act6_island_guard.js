// Act 6 finale (docs/knowledge/act6-end.md): the Last Gate is opened on a home
// island, and its last wave is the Harbinger, whose missiles explode and whose
// charge breaks blocks. Cataclysm mobs never spawn naturally in the overworld
// (config/cataclysm-common.toml), so any of them there came through a gate:
// they may hurt the players, never the island. The Harbinger's own
// "ignore_mobgriefing" is false in that config, so it asks the event below.
// A script error inside a Forge event crashes the server, hence the try/catch.
const ACT6_EVENT_RESULT = Java.loadClass('net.minecraftforge.eventbus.api.Event$Result')
const ACT6_OVERWORLD = 'minecraft:overworld'

function act6IsGateMonster(entity) {
  if (entity == null) return false
  let id = entity.getEncodeId()
  return id != null && String(id).startsWith('cataclysm:')
}

// KubeJS exposes the level's dimension id as the `dimension` property.
function act6InOverworld(level) {
  return String(level.dimension) == ACT6_OVERWORLD
}

// Block breaking that Cataclysm routes through the mob griefing rule.
ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityMobGriefingEvent', event => {
  try {
    let entity = event.getEntity()
    if (act6IsGateMonster(entity) && act6InOverworld(entity.level)) event.setResult(ACT6_EVENT_RESULT.DENY)
  } catch (err) {
    console.error(`act6_island_guard: griefing check failed: ${err}`)
  }
})

// Explosions from Cataclysm mobs or their missiles keep their damage but lose the blocks.
ForgeEvents.onEvent('net.minecraftforge.event.level.ExplosionEvent$Detonate', event => {
  try {
    if (!act6InOverworld(event.getLevel())) return
    let explosion = event.getExplosion()
    if (act6IsGateMonster(explosion.getIndirectSourceEntity()) || act6IsGateMonster(explosion.getExploder())) {
      event.getAffectedBlocks().clear()
    }
  } catch (err) {
    console.error(`act6_island_guard: explosion check failed: ${err}`)
  }
})
