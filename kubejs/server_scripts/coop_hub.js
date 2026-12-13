// Co-op hub, "together" goals (P9-L6, docs/knowledge/hub-coop.md). Every
// 5 seconds, two members of the same island standing within 32 blocks of each
// other in the Nether, a pocket dungeon or the End earn a stage for both; the
// Co-op chapter (tools/quests/coop.jsonc) turns each stage into a quest.
// Visit and storm-night stages come from kubejs/startup_scripts/coop_events.js.
const COOPH_Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
const COOPH_INTERVAL = 100
const COOPH_RANGE_SQ = 32 * 32
const COOPH_TOGETHER = {
  'minecraft:the_nether': 'coop_together_nether',
  'dimdungeons:dungeon_dimension': 'coop_together_dungeon',
  'minecraft:the_end': 'coop_together_end'
}
let coophTicks = 0

function coophIsland(server, player) {
  const team = COOPH_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
  return team != null && !team.isSpawn() ? String(team.getId()) : null
}

function coophStage(player, stage) {
  if (player.stages.has(stage)) return
  player.stages.add(stage)
  player.tell(Text.translate('modpack.coop.together').gold())
  try {
    Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
  } catch (err) {
    console.warn(`coop: stage task check skipped: ${err}`)
  }
}

function coophTogether(server) {
  const seen = []
  server.players.forEach(p => {
    const stage = COOPH_TOGETHER[String(p.level.dimension)]
    if (stage == null) return
    const island = coophIsland(server, p)
    if (island == null) return
    seen.forEach(o => {
      if (o.stage != stage || o.island != island) return
      if (o.player.blockPosition().distSqr(p.blockPosition()) > COOPH_RANGE_SQ) return
      coophStage(p, stage)
      coophStage(o.player, stage)
    })
    seen.push({ player: p, stage: stage, island: island })
  })
}

ServerEvents.tick(event => {
  if (++coophTicks < COOPH_INTERVAL) return
  coophTicks = 0
  try {
    coophTogether(event.server)
  } catch (err) {
    console.error(`coop: together check failed: ${err}`)
  }
})
