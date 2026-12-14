// Act 3 "Slime & Brass" (P4). Design: docs/knowledge/act3-slime-brass.md.
// Slime comes from a quest seed (earth slime grass seeds and a slime sapling);
// slimes then spawn on the slimy grass the team plants. Three rules live here:
//   1. Slime flux: the new act 3 alloys (brass, pig iron) need a splash of
//      earth slime in the smeltery, so they wait for the slime farm.
//   2. The Freezing Pit: a skeleton held in powder snow turns into a stray
//      (vanilla), and strays melt into molten zinc instead of milk.
//   3. Mana bridges: Botania infuses what a void island lacks (sky slime
//      seeds, rose quartz for electron tubes, coal, powder snow).

ServerEvents.tags('entity_type', event => {
  // Strays leave the skeleton melting tag (milk) for their own zinc recipe.
  // The tag held #minecraft:skeletons, which includes strays.
  event.remove('tconstruct:meltable/skeleton', '#minecraft:skeletons')
  event.add('tconstruct:meltable/skeleton', ['minecraft:skeleton', 'minecraft:wither_skeleton'])
})

ServerEvents.recipes(event => {
  // ------------------------------------------------------ 2. The Freezing Pit
  event.custom({
    type: 'tconstruct:entity_melting',
    entity: { type: 'minecraft:stray' },
    result: { tag: 'forge:molten_zinc', amount: 10 },
    damage: 4
  }).id('starcrumbs:entity_melting/stray_to_zinc')
  // The stray head joins the zinc side too (skulls of the other skeletons stay milk).
  event.remove({ id: 'tconstruct:smeltery/entity_melting/heads/skeleton' })
  event.custom({
    type: 'tconstruct:melting',
    ingredient: [{ item: 'minecraft:skeleton_skull' }, { item: 'minecraft:wither_skeleton_skull' }],
    result: { fluid: 'minecraft:milk', amount: 250 },
    temperature: 0,
    time: 47
  }).id('starcrumbs:melting/skeleton_heads_to_milk')
  event.custom({
    type: 'tconstruct:melting',
    ingredient: { item: 'tconstruct:stray_head' },
    result: { tag: 'forge:molten_zinc', amount: 90 },
    temperature: 420,
    time: 50
  }).id('starcrumbs:melting/stray_head_to_zinc')

  // ---------------------------------------------------------- 1. Slime flux
  event.remove({ id: 'tconstruct:smeltery/alloys/molten_brass' })
  event.custom({
    type: 'tconstruct:alloy',
    inputs: [
      { tag: 'forge:molten_copper', amount: 90 },
      { tag: 'forge:molten_zinc', amount: 90 },
      { tag: 'forge:slime', amount: 25 }
    ],
    result: { tag: 'forge:molten_brass', amount: 180 },
    temperature: 605
  }).id('starcrumbs:alloys/brass_with_slime_flux')
  event.remove({ id: 'tconstruct:smeltery/alloys/molten_pig_iron' })
  event.custom({
    type: 'tconstruct:alloy',
    inputs: [
      { tag: 'forge:molten_iron', amount: 90 },
      { tag: 'tconstruct:meat_soup', amount: 500 },
      { tag: 'forge:honey', amount: 250 },
      { tag: 'forge:slime', amount: 25 }
    ],
    result: { fluid: 'tconstruct:molten_pig_iron', amount: 180 },
    temperature: 811
  }).id('starcrumbs:alloys/pig_iron_with_slime_flux')

  // -------------------------------------------------------- 3. Mana bridges
  // Sky slimes spawn only on sky slimy grass; mana brightens the earth kind.
  event.custom({
    type: 'botania:mana_infusion',
    input: { item: 'tconstruct:earth_slime_grass_seeds' },
    output: { item: 'tconstruct:sky_slime_grass_seeds' },
    mana: 2000
  }).id('starcrumbs:mana_infusion/sky_slime_grass_seeds')
  event.custom({
    type: 'botania:mana_infusion',
    input: { item: 'tconstruct:earth_slime_sapling' },
    output: { item: 'tconstruct:sky_slime_sapling' },
    mana: 5000
  }).id('starcrumbs:mana_infusion/sky_slime_sapling')
  // Electron tubes need rose quartz, and quartz is a Nether item (act 4).
  // Nine redstone and mana make one rose quartz; Create's own recipe stays.
  event.custom({
    type: 'botania:mana_infusion',
    input: { item: 'minecraft:redstone_block' },
    output: { item: 'create:rose_quartz' },
    mana: 5000
  }).id('starcrumbs:mana_infusion/rose_quartz')
  // Runes of earth need a coal block; the island grows only charcoal.
  event.custom({
    type: 'botania:mana_infusion',
    input: { item: 'minecraft:charcoal' },
    output: { item: 'minecraft:coal' },
    mana: 500
  }).id('starcrumbs:mana_infusion/coal_from_charcoal')
  // Powder snow for the Freezing Pit outside winter (in winter a cauldron
  // left in the snowfall fills for free).
  event.custom({
    type: 'botania:mana_infusion',
    input: { item: 'minecraft:water_bucket' },
    output: { item: 'minecraft:powder_snow_bucket' },
    mana: 2500
  }).id('starcrumbs:mana_infusion/powder_snow_bucket')

  // Crushing wheels arrive here, and crushed gold (from dungeon raw gold or
  // precision mechanism salvage) washes into Nether quartz by default. Quartz
  // is the Act 4 marker, so washing keeps only the nuggets.
  event.remove({ id: 'create:splashing/crushed_raw_gold' })
  event.custom({
    type: 'create:splashing',
    ingredients: [{ item: 'create:crushed_raw_gold' }],
    results: [{ item: 'minecraft:gold_nugget', count: 9 }]
  }).id('starcrumbs:splashing/crushed_raw_gold')
})

// ------------------------------------------------------- Breaking the Seal
// The act gate (D-010). A rune of summer fitted with slimesteel and brass on
// a Create belt makes the Nether sigil; used on a complete obsidian frame it lights the portal and gives the
// "nether" stage to every member of the island, now and at their next login.
// The seal itself is kubejs/startup_scripts/nether_seal.js.
let A3_SkyblockSavedData = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')
let A3_NETHER_STAGE = 'nether'
let A3_SIGIL = 'starcrumbs:nether_sigil'
// Server flag nether_seal.js reads: a sigil is lighting a frame right now.
let A3_SIGIL_LIGHTING = 'netherSigilLighting'

// P11 L19 (D-184): the sigil is assembled on a Create belt, so the gate asks
// for all three pillars at once: a Botania rune, a Tinkers slimesteel ingot
// pressed in by a deployer, and molten brass poured by a spout.
ServerEvents.recipes(event => {
  let part = 'starcrumbs:incomplete_nether_sigil'
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { item: 'botania:rune_summer' },
    transitionalItem: { item: part },
    loops: 1,
    results: [{ item: A3_SIGIL }],
    sequence: [
      {
        type: 'create:deploying',
        ingredients: [{ item: part }, { tag: 'forge:ingots/slimesteel' }],
        results: [{ item: part }]
      },
      {
        type: 'create:filling',
        ingredients: [{ item: part }, { fluidTag: 'forge:molten_brass', amount: 360 }],
        results: [{ item: part }]
      },
      {
        type: 'create:pressing',
        ingredients: [{ item: part }],
        results: [{ item: part }]
      }
    ]
  }).id('starcrumbs:sequenced_assembly/nether_sigil')

  // Slime flux reaches Create's mixer too (it is an Act 4 machine, heated by
  // a blaze burner): brass from copper and zinc always takes a splash of slime.
  event.remove({ id: 'create:mixing/brass_ingot' })
  event.custom({
    type: 'create:mixing',
    heatRequirement: 'heated',
    ingredients: [
      { tag: 'forge:ingots/copper' },
      { tag: 'forge:ingots/zinc' },
      { fluidTag: 'forge:slime', amount: 25 }
    ],
    results: [{ item: 'create:brass_ingot', count: 2 }]
  }).id('starcrumbs:mixing/brass_with_slime_flux')

  // P11-L23 (D-225): Botania's manasteel gear and bows leave the pack; the
  // list and reasons are in startup_scripts/act3_botania_gear.js.
  act3BotaniaGear().forEach(output => event.remove({ output: output }))
})

// The Botania gear removed by D-225, as strings and regular expressions.
function act3BotaniaGear() {
  return String(global.act3BotaniaGearRemoved || '').split('\n').filter(s => s.length)
    .map(s => s.startsWith('^') ? new RegExp(s) : s)
}

// Island id of a player, or null when they have none (the spawn team).
function a3IslandId(server, player) {
  let team = A3_SkyblockSavedData.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  return team != null && !team.isSpawn() ? String(team.getId()) : null
}

// True when the player stands within the home radius of their own island center,
// so a visitor is never taken for an islander (P11 L19, the Slime Moon).
// P13 L25 (D-256): half the island distance (128 at 256 apart), from
// global.commonsHomeRadius in commons.js; it was 1024 when islands sat 8192 apart.
function a3OnOwnIsland(server, player) {
  let team = A3_SkyblockSavedData.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  if (team == null || team.isSpawn()) return false
  let center = team.getIsland().getCenter()
  let dx = player.x - center.getX(), dz = player.z - center.getZ()
  let r = global.commonsHomeRadius ? global.commonsHomeRadius() : 128 // P13 L25
  return dx * dx + dz * dz <= r * r
}

function a3UnsealedIslands(server) {
  let data = server.persistentData
  if (!data.contains('netherUnsealed')) data.put('netherUnsealed', {})
  return data.getCompound('netherUnsealed')
}

// Gives the stage to a player whose island broke the seal.
function a3SyncSeal(server, player) {
  if (player.stages.has(A3_NETHER_STAGE)) return
  let island = a3IslandId(server, player)
  if (island != null && a3UnsealedIslands(server).contains(island)) {
    player.stages.add(A3_NETHER_STAGE)
    global.littleStar.say(player, 'starcrumbs.nether.unsealed')
  }
}

// Lights the obsidian frame around `fire` (an air block inside it) and returns
// true when a Nether portal formed. The seal lets this one fire through: the
// server flag below is read by nether_seal.js while the fire is placed (P11
// L19: a flag replaces the borrowed stage, so the console can test the gate).
function a3LightFrame(server, level, fire) {
  if (fire.id != 'minecraft:air') return false
  let data = server.persistentData
  data.putBoolean(A3_SIGIL_LIGHTING, true)
  try {
    fire.set('minecraft:fire')
  } finally {
    data.remove(A3_SIGIL_LIGHTING)
  }
  let lit = level.getBlock(fire.pos).id
  if (lit == 'minecraft:nether_portal') return true
  if (lit == 'minecraft:fire') fire.set('minecraft:air')
  return false
}

// Marks the user's island unsealed, stages every member online, and plays
// the opening at the portal.
function a3BreakSeal(server, level, fire, player) {
  let island = a3IslandId(server, player)
  if (island != null) a3UnsealedIslands(server).putBoolean(island, true)
  server.players.forEach(member => {
    if (member.uuid.equals(player.uuid) || (island != null && a3IslandId(server, member) == island)) {
      if (!member.stages.has(A3_NETHER_STAGE)) member.stages.add(A3_NETHER_STAGE)
      global.littleStar.say(member, 'starcrumbs.nether.unsealed')
    }
  })
  let dim = level.dimension
  let x = fire.x + 0.5, y = fire.y + 0.5, z = fire.z + 0.5
  server.runCommandSilent(`execute in ${dim} run playsound minecraft:block.end_portal.spawn master @a ${x} ${y} ${z} 2 0.8`)
  server.runCommandSilent(`execute in ${dim} run particle minecraft:soul_fire_flame ${x} ${y} ${z} 1 2 1 0.05 200`)
  console.info(`act3: ${player.username} broke the Nether seal for island ${island}`)
}

BlockEvents.rightClicked('minecraft:obsidian', event => {
  let player = event.player
  if (player == null || event.item.id != A3_SIGIL) return
  event.cancel()
  try {
    let fire = event.block.offset(event.facing)
    if (!a3LightFrame(event.server, event.level, fire)) {
      player.displayClientMessage(Text.translate('starcrumbs.nether.frame').gold(), true)
      return
    }
    if (!player.isCreative()) event.item.shrink(1)
    a3BreakSeal(event.server, event.level, fire, player)
  } catch (err) {
    console.error(`act3: the Nether sigil failed: ${err}`)
  }
})

PlayerEvents.loggedIn(event => a3SyncSeal(event.server, event.player))

// Players who join an unsealed island while online get the stage within 10 s.
let a3SealTicks = 0
ServerEvents.tick(event => {
  if (++a3SealTicks < 200) return
  a3SealTicks = 0
  event.server.players.forEach(player => a3SyncSeal(event.server, player))
})
