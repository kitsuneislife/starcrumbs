// Act 6 finale (docs/knowledge/act6-end.md): the Last Gate is opened on a home
// island, and its last wave is the Harbinger, whose missiles explode and whose
// charge breaks blocks. In the overworld a Cataclysm mob came through a gate,
// or is a Wilds desert koboleton (D-340), which throws no explosions:
// they may hurt the players, never the island. The Harbinger's own
// "ignore_mobgriefing" is false in that config, so it asks the event below.
// Any other mob a gate brings (blazes, wither skeletons) is covered the same way.
// A script error inside a Forge event crashes the server, hence the try/catch.
let ACT6_EVENT_RESULT = Java.loadClass('net.minecraftforge.eventbus.api.Event$Result')
let ACT6_OVERWORLD = 'minecraft:overworld'

// P11 L22: every mob a Gateways trial brings in counts too. Gateways marks its
// wave mobs with the persistent key "gateways.owner" (the gate's UUID); the
// Last Gate and the Ascension bring blazes, whose fireballs set the island on
// fire through the same mob griefing rule.
let ACT6_GATE_OWNER = 'gateways.owner'

function act6IsGateMonster(entity) {
  if (entity == null) return false
  let id = entity.getEncodeId()
  if (id != null && String(id).startsWith('cataclysm:')) return true
  // The Sculptor's call tags him like a gate boss (creatures_bosses.js, D-342).
  if (entity.getTags().contains('starcrumbs_gate_boss')) return true
  let data = entity.getPersistentData()
  return data != null && data.contains(ACT6_GATE_OWNER)
}

// Read by the server self-test (kubejs/server_scripts/act6_end.js).
global.act6IsGateMonster = act6IsGateMonster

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

// Draconic reactors (P10 L16, kubejs/server_scripts/act6_draconic.js keeps the
// list in global.act6Reactors): a reactor past saving throws block-breaking
// explosions with no source entity at its components, and a broken warm
// stabilizer one more at the core. Near a tracked core, in any dimension,
// those explosions keep their damage but lose the blocks.
let ACT6_REACTOR_RADIUS = 24

function act6NearReactor(level, pos) {
  let dim = String(level.dimension)
  let reactors = global.act6Reactors || []
  for (let i = 0; i < reactors.length; i++) {
    let r = reactors[i]
    if (r.dim != dim) continue
    let dx = r.x + 0.5 - pos.x(), dy = r.y + 0.5 - pos.y(), dz = r.z + 0.5 - pos.z()
    if (dx * dx + dy * dy + dz * dz <= ACT6_REACTOR_RADIUS * ACT6_REACTOR_RADIUS) return true
  }
  return false
}

ForgeEvents.onEvent('net.minecraftforge.event.level.ExplosionEvent$Detonate', event => {
  try {
    let explosion = event.getExplosion()
    if (explosion.getExploder() != null || explosion.getIndirectSourceEntity() != null) return
    if (act6NearReactor(event.getLevel(), explosion.getPosition())) event.getAffectedBlocks().clear()
  } catch (err) {
    console.error(`act6_island_guard: reactor explosion check failed: ${err}`)
  }
})
