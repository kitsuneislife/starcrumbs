// The Arcane Convergence (P10 lote L14, D-139): the Act 4 event.
// Every new-moon night in the overworld (moon phase 4, day ticks 13000 to
// 23000, so once every eight days) magic runs high:
//   - the start and the end are announced to everyone (title and chat);
//   - any monster a player kills, anywhere, drops an arcane essence one time
//     in three;
//   - every island may claim the repeatable "Arcane Convergence" quest once
//     per convergence: its stage is open while the moon is new, and the
//     quest reward runs `/act4 convergence_claim <player>`, which closes it
//     for the whole island until the next new moon (the Summer Rush pattern
//     of act2_island_life.js). The reward pays arcane salvage, which a
//     blast furnace turns into mithril scrap (its melting needs blazing blood).
// Nothing spawns and no block changes, so the island guard has nothing to
// guard. Sleeping through the night ends it early, which is the players' call.
// The scoreboard starcrumbs_convergence mirrors the state for the console test
// in tools/tests/act4.txt: #active 0 or 1, #serial (convergences so far).
let L14_Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let L14_CONV_STAGE = 'arcane_convergence'
let L14_CONV_INTERVAL = 100
let l14ConvTicks = 0

function l14ConvData(server) {
  let data = server.persistentData
  if (!data.contains('act4Convergence')) data.put('act4Convergence', {})
  let conv = data.getCompound('act4Convergence')
  if (!conv.contains('claims')) conv.put('claims', {})
  return conv
}

// Moon phase is (day % 8); phase 0 is the full moon, phase 4 the new moon.
// The new moon keeps clear of the Slime Moon (L13), which owns the full moon.
function l14NewMoonNight(dayTime) {
  let day = Math.floor(dayTime / 24000)
  let time = dayTime % 24000
  return day % 8 == 4 && time >= 13000 && time < 23000
}

function l14Island(server, player) {
  let team = L14_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  return team != null && !team.isSpawn() ? String(team.getId()) : String(player.getUuid())
}

function l14Announce(server, key, color) {
  server.runCommandSilent('title @a times 10 70 20')
  server.runCommandSilent(`title @a title {"translate":"${key}.title","color":"${color}"}`)
  server.runCommandSilent(`title @a subtitle {"translate":"${key}.subtitle","color":"gray"}`)
  server.players.forEach(p => global.littleStar.say(p, `${key}.chat`))
}

function l14Stage(player, open) {
  if (!open) {
    if (player.stages.has(L14_CONV_STAGE)) player.stages.remove(L14_CONV_STAGE)
    return
  }
  if (player.stages.has(L14_CONV_STAGE)) return
  player.stages.add(L14_CONV_STAGE)
  try {
    Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
  } catch (err) {
    console.warn(`act4_convergence: stage task check skipped: ${err}`)
  }
}

function l14ConvTick(server) {
  let conv = l14ConvData(server)
  let active = l14NewMoonNight(Number(server.overworld().getDayTime()))
  let was = conv.getBoolean('active')
  if (active && !was) {
    conv.putInt('serial', conv.getInt('serial') + 1)
    l14Announce(server, 'starcrumbs.act4.convergence', 'light_purple')
  } else if (!active && was) {
    server.players.forEach(p => global.littleStar.say(p, 'starcrumbs.act4.convergence.end', [], { mood: 'sleepy' }))
  }
  conv.putBoolean('active', active)
  server.runCommandSilent(`scoreboard players set #active starcrumbs_convergence ${active ? 1 : 0}`)
  server.runCommandSilent(`scoreboard players set #serial starcrumbs_convergence ${conv.getInt('serial')}`)
  let claims = conv.getCompound('claims')
  server.players.forEach(p => {
    try {
      l14Stage(p, active && claims.getInt(l14Island(server, p)) != conv.getInt('serial'))
    } catch (err) {
      console.error(`act4_convergence: stage sync failed for ${p.getName().getString()}: ${err}`)
    }
  })
}

function l14SafeTick(server) {
  try {
    l14ConvTick(server)
  } catch (err) {
    console.error(`act4_convergence: tick failed: ${err}`)
  }
}

ServerEvents.loaded(event => {
  event.server.runCommandSilent('scoreboard objectives add starcrumbs_convergence dummy')
  l14SafeTick(event.server)
})
PlayerEvents.loggedIn(event => l14SafeTick(event.server))
ServerEvents.tick(event => {
  if (++l14ConvTicks < L14_CONV_INTERVAL) return
  l14ConvTicks = 0
  l14SafeTick(event.server)
})

// Monsters killed by a player during a convergence drop arcane essence.
// P11 L20: `let`, not `const`, inside the try (a let there throws
// "redeclaration" from the second kill on), and `isMonster()`, since
// EntityType.getCategory() is not reachable from scripts (pitfalls.md).
EntityEvents.death(event => {
  try {
    if (!event.source.player) return
    let entity = event.entity
    if (!l14ConvData(entity.getServer()).getBoolean('active')) return
    if (!entity.isMonster()) return
    if (Math.random() < 1 / 3) entity.block.popItem('irons_spellbooks:arcane_essence')
  } catch (err) {
    console.error(`act4_convergence: drop failed: ${err}`)
  }
})

// The quest reward closes the convergence for the claimer's island before the
// repeatable quest resets, so the stage task cannot complete twice in one night.
ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  let Arguments = event.arguments
  event.register(Commands.literal('act4')
    .then(Commands.literal('convergence_claim').requires(source => source.hasPermission(2))
      .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        let server = ctx.source.getServer()
        let player = Arguments.PLAYER.getResult(ctx, 'player')
        let conv = l14ConvData(server)
        let island = l14Island(server, player)
        conv.getCompound('claims').putInt(island, conv.getInt('serial'))
        server.players.forEach(p => { if (l14Island(server, p) == island) l14Stage(p, false) })
        return 1
      }))))
})
