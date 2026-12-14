// Neighbour guard for the Commons (P13 L25, D-257, docs/knowledge/world-commons.md).
// Islands now sit 256 blocks apart (config/skyblockbuilder/world.json5), and a
// Wither flies: summoned on one island it could chase a player to the next and
// break a neighbour's build. Each island owns the square "cell" of the island
// grid around it. A Wither remembers the cell it was born in; inside the Commons
// (1000 blocks around 0,0) it breaks no blocks, by body or by skull, in any other
// cell. On its own island it stays the vanilla fight D-227 warns about, and in
// the Wilds it is vanilla too. The act 6 gate guard (act6_island_guard.js)
// already covers gate monsters. A script error inside a Forge event crashes
// the server, hence the try/catch.
let COMMONS_GUARD_RESULT = Java.loadClass('net.minecraftforge.eventbus.api.Event$Result')
let COMMONS_GUARD_WORLD = Java.loadClass('de.melanx.skyblockbuilder.config.common.WorldConfig')
let COMMONS_GUARD_RADIUS = 1000
let COMMONS_GUARD_OFFSET = 6   // the spark island's middle from its template origin
let COMMONS_GUARD_HOME = 'commonsHomeCell'

function commonsGuardCell(x, z) {
  let d = Number(COMMONS_GUARD_WORLD.islandDistance)
  return [Math.floor((x - COMMONS_GUARD_OFFSET) / d + 0.5), Math.floor((z - COMMONS_GUARD_OFFSET) / d + 0.5)]
}

function commonsGuardWither(entity) {
  if (entity == null) return null
  let id = String(entity.getEncodeId())
  if (id == 'minecraft:wither') return entity
  if (id == 'minecraft:wither_skull') {
    let owner = entity.getOwner()
    return owner != null && String(owner.getEncodeId()) == 'minecraft:wither' ? owner : null
  }
  return null
}

// True when the Wither (or its skull) at x, z is in the Commons, outside the
// cell it was born in.
function commonsGuardAway(wither, x, z) {
  if (String(wither.level.dimension) != 'minecraft:overworld') return false
  let data = wither.getPersistentData()
  if (!data.contains(`${COMMONS_GUARD_HOME}X`)) return false
  let home = [data.getInt(`${COMMONS_GUARD_HOME}X`), data.getInt(`${COMMONS_GUARD_HOME}Z`)]
  let cell = commonsGuardCell(x, z)
  if (cell[0] == home[0] && cell[1] == home[1]) return false
  let d = Number(COMMONS_GUARD_WORLD.islandDistance)
  let cx = cell[0] * d, cz = cell[1] * d
  return cx * cx + cz * cz <= COMMONS_GUARD_RADIUS * COMMONS_GUARD_RADIUS
}

// Read by the server self-test (kubejs/server_scripts/commons.js).
global.commonsGuardAway = commonsGuardAway

function commonsGuardWitherHome(entity) {
  if (String(entity.getEncodeId()) != 'minecraft:wither') return
  let data = entity.getPersistentData()
  if (data.contains(`${COMMONS_GUARD_HOME}X`)) return
  let cell = commonsGuardCell(entity.getX(), entity.getZ())
  data.putInt(`${COMMONS_GUARD_HOME}X`, cell[0])
  data.putInt(`${COMMONS_GUARD_HOME}Z`, cell[1])
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityMobGriefingEvent', event => {
  try {
    let entity = event.getEntity()
    let wither = commonsGuardWither(entity)
    if (wither != null && commonsGuardAway(wither, entity.getX(), entity.getZ())) event.setResult(COMMONS_GUARD_RESULT.DENY)
  } catch (err) {
    console.error(`commons_guard: griefing check failed: ${err}`)
  }
})

ForgeEvents.onEvent('net.minecraftforge.event.level.ExplosionEvent$Detonate', event => {
  try {
    let explosion = event.getExplosion()
    let source = explosion.getExploder() || explosion.getIndirectSourceEntity()
    let wither = commonsGuardWither(source)
    if (wither != null && commonsGuardAway(wither, source.getX(), source.getZ())) event.getAffectedBlocks().clear()
  } catch (err) {
    console.error(`commons_guard: explosion check failed: ${err}`)
  }
})

// ---- Nether link (D-258) ----
// Neighbours' portals are only 32 Nether blocks apart. Going into the Nether,
// vanilla looks for an existing portal within 16 blocks (a square) of x/8, z/8
// and only builds a new one when it finds none, so the first trip from island B
// can land in island A's Nether portal when the two overworld portals stand
// far out toward each other (measured in tools/tests/p13-l25.txt). The way back
// then leads to A's island. Fix: remember where the traveller left the
// overworld; on arrival, if the portal they came out of belongs to another
// island's cell of the Commons, open a portal of their own at their true x/8,
// z/8 (vanilla createPortal, the same frame vanilla builds) and put them in it.
// Later trips find that nearer portal first, and its way back leads home.
let COMMONS_GUARD_FROM = 'commonsPortalFrom'
let COMMONS_GUARD_AXIS = Java.loadClass('net.minecraft.core.Direction$Axis')
let COMMONS_GUARD_POS = Java.loadClass('net.minecraft.core.BlockPos')

function commonsGuardInCommons(cell) {
  let d = Number(COMMONS_GUARD_WORLD.islandDistance)
  let cx = cell[0] * d, cz = cell[1] * d
  return cx * cx + cz * cz <= COMMONS_GUARD_RADIUS * COMMONS_GUARD_RADIUS
}

// Returns [x, y, z] of the portal opened for the traveller, or null when the
// link was already right (or the trip did not start in the Commons).
function commonsGuardRelink(entity) {
  let data = entity.getPersistentData()
  if (!data.contains(`${COMMONS_GUARD_FROM}X`)) return null
  let fx = data.getDouble(`${COMMONS_GUARD_FROM}X`), fz = data.getDouble(`${COMMONS_GUARD_FROM}Z`)
  data.remove(`${COMMONS_GUARD_FROM}X`)
  data.remove(`${COMMONS_GUARD_FROM}Z`)
  let level = entity.level
  if (String(level.dimension) != 'minecraft:the_nether') return null
  let from = commonsGuardCell(fx, fz)
  if (!commonsGuardInCommons(from)) return null
  let came = commonsGuardCell(entity.getX() * 8, entity.getZ() * 8)
  if (came[0] == from[0] && came[1] == from[1]) return null
  let target = new COMMONS_GUARD_POS(Math.floor(fx / 8), Math.floor(entity.getY()), Math.floor(fz / 8))
  let rect = level.getPortalForcer().createPortal(target, COMMONS_GUARD_AXIS.X)
  if (!rect.isPresent()) return null
  let corner = rect.get().minCorner
  return [corner.getX() + 0.5, corner.getY(), corner.getZ() + 0.5]
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityTravelToDimensionEvent', event => {
  try {
    let entity = event.getEntity()
    if (String(event.getDimension().location()) != 'minecraft:the_nether') return
    if (String(entity.level.dimension) != 'minecraft:overworld') return
    let data = entity.getPersistentData()
    data.putDouble(`${COMMONS_GUARD_FROM}X`, entity.getX())
    data.putDouble(`${COMMONS_GUARD_FROM}Z`, entity.getZ())
  } catch (err) {
    console.error(`commons_guard: portal departure failed: ${err}`)
  }
})

// Players arrive through PlayerChangedDimensionEvent, after they are placed.
ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$PlayerChangedDimensionEvent', event => {
  try {
    let player = event.getEntity()
    let pos = commonsGuardRelink(player)
    if (pos == null) return
    player.teleportTo(pos[0], pos[1], pos[2])
    player.displayClientMessage(Text.translate('starcrumbs.commons.portal_relinked').gold(), true)
  } catch (err) {
    console.error(`commons_guard: portal relink failed: ${err}`)
  }
})

// Other entities (a pig, a minecart) arrive as a copy that joins the level;
// it is moved before it is added. Withers get their home cell here too.
ForgeEvents.onEvent('net.minecraftforge.event.entity.EntityJoinLevelEvent', event => {
  try {
    let entity = event.getEntity()
    commonsGuardWitherHome(entity)
    if (entity.isPlayer()) return
    let pos = commonsGuardRelink(entity)
    if (pos != null) entity.setPos(pos[0], pos[1], pos[2])
  } catch (err) {
    console.error(`commons_guard: entity join failed: ${err}`)
  }
})