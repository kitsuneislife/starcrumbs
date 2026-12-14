// Co-op hub events (P9-L6, docs/knowledge/hub-coop.md). Forge events can only
// be registered from a startup script; the stages they grant drive the quests
// of the Co-op chapter (tools/quests/coop.jsonc) and the Act II storm night.
//   coop_visitor      you visited another island with /skyblock visit
//   coop_host         someone visited your island (every online member)
//   coop_storm_night  lightning made gold on your island while one islander
//                     stood near the pig pen and another at the smeltery
// Server-side state and the season loop live in kubejs/server_scripts/act2_island_life.js.
let COOP_Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let COOP_PEN_RADIUS_SQ = 48 * 48
let COOP_SMELTERY_REACH = 5

// Island of a player, or null for the spawn team or none.
function coopIsland(server, player) {
  let team = COOP_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  return team != null && !team.isSpawn() ? team : null
}

function coopStage(player, stage) {
  if (player.stages.has(stage)) return false
  player.stages.add(stage)
  // FTB Quests polls stage tasks too; this completes them at once.
  try {
    Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
  } catch (err) {
    console.warn(`coop: stage task check skipped: ${err}`)
  }
  return true
}

// Skyblock Builder fires this before its own checks (cooldown is checked
// first), so repeat the ones that would still refuse the visit.
ForgeEvents.onEvent('de.melanx.skyblockbuilder.events.SkyblockVisitEvent', event => {
  try {
    let player = event.getPlayer()
    let team = event.getTeam()
    if (team == null || team.isSpawn() || team.hasPlayer(player)) return
    if (!player.hasPermissions(2) && !team.allowsVisits()) return
    let server = player.getServer()
    if (coopStage(player, 'coop_visitor')) {
      player.tell(Text.translate('starcrumbs.coop.visit.guest', String(team.getName())).gold())
    }
    server.getPlayerList().getPlayers().forEach(member => {
      if (!team.hasPlayer(member)) return
      coopStage(member, 'coop_host')
      member.tell(Text.translate('starcrumbs.coop.visit.host', player.getName().getString()).gold())
    })
  } catch (err) {
    console.error(`coop: visit handler failed: ${err}`)
  }
})

// True when a smeltery controller sits within reach of the player.
function coopNearSmeltery(player) {
  let level = player.level
  let pos = player.blockPosition()
  for (let dx = -COOP_SMELTERY_REACH; dx <= COOP_SMELTERY_REACH; dx++) {
    for (let dy = -COOP_SMELTERY_REACH; dy <= COOP_SMELTERY_REACH; dy++) {
      for (let dz = -COOP_SMELTERY_REACH; dz <= COOP_SMELTERY_REACH; dz++) {
        if (level.getBlock(pos.getX() + dx, pos.getY() + dy, pos.getZ() + dz).id == 'tconstruct:smeltery_controller') return true
      }
    }
  }
  return false
}

// Storm gold (D-009): lightning turns a pig into a zombified piglin. Every
// conversion is counted on the scoreboard (tools/tests/act2.txt checks it);
// the storm night needs a second islander at the smeltery.
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingConversionEvent$Post', event => {
  try {
    let pig = event.getEntity()
    let outcome = event.getOutcome()
    if (pig.level.isClientSide() || String(pig.getEncodeId()) != 'minecraft:pig') return
    if (String(outcome.getEncodeId()) != 'minecraft:zombified_piglin') return
    let server = pig.getServer()
    server.runCommandSilent('scoreboard players add #storm_gold starcrumbs_l6 1')

    let pos = pig.blockPosition()
    let dim = String(pig.level.dimension)
    let players = server.getPlayerList().getPlayers()
    players.forEach(keeper => {
      if (String(keeper.level.dimension) != dim || keeper.blockPosition().distSqr(pos) > COOP_PEN_RADIUS_SQ) return
      let island = coopIsland(server, keeper)
      if (island == null) return
      let smelter = null
      players.forEach(member => {
        if (smelter == null && !member.getUuid().equals(keeper.getUuid()) && island.hasPlayer(member) && coopNearSmeltery(member)) smelter = member
      })
      if (smelter == null) return
      players.forEach(member => {
        if (!island.hasPlayer(member)) return
        if (coopStage(member, 'coop_storm_night')) {
          member.tell(Text.translate('starcrumbs.coop.storm_night', keeper.getName().getString(), smelter.getName().getString()).gold())
        }
      })
    })
  } catch (err) {
    console.error(`coop: storm night handler failed: ${err}`)
  }
})
