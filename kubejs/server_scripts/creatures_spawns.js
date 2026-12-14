// Creature spawn rules (P9 L7). Design: docs/knowledge/hub-bestiary.md.
// The mod configs keep most new creatures out of a void world (config/
// friendsandfoes.json, config/mowziesmobs-common.toml); the rules here are
// the ones a config cannot say.

let CreaturesSeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')

// Spawn types that come from the world itself; eggs, spawners, commands,
// gateways and Chemical X conversions are left alone.
let CREATURES_WORLD_SPAWNS = ['NATURAL', 'CHUNK_GENERATION', 'PATROL', 'EVENT', 'REINFORCEMENT']

function creaturesIsWinter(level) {
  return String(CreaturesSeasonHelper.getSeasonState(level).getSeason()) == 'WINTER'
}

// Mutants roam the Nether and, since the Wilds exist, the wild islands past
// 1000 blocks (D-068, amended by D-353): a mutant on a player's island near
// the Commons would end it. The mutant creeper and snow golem stay Chemical X
// only (act 4 brewing, which the player chooses to throw): a crater in the
// Wilds could be someone's outpost.
let CREATURES_WILDS_RADIUS = 1000
let CREATURES_WILD_MUTANTS = ['mutantmonsters:mutant_zombie', 'mutantmonsters:mutant_skeleton', 'mutantmonsters:mutant_enderman']

function creaturesWorldSpawnAllowed(entityId, dimension, spawnType, x, z) {
  if (CREATURES_WORLD_SPAWNS.indexOf(String(spawnType)) < 0) return true
  let id = String(entityId)
  if (!id.startsWith('mutantmonsters:')) return true
  if (String(dimension) == 'minecraft:the_nether') return true
  return String(dimension) == 'minecraft:overworld' && CREATURES_WILD_MUTANTS.indexOf(id) >= 0 &&
    Math.hypot(x || 0, z || 0) > CREATURES_WILDS_RADIUS
}

EntityEvents.checkSpawn(event => {
  let entity = event.entity
  if (!creaturesWorldSpawnAllowed(entity.type, event.level.dimension, event.type, entity.x, entity.z)) event.cancel()
})

// Iceologers come with the snow: an iceologer that first joins the world
// outside winter is turned away, whatever spawned it (Friends & Foes has its
// own spawner, which may not fire Forge's spawn check). One that arrived in
// winter keeps a mark and stays after the thaw.
let CREATURES_SEASON_MARK = 'starcrumbsWinterBorn'

function creaturesIceologerMayJoin(entity, winter) {
  if (entity.persistentData.getBoolean(CREATURES_SEASON_MARK)) return true
  if (!winter) return false
  entity.persistentData.putBoolean(CREATURES_SEASON_MARK, true)
  return true
}

EntityEvents.spawned('friendsandfoes:iceologer', event => {
  if (!creaturesIceologerMayJoin(event.entity, creaturesIsWinter(event.level))) event.cancel()
})

// Mooblooms (D-348) bloom with the flowers: the world spawns them in flower
// forests only in spring and summer. Breeding and eggs are left alone.
function creaturesMoobloomSeason(season) {
  return String(season) == 'SPRING' || String(season) == 'SUMMER'
}

EntityEvents.checkSpawn('friendsandfoes:moobloom', event => {
  if (CREATURES_WORLD_SPAWNS.indexOf(String(event.type)) < 0) return
  if (!creaturesMoobloomSeason(CreaturesSeasonHelper.getSeasonState(event.level).getSeason())) event.cancel()
})
