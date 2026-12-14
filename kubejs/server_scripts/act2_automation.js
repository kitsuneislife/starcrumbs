// Act 2 automation (P10-L12, docs/knowledge/act2-smeltery.md#expansion-p10-l12).
// Create feeds Tinkers and Tinkers feeds Create:
//   1. Reinforcements are poured by a Create spout, never cast by hand
//      (molten metal from the smeltery onto a pattern or an obsidian pane).
//      They are the armor-protection path of Tinkers growth (D-116).
//   2. The Magnetic modifier is an electromagnet: a copper spool and an iron
//      rod from the Crafts & Additions rolling mill replace the compass (D-117).
//   3. Create's drill and saw bits are Tinkers parts: an iron pick head and an
//      iron small blade cast in the smeltery (D-118).
//   4. A spout pours 10 mb of molten iron onto andesite for andesite alloy,
//      the same ratio as the casting basin and the mixer (D-119).
// And the act 2 event, the Iron Tide (D-120): on third-quarter (half) moon
// nights (moon phase 2; the full moon is act 3's Slime Moon), players who
// called the tide (Act II quest "The Iron Tide") see zombie packs rise on the
// dark ground around them, and every monster the smeltery melts during the
// tide counts for their island. 32 melts in one tide grant act2_tide_rider
// (Workshop); with two islanders nearby also coop_tide_watch (Co-op).
// Text: tools/strings.d/l12.jsonc. Tests: tools/tests/act2.txt.
let A2A_Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let A2A_Monster = Java.loadClass('net.minecraft.world.entity.monster.Monster')
let A2A_EntityType = Java.loadClass('net.minecraft.world.entity.EntityType')
let A2A_MobSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType')
let A2A_BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
let A2A_AABB = Java.loadClass('net.minecraft.world.phys.AABB')
let A2A_Zombie = Java.loadClass('net.minecraft.world.entity.monster.Zombie')

let A2A_INTERVAL = 100          // loop every 5 s
let A2A_PULSE_EVERY = 2         // a spawn pulse every second loop (10 s)
let A2A_PACK = 2                // zombies per pulse and player
let A2A_CAP = 16                // tide zombies alive near one player
let A2A_RIDER = 32              // melts in one tide for act2_tide_rider
let A2A_WATCH_RANGE_SQ = 64 * 64
let A2A_TIDE_STAGE = 'act2_iron_tide'
let A2A_TAG = 'starcrumbs_tide'
let A2A_MOON_PHASE = 2         // third quarter (see a2aNatural)
let a2aTicks = 0
let a2aLoops = 0

// ------------------------------------------------------------------ recipes
ServerEvents.recipes(event => {
  // 1. Reinforcements: spout only. Same metal per piece as the old casting,
  // so their melting recipes (90 mb back) stay balanced.
  let pattern = { item: 'tconstruct:pattern' }
  let pane = { item: 'tconstruct:obsidian_pane' }
  let reinforcements = [
    ['iron', pattern, { fluidTag: 'forge:molten_iron', amount: 90 }],
    ['gold', pattern, { fluidTag: 'forge:molten_gold', amount: 90 }],
    ['obsidian', pattern, { fluidTag: 'tconstruct:molten_obsidian', amount: 1000 }],
    ['emerald', pane, { fluidTag: 'tconstruct:molten_emerald', amount: 25 }],
    ['seared', pattern, { fluidTag: 'tconstruct:seared_stone', amount: 250 }]
  ]
  reinforcements.forEach(r => {
    let metal = r[0]
    event.remove({ id: `tconstruct:tools/modifiers/${metal}_reinforcement` })
    event.custom({
      type: 'create:filling',
      ingredients: [r[1], r[2]],
      results: [{ item: `tconstruct:${metal}_reinforcement` }]
    }).id(`starcrumbs:act2/filling/${metal}_reinforcement`)
  })
  // The seared reinforcement also took scorched stone (act 4 and later).
  event.custom({
    type: 'create:filling',
    ingredients: [pattern, { fluidTag: 'tconstruct:scorched_stone', amount: 250 }],
    results: [{ item: 'tconstruct:seared_reinforcement' }]
  }).id('starcrumbs:act2/filling/seared_reinforcement_from_scorched')

  // 2. Magnetic: an electromagnet instead of a compass, one per level.
  let magnet = [{ item: 'createaddition:copper_spool' }, { tag: 'forge:rods/iron' }]
  event.remove({ id: 'tconstruct:tools/modifiers/upgrade/magnetic' })
  event.custom({
    type: 'tconstruct:modifier',
    inputs: magnet,
    tools: [{ tag: 'tconstruct:modifiable/melee/weapon' }, { tag: 'tconstruct:modifiable/harvest' }],
    slots: { upgrades: 1 },
    level: { max: 5 },
    allow_crystal: true,
    result: 'tconstruct:magnetic'
  }).id('starcrumbs:act2/magnetic_electromagnet')
  event.remove({ id: 'tconstruct:tools/modifiers/upgrade/magnetic_armor' })
  event.custom({
    type: 'tconstruct:modifier',
    inputs: magnet,
    tools: { tag: 'tconstruct:modifiable/armor/worn' },
    slots: { upgrades: 1 },
    level: 1,
    allow_crystal: true,
    result: 'tconstruct:magnetic'
  }).id('starcrumbs:act2/magnetic_electromagnet_armor')

  // 3. Drill and saw bits are cast in the smeltery.
  let ironPart = part => Item.of(part, '{Material:"tconstruct:iron"}').weakNBT()
  event.remove({ id: 'create:crafting/kinetics/mechanical_drill' })
  event.shaped('create:mechanical_drill', [' A ', 'AIA', ' C '], {
    A: 'create:andesite_alloy',
    I: ironPart('tconstruct:pick_head'),
    C: 'create:andesite_casing'
  }).id('starcrumbs:act2/mechanical_drill')
  event.remove({ id: 'create:crafting/kinetics/mechanical_saw' })
  event.shaped('create:mechanical_saw', [' A ', 'AIA', ' C '], {
    A: '#forge:plates/iron',
    I: ironPart('tconstruct:small_blade'),
    C: 'create:andesite_casing'
  }).id('starcrumbs:act2/mechanical_saw')

  // 4. Andesite alloy on a belt: a spout over andesite, fed from the smeltery.
  event.custom({
    type: 'create:filling',
    ingredients: [{ item: 'minecraft:andesite' }, { fluidTag: 'forge:molten_iron', amount: 10 }],
    results: [{ item: 'create:andesite_alloy' }]
  }).id('starcrumbs:act2/filling/andesite_alloy')
})

// --------------------------------------------------------------- Iron Tide
ServerEvents.loaded(event => {
  event.server.runCommandSilent('scoreboard objectives add starcrumbs_l12 dummy')
})

function a2aIsland(server, player) {
  let team = A2A_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  return team != null && !team.isSpawn() ? String(team.getId()) : null
}

function a2aStage(player, stage) {
  if (player.stages.has(stage)) return false
  player.stages.add(stage)
  try {
    Java.loadClass('dev.ftb.mods.ftbquests.quest.task.StageTask').checkStages(player)
  } catch (err) {
    console.warn(`act2 tide: stage task check skipped: ${err}`)
  }
  return true
}

// Persistent tide state: serial, active flag, forced mode and melts per island.
function a2aState(server) {
  let data = server.persistentData
  if (!data.contains('act2Tide')) data.put('act2Tide', {})
  let tide = data.getCompound('act2Tide')
  if (!tide.contains('melts')) tide.put('melts', {})
  return tide
}

function a2aEligible(server) {
  let out = []
  server.players.forEach(p => {
    if (p.stages.has(A2A_TIDE_STAGE) && String(p.level.dimension) == 'minecraft:overworld') out.push(p)
  })
  return out
}

// Third-quarter moon (phase 2, day % 8 == 2) from dusk to dawn, unless forced
// by /act2 tide. Full moon (0) is the Slime Moon (L13), new moon (4) the
// Arcane Convergence (L14).
function a2aNatural(level) {
  let tod = Number(level.getDayTime()) % 24000
  return level.getMoonPhase() == A2A_MOON_PHASE && tod >= 13000 && tod < 23000
}

// Spawn up to A2A_PACK zombies on a dark, valid spot near (x, y, z), with the
// vanilla monster rules (difficulty, darkness, solid ground). Returns the count.
// The highest spot in a column (top to bottom) with two air blocks where a
// natural zombie could spawn, or null.
function a2aSpot(level, px, pz, top, bottom, random) {
  let py = top
  while (py >= bottom) {
    let pos = new A2A_BlockPos(px, py, pz)
    if (level.getBlockState(pos).isAir() && level.getBlockState(pos.above()).isAir() &&
      A2A_Monster.checkMonsterSpawnRules(A2A_EntityType.ZOMBIE, level, A2A_MobSpawnType.NATURAL, pos, random)) return pos
    py--
  }
  return null
}

function a2aPulse(level, x, y, z, rMin, rMax) {
  x = Number(x); y = Number(y); z = Number(z)
  let random = level.getRandom()
  let center = new A2A_AABB(x - rMax, y - 24, z - rMax, x + rMax, y + 24, z + rMax)
  let alive = 0
  level.getEntitiesOfClass(A2A_Zombie, center).forEach(e => { if (e.getTags().contains(A2A_TAG)) alive++ })
  if (alive >= A2A_CAP) return 0
  let top = Math.floor(y) + 20
  let bottom = Math.floor(y) - 20
  for (let attempt = 0; attempt < 12; attempt++) {
    // A random column in the ring rMin..rMax (KubeJS Rhino has no Math.PI, so no trigonometry).
    let dx = (Math.random() * 2 - 1) * rMax
    let dz = (Math.random() * 2 - 1) * rMax
    let d2 = dx * dx + dz * dz
    let spot = d2 < rMin * rMin || d2 > rMax * rMax ? null
      : a2aSpot(level, Math.floor(x + dx), Math.floor(z + dz), top, bottom, random)
    if (spot != null) {
      for (let i = 0; i < A2A_PACK; i++) {
        level.getServer().runCommandSilent(`execute in minecraft:overworld run summon minecraft:zombie ${spot.getX() + 0.5} ${spot.getY()} ${spot.getZ() + 0.5} {Tags:["${A2A_TAG}"]}`)
      }
      level.getServer().runCommandSilent(`scoreboard players add #tide_spawned starcrumbs_l12 ${A2A_PACK}`)
      return A2A_PACK
    }
  }
  return 0
}

function a2aRise(server, tide) {
  tide.putInt('serial', tide.getInt('serial') + 1)
  tide.put('melts', {})
  tide.putBoolean('active', true)
  a2aEligible(server).forEach(p => global.littleStar.say(p, 'starcrumbs.act2.tide.rise'))
}

function a2aEbb(server, tide) {
  tide.putBoolean('active', false)
  let melts = tide.getCompound('melts')
  a2aEligible(server).forEach(p => {
    let island = a2aIsland(server, p)
    let count = island != null ? melts.getInt(island) : 0
    global.littleStar.say(p, 'starcrumbs.act2.tide.ebb', [String(count)], { mood: 'sleepy' })
  })
}

function a2aTideTick(server) {
  let level = server.overworld()
  let tide = a2aState(server)
  let forced = tide.getInt('forced') // 1 start, 0 follow the moon
  let active = forced == 1 || a2aNatural(level)
  let wasActive = tide.getBoolean('active')
  if (active && !wasActive) a2aRise(server, tide)
  else if (!active && wasActive) a2aEbb(server, tide)
  server.runCommandSilent(`scoreboard players set #tide starcrumbs_l12 ${active ? 1 : 0}`)

  // Morning warning on a third-quarter-moon day.
  let day = Math.floor(Number(level.getDayTime()) / 24000)
  let tod = Number(level.getDayTime()) % 24000
  if (level.getMoonPhase() == A2A_MOON_PHASE && tod < 12000 && tide.getInt('warnedDay') != day + 1) {
    tide.putInt('warnedDay', day + 1)
    a2aEligible(server).forEach(p => global.littleStar.say(p, 'starcrumbs.act2.tide.warn'))
  }

  if (!active || ++a2aLoops % A2A_PULSE_EVERY != 0) return
  a2aEligible(server).forEach(p => {
    if (!a2aAtHome(server, p)) return
    a2aPulse(level, p.getX(), p.getY(), p.getZ(), 12, 40)
  })
}

// P11-L18: the tide only rises around a player on their own island, never at
// the spawn hub or on an island they visit (D-178).
// P13 L25 (D-256): home is half the island distance (128 at 256 apart), from
// global.commonsHomeRadius in commons.js, so it never reaches a neighbour.
function a2aAtHome(server, player) {
  try {
    let team = A2A_Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
    if (team == null || team.isSpawn() || team.getIsland() == null) return false
    let center = team.getIsland().getCenter()
    let dx = Number(player.getX()) - center.getX()
    let dz = Number(player.getZ()) - center.getZ()
    let r = global.commonsHomeRadius ? global.commonsHomeRadius() : 128 // P13 L25
    return dx * dx + dz * dz <= r * r
  } catch (err) {
    console.error(`act2_automation: home check failed: ${err}`)
    return false
  }
}

// A monster the smeltery melts during the tide counts for the island of the
// nearest islander within 64 blocks who is on their own island (D-178).
EntityEvents.death(event => {
  try {
    let entity = event.entity
    if (entity.level.isClientSide() || String(entity.level.dimension) != 'minecraft:overworld') return
    // DamageSource.toString() is "DamageSource (<msgId>)"; getMsgId is not exposed to scripts.
    let msg = String(event.source).replace(/^DamageSource \(|\)$/g, '')
    if (!msg.startsWith('tconstruct.smeltery')) return
    if (!entity.isMonster()) return
    let server = entity.getServer()
    let tide = a2aState(server)
    if (!tide.getBoolean('active') && tide.getInt('forced') != 1) return
    server.runCommandSilent('scoreboard players add #tide_melts starcrumbs_l12 1')

    let pos = entity.blockPosition()
    let nearest = null
    let best = A2A_WATCH_RANGE_SQ
    let near = []
    server.players.forEach(p => {
      if (String(p.level.dimension) != 'minecraft:overworld') return
      let d = p.blockPosition().distSqr(pos)
      if (d > A2A_WATCH_RANGE_SQ) return
      // Visitors are skipped: a melt counts for an islander at home (D-178).
      if (!a2aAtHome(server, p)) return
      near.push(p)
      if (d <= best) { best = d; nearest = p }
    })
    if (nearest == null) return
    let island = a2aIsland(server, nearest)
    if (island == null) return
    let melts = tide.getCompound('melts')
    let count = melts.getInt(island) + 1
    melts.putInt(island, count)
    if (count != A2A_RIDER) return
    let watchers = near.filter(p => a2aIsland(server, p) == island)
    server.players.forEach(p => {
      if (a2aIsland(server, p) != island) return
      if (a2aStage(p, 'act2_tide_rider')) global.littleStar.say(p, 'starcrumbs.act2.tide.rider', [String(A2A_RIDER)])
    })
    if (watchers.length >= 2) {
      watchers.forEach(p => {
        if (a2aStage(p, 'coop_tide_watch')) global.littleStar.say(p, 'starcrumbs.act2.tide.watch')
      })
    }
  } catch (err) {
    console.error(`act2 tide: melt counter failed: ${err}`)
  }
})

// /act2 tide start|stop: force a tide (tests, admins); stop returns to the moon.
// /act2 tide pulse <pos>: one spawn pulse around a position (tests).
ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  let Arguments = event.arguments
  event.register(Commands.literal('act2')
    .then(Commands.literal('tide').requires(source => source.hasPermission(2))
      .then(Commands.literal('start').executes(ctx => {
        a2aState(ctx.source.getServer()).putInt('forced', 1)
        a2aTideTick(ctx.source.getServer())
        return 1
      }))
      .then(Commands.literal('stop').executes(ctx => {
        a2aState(ctx.source.getServer()).putInt('forced', 0)
        a2aTideTick(ctx.source.getServer())
        return 1
      }))
      .then(Commands.literal('pulse')
        .then(Commands.argument('pos', Arguments.BLOCK_POS.create(event)).executes(ctx => {
          try {
            let pos = Arguments.BLOCK_POS.getResult(ctx, 'pos')
            let lv = ctx.source.getServer().overworld()
            return a2aPulse(lv, pos.getX() + 0.5, pos.getY(), pos.getZ() + 0.5, 2, 8)
          } catch (err) {
            console.error(`act2 tide: pulse failed: ${err}`)
            return 0
          }
        })))))
})

ServerEvents.tick(event => {
  if (++a2aTicks < A2A_INTERVAL) return
  a2aTicks = 0
  try {
    a2aTideTick(event.server)
  } catch (err) {
    console.error(`act2 tide: loop failed: ${err}`)
  }
})
