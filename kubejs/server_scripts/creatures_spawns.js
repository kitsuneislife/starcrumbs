// Creature spawn rules (P9 L7). Design: docs/knowledge/hub-bestiary.md.
// The mod configs keep most new creatures out of a void world (config/
// friendsandfoes.json, config/mowziesmobs-common.toml); the rules here are
// the ones a config cannot say.

const CreaturesSeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')

// Spawn types that come from the world itself; eggs, spawners, commands,
// gateways and Chemical X conversions are left alone.
const CREATURES_WORLD_SPAWNS = ['NATURAL', 'CHUNK_GENERATION', 'PATROL', 'EVENT', 'REINFORCEMENT']

function creaturesIsWinter(level) {
  return String(CreaturesSeasonHelper.getSeasonState(level).getSeason()) == 'WINTER'
}

// Mutants roam only the Nether: a mutant creeper or zombie on a void island
// in act 1 would end the island. In the overworld they come from Chemical X
// (act 4 brewing), which the player chooses to throw.
function creaturesWorldSpawnAllowed(entityId, dimension, spawnType) {
  if (CREATURES_WORLD_SPAWNS.indexOf(String(spawnType)) < 0) return true
  if (String(entityId).startsWith('mutantmonsters:')) return String(dimension) == 'minecraft:the_nether'
  return true
}

EntityEvents.checkSpawn(event => {
  const entity = event.entity
  if (!creaturesWorldSpawnAllowed(entity.type, event.level.dimension, event.type)) event.cancel()
})

// Iceologers come with the snow: an iceologer that first joins the world
// outside winter is turned away, whatever spawned it (Friends & Foes has its
// own spawner, which may not fire Forge's spawn check). One that arrived in
// winter keeps a mark and stays after the thaw.
const CREATURES_SEASON_MARK = 'modpackWinterBorn'

function creaturesIceologerMayJoin(entity, winter) {
  if (entity.persistentData.getBoolean(CREATURES_SEASON_MARK)) return true
  if (!winter) return false
  entity.persistentData.putBoolean(CREATURES_SEASON_MARK, true)
  return true
}

EntityEvents.spawned('friendsandfoes:iceologer', event => {
  if (!creaturesIceologerMayJoin(event.entity, creaturesIsWinter(event.level))) event.cancel()
})
