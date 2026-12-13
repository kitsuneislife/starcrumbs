// Act 2 island life (P9-L6, docs/knowledge/act2-smeltery.md#expansion-p9-l6).
// 1. Recipes that bring the lote's mods in at act 2: Waystones (travel between
//    islands), Tinkers' Levelling Addon (tools that grow with you).
// 2. The season loop of the Act II chapter, read from Serene Seasons:
//    - act2_frost: granted in late autumn, for the "Before the Frost" quest.
//    - act2_summer_rush: open once per summer per island for the repeatable
//      "Summer Rush" quest; its reward runs /act2 rush_claim, and the rush
//      stays closed for the whole island until the next summer.
//    - chat notes when summer, late autumn and winter begin.
// The loop also writes the sub-season and the summer count to the scoreboard
// objective modpack_l6, which tools/tests/act2.txt reads.
const A2L_SeasonHelper = Java.loadClass('sereneseasons.api.season.SeasonHelper')
const A2L_Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
const A2L_INTERVAL = 100
let a2lTicks = 0

ServerEvents.recipes(event => {
  // ------------------------------------------------------------- Waystones
  // Stock warp stones need amethyst (act 4, the living geode). Act 2 pays
  // with its own treasures: storm gold, a witch emerald and enderman pearls.
  // The waystone and sharestone keep their obsidian base (act 2 smeltery).
  event.remove({ id: 'waystones:warp_stone' })
  event.shaped('waystones:warp_stone', ['GEG', 'EME', 'GEG'], {
    G: 'minecraft:gold_ingot',
    E: 'minecraft:ender_pearl',
    M: 'minecraft:emerald'
  }).id('modpack:gates/waystones/warp_stone')
  event.remove({ id: 'waystones:warp_dust' })
  event.shapeless('4x waystones:warp_dust', ['minecraft:ender_pearl', 'minecraft:gold_nugget'])
    .id('modpack:gates/waystones/warp_dust')

  // ------------------------------------------------ Tinkers' Levelling Addon
  // Improvable lets a tool or armor piece earn XP and level up. The stock
  // recipe asks for a Nether star (act 6); here two witch emeralds and rose gold
  // (copper + storm gold) teach it (no book: paper needs act 3 sugar cane),
  // so it opens with the act that first casts metal tools. It still costs the
  // tool's ability slot, which the second level gives back
  // (defaultconfigs/tinkerslevellingaddon-server.toml).
  event.remove({ id: 'tinkerslevellingaddon:tools/modifiers/ability/improvable' })
  event.custom({
    type: 'tconstruct:modifier',
    inputs: [
      { item: 'minecraft:emerald' },
      { item: 'tconstruct:rose_gold_ingot' },
      { item: 'minecraft:emerald' },
      { item: 'tconstruct:rose_gold_ingot' }
    ],
    tools: { tag: 'tconstruct:modifiable' },
    slots: { abilities: 1 },
    level: 1,
    allow_crystal: true,
    result: 'tinkerslevellingaddon:improvable'
  }).id('modpack:gates/tinkerslevellingaddon/improvable')

  // ------------------------------------------------------- Create Connected
  // The control chip assembly drops nether quartz (act 4) as a salvage
  // output; the same recipe without it.
  const chip = 'create_connected:incomplete_control_chip'
  event.remove({ id: 'create_connected:sequenced_assembly/control_chip' })
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { item: 'create:golden_sheet' },
    transitionalItem: { item: chip },
    loops: 3,
    results: [
      { item: 'create_connected:control_chip', chance: 120 },
      { item: 'minecraft:redstone', chance: 8 },
      { item: 'create:electron_tube', chance: 8 },
      { item: 'create:golden_sheet', chance: 5 },
      { item: 'minecraft:gold_nugget', chance: 3 },
      { item: 'create:iron_sheet', chance: 2 },
      { item: 'create:crushed_raw_gold', chance: 2 },
      { item: 'minecraft:compass', chance: 1 }
    ],
    sequence: [
      { type: 'create:deploying', ingredients: [{ item: chip }, { item: 'create:electron_tube' }], results: [{ item: chip }] },
      { type: 'create:deploying', ingredients: [{ item: chip }, { item: 'minecraft:redstone' }], results: [{ item: chip }] },
      { type: 'create:pressing', ingredients: [{ item: chip }], results: [{ item: chip }] }
    ]
  }).id('modpack:create_connected/control_chip')
})

ServerEvents.loaded(event => {
  event.server.runCommandSilent('scoreboard objectives add modpack_l6 dummy')
})

function a2lIsland(server, player) {
  const team = A2L_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUUID())
  return team != null && !team.isSpawn() ? String(team.getId()) : null
}

function a2lStage(player, stage) {
  if (player.stages.has(stage)) return
  player.stages.add(stage)
  try {
    Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
  } catch (err) {
    console.warn(`act2: stage task check skipped: ${err}`)
  }
}

// island id -> the summer number in which it last claimed the rush.
function a2lRushClaims(server) {
  const data = server.persistentData
  if (!data.contains('act2RushClaims')) data.put('act2RushClaims', {})
  return data.getCompound('act2RushClaims')
}

function a2lSeasonTick(server) {
  const data = server.persistentData
  const sub = A2L_SeasonHelper.getSeasonState(server.overworld()).getSubSeason()
  const subName = String(sub.name())
  const summer = subName.endsWith('_SUMMER')
  const last = data.contains('act2SubSeason') ? data.getString('act2SubSeason') : ''

  // Count summers: a new one starts on the change into summer (or on the
  // first look, if the world starts in summer).
  let serial = data.getInt('act2Summer')
  if (summer && (serial == 0 || (last != '' && !String(last).endsWith('_SUMMER')))) {
    serial++
    data.putInt('act2Summer', serial)
  }
  if (last != subName) {
    data.putString('act2SubSeason', subName)
    let note = null
    if (last != '') {
      if (subName == 'EARLY_SUMMER') note = 'modpack.act2.summer_rush.open'
      else if (subName == 'LATE_AUTUMN') note = 'modpack.act2.frost_warning'
      else if (subName == 'EARLY_WINTER') note = 'modpack.act2.winter'
    }
    if (note != null) server.players.forEach(p => p.tell(Text.translate(note).gold()))
  }
  server.runCommandSilent(`scoreboard players set #subseason modpack_l6 ${sub.ordinal()}`)
  server.runCommandSilent(`scoreboard players set #summers modpack_l6 ${serial}`)

  const claims = a2lRushClaims(server)
  server.players.forEach(p => {
    if (subName == 'LATE_AUTUMN') a2lStage(p, 'act2_frost')
    const island = a2lIsland(server, p)
    const open = summer && island != null && claims.getInt(island) != serial
    if (open) a2lStage(p, 'act2_summer_rush')
    else if (p.stages.has('act2_summer_rush')) p.stages.remove('act2_summer_rush')
  })
}

// The Summer Rush reward runs "/act2 rush_claim <player>": it closes the rush
// for the claimer's whole island at once, before the repeatable quest resets,
// so the stage task cannot complete again in the same summer.
function a2lClaimRush(server, player) {
  const island = a2lIsland(server, player)
  if (island != null) a2lRushClaims(server).putInt(island, server.persistentData.getInt('act2Summer'))
  server.players.forEach(p => {
    if (p.getUUID().equals(player.getUUID()) || (island != null && a2lIsland(server, p) == island)) {
      p.stages.remove('act2_summer_rush')
    }
  })
}

ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  const Arguments = event.arguments
  event.register(Commands.literal('act2')
    .requires(source => source.hasPermission(2))
    .then(Commands.literal('rush_claim')
      .then(Commands.argument('player', Arguments.PLAYER.create(event)).executes(ctx => {
        a2lClaimRush(ctx.source.getServer(), Arguments.PLAYER.getResult(ctx, 'player'))
        return 1
      }))))
})

PlayerEvents.loggedIn(event => {
  try {
    a2lSeasonTick(event.server)
  } catch (err) {
    console.error(`act2: season loop failed: ${err}`)
  }
})

ServerEvents.tick(event => {
  if (++a2lTicks < A2L_INTERVAL) return
  a2lTicks = 0
  try {
    a2lSeasonTick(event.server)
  } catch (err) {
    console.error(`act2: season loop failed: ${err}`)
  }
})
