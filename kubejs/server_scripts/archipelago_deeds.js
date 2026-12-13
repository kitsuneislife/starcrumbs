// priority: 0
// Cozy deeds of the Archipelago (P13-L29-T5, D-298): stages for the album page
// "The Archipelago" (tools/album/album.jsonc).
// - wilds_airship, wilds_workshop, wilds_bazaar: standing inside an airship
//   village, the Tinker's Workshop or the bazaar (structure pieces, not just
//   the box around them), past 1000 blocks in the overworld.
// - warm_night: half a minute outdoors on grass on a clear night from late
//   spring to early autumn in a biome warm enough for fireflies (Particular's
//   0.5 to 0.99, the window of kubejs/client_scripts/fireflies_season.js).
// One pass every 5 seconds over the players online.
;(() => {
  let Registries = Java.loadClass('net.minecraft.core.registries.Registries')
  let ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey')
  let ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  let SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')

  let EVERY = 100
  let RADIUS = 1000
  let VISITS = {
    'integrated_villages:airship_village': 'wilds_airship',
    'idas:tinkers_workshop': 'wilds_workshop',
    'idas:bazaar': 'wilds_bazaar'
  }
  let WARM = ['LATE_SPRING', 'EARLY_SUMMER', 'MID_SUMMER', 'LATE_SUMMER', 'EARLY_AUTUMN']
  let MIN_TEMP = 0.5, MAX_TEMP = 0.99
  let NIGHT_FROM = 13000, NIGHT_TO = 23000
  let NIGHT_PASSES = 6              // 6 passes of 5 s: half a minute
  let night = {}                    // player uuid -> passes in a row
  let warned = false

  let structures = null
  function structureOf(level, id) {
    if (structures == null) {
      structures = {}
      let reg = level.registryAccess().registryOrThrow(Registries.STRUCTURE)
      Object.keys(VISITS).forEach(k => {
        let s = reg.get(ResourceKey.create(Registries.STRUCTURE, new ResourceLocation(k)))
        if (s != null) structures[k] = s
      })
    }
    return structures[id]
  }

  function give(player, name) {
    if (player.stages.has(name)) return
    player.stages.add(name)
    try {
      Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
    } catch (err) {
      console.warn(`archipelago_deeds: stage task check skipped: ${err}`)
    }
  }

  function visits(level, player) {
    let pos = player.blockPosition()
    if (Math.sqrt(pos.x * pos.x + pos.z * pos.z) <= RADIUS) return
    let manager = level.structureManager()
    Object.keys(VISITS).forEach(id => {
      let stage = VISITS[id]
      if (player.stages.has(stage)) return
      let structure = structureOf(level, id)
      if (structure != null && manager.getStructureWithPieceAt(pos, structure).isValid()) give(player, stage)
    })
  }

  function warmNight(level, player, warmSeason) {
    let id = String(player.getUuid())
    let tod = level.getDayTime() % 24000
    let pos = player.blockPosition()
    let ok = warmSeason && tod >= NIGHT_FROM && tod < NIGHT_TO && !level.isRaining() && level.canSeeSky(pos) &&
      String(level.getBlockState(pos.below()).getBlock().getId()) == 'minecraft:grass_block'
    if (ok) {
      let t = level.getBiome(pos).value().getBaseTemperature()
      ok = t >= MIN_TEMP && t <= MAX_TEMP
    }
    night[id] = ok ? (night[id] || 0) + 1 : 0
    if (night[id] >= NIGHT_PASSES) { give(player, 'warm_night'); delete night[id] }
  }

  ServerEvents.tick(event => {
    let server = event.server
    if (server.tickCount % EVERY != 0) return
    let level = server.overworld()
    let warmSeason = null
    server.players.forEach(player => {
      if (String(player.level.dimension) != 'minecraft:overworld' || player.isSpectator()) return
      try {
        visits(level, player)
        if (!player.stages.has('warm_night')) {
          if (warmSeason == null) warmSeason = WARM.indexOf(String(SeasonHelper.getSeasonState(level).getSubSeason())) >= 0
          warmNight(level, player, warmSeason)
        }
      } catch (err) {
        if (!warned) console.warn(`archipelago_deeds: ${player.username}: ${err}`)
        warned = true
      }
    })
  })
})()
