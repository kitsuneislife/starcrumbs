// Act 4 "Nether" (P5). Design: docs/knowledge/act4-nether.md.

// ------------------------------------------------------------ Blazing blood
// Blazing blood (1500 degree fuel) opens Act 5: manyullyn, hepatizon and
// queen's slime. Its only source is the blazing heart, which a blaze drops
// only when a player of a woken island (stage "blaze", granted by the Act 4
// gate below) kills it. Tinkers' blaze melting and blaze head melting go.
let BLAZE_STAGE = 'blaze'

ServerEvents.recipes(event => {
  event.remove({ id: 'tconstruct:smeltery/entity_melting/blaze' })
  event.remove({ id: 'tconstruct:smeltery/entity_melting/heads/blaze' })
  // Lava (1000 degrees) melts a heart, so the first one bootstraps the fuel.
  event.custom({
    type: 'tconstruct:melting',
    ingredient: { item: 'starcrumbs:blazing_heart' },
    result: { fluid: 'tconstruct:blazing_blood', amount: 250 },
    temperature: 900,
    time: 90
  }).id('starcrumbs:smeltery/melting/blazing_heart')
})

EntityEvents.death('minecraft:blaze', event => {
  let player = event.source.player
  if (!player || !player.stages.has(BLAZE_STAGE)) return
  event.entity.block.popItem('starcrumbs:blazing_heart')
})

// ------------------------------------------------------------ Act 4 sources
// What a void island cannot find in the Nether, made with Act 4 tools.
ServerEvents.recipes(event => {
  // Living geode: molten quartz cast over smooth basalt (consumed) grows a
  // budding amethyst. Placed on the island it grows the amethyst that
  // amethyst bronze needs (90 copper + 100 amethyst in the smeltery).
  event.custom({
    type: 'tconstruct:casting_basin',
    cast: { item: 'minecraft:smooth_basalt' },
    cast_consumed: true,
    fluid: { fluid: 'tconstruct:molten_quartz', amount: 1000 },
    result: 'minecraft:budding_amethyst',
    cooling_time: 300
  }).id('starcrumbs:casting/living_geode')

  // Soul-stained amethyst: a soul-fire fan (Create haunting) turns amethyst
  // shards into lapis. A void world has no lapis, and the enchanting table
  // (Apotheosis, this act) and Botania's terra plate (act 5) both need it.
  event.custom({
    type: 'create:haunting',
    ingredients: [{ item: 'minecraft:amethyst_shard' }],
    results: [{ item: 'minecraft:lapis_lazuli' }]
  }).id('starcrumbs:haunting/lapis_from_amethyst')

  // Deep stone under heat and pressure: a heated basin (blaze burner) presses
  // cobblestone into cobbled deepslate, for polished deepslate (scroll forge)
  // and Apotheosis' gem-fused slate.
  event.custom({
    type: 'create:compacting',
    heatRequirement: 'heated',
    ingredients: [{ item: 'minecraft:cobblestone' }, { item: 'minecraft:cobblestone' }],
    results: [{ item: 'minecraft:cobbled_deepslate' }]
  }).id('starcrumbs:compacting/cobbled_deepslate')

  // Cinder essence (Iron's alchemist cauldron and fire spells): blazes melt
  // into molten cinder essence instead of blazing blood; Construct's Casting
  // casts 250 mB into one essence. The citadel keeper stays a bonus source.
  event.custom({
    type: 'tconstruct:entity_melting',
    entity: { tag: 'forge:blazes' },
    result: { fluid: 'constructs_casting:cinder_essence', amount: 10 },
    damage: 2
  }).id('starcrumbs:smeltery/entity_melting/blaze_cinder')
})

// ------------------------------------------------- Gate: the Nether wakes
// The team forges a Wakening Ember (Ignis' ignitium and the act's other
// spoils) and uses it on a blaze spawner in the Nether. Every member of the
// island gets the "blaze" stage, now or at their next login; from then on
// their blaze kills drop blazing hearts (above). Act 5 builds on that stage.
let A4Skyblock = Java.loadClass('de.melanx.skyblockbuilder.data.SkyblockSavedData')

ServerEvents.recipes(event => {
  event.shaped('starcrumbs:wakening_ember', ['BIB', 'CTC', 'BOB'], {
    I: 'cataclysm:ignitium_ingot',
    B: 'tconstruct:amethyst_bronze_ingot',
    C: '#forge:ingots/cobalt',
    T: 'minecraft:ghast_tear',
    O: 'minecraft:crying_obsidian'
  }).id('starcrumbs:wakening_ember')
})

// Island id of a player ("player:<uuid>" when they have no island).
function wakeKey(server, player) {
  let island = A4Skyblock.get(server.overworld()).getTeamFromPlayer(player.getUuid())
  if (island != null && !island.isSpawn()) return `island:${island.getId()}`
  return `player:${player.getUuid()}`
}

function wokenIslands(server) {
  let data = server.persistentData
  if (!data.contains('blazeIslands')) data.put('blazeIslands', {})
  return data.getCompound('blazeIslands')
}

function grantBlaze(player) {
  if (player.stages.has(BLAZE_STAGE)) return
  player.stages.add(BLAZE_STAGE)
  global.littleStar.say(player, 'starcrumbs.act4.wakes.member')
}

BlockEvents.rightClicked('minecraft:spawner', event => {
  let player = event.player, block = event.block, item = event.item, server = event.server, level = event.level
  if (item.id != 'starcrumbs:wakening_ember') return
  event.cancel()
  if (String(level.dimension) != 'minecraft:the_nether') {
    player.setStatusMessage(Text.translate('starcrumbs.act4.wakes.not_nether').red())
    return
  }
  let spawned = block.entityData.getCompound('SpawnData').getCompound('entity').getString('id')
  if (spawned != 'minecraft:blaze') {
    player.setStatusMessage(Text.translate('starcrumbs.act4.wakes.not_blaze').red())
    return
  }
  let key = wakeKey(server, player)
  let woken = wokenIslands(server)
  if (woken.contains(key)) {
    player.setStatusMessage(Text.translate('starcrumbs.act4.wakes.already').gold())
    return
  }
  woken.putBoolean(key, true)
  if (!player.isCreative()) item.shrink(1)

  let x = block.x, y = block.y, z = block.z
  server.runCommandSilent(`execute in minecraft:the_nether run summon minecraft:lightning_bolt ${x} ${y + 1} ${z}`)
  server.runCommandSilent(`execute in minecraft:the_nether run playsound minecraft:entity.blaze.ambient hostile @a ${x} ${y} ${z} 4 0.5`)
  server.runCommandSilent(`execute in minecraft:the_nether run particle minecraft:flame ${x + 0.5} ${y + 0.5} ${z + 0.5} 1 1 1 0.1 200`)
  // The spawner does not wake quietly: a ring of blazes answers.
  ;[[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(d => {
    server.runCommandSilent(`execute in minecraft:the_nether run summon minecraft:blaze ${x + d[0]} ${y + 1} ${z + d[1]}`)
  })
  server.players.forEach(p => {
    if (wakeKey(server, p) != key) return
    grantBlaze(p)
    p.server.runCommandSilent(`title ${p.username} title {"translate":"starcrumbs.act4.wakes.title","color":"gold"}`)
    p.server.runCommandSilent(`title ${p.username} subtitle {"translate":"starcrumbs.act4.wakes.subtitle","color":"yellow"}`)
  })
})

// Members who were offline (or joined the island later) wake at login.
PlayerEvents.loggedIn(event => {
  let player = event.player, server = event.server
  if (wokenIslands(server).contains(wakeKey(server, player))) grantBlaze(player)
})

// Players who join a woken island while online wake within 10 s, as the
// Nether seal (act 3) and the End stage (act 5) do.
let a4WakeTicks = 0
ServerEvents.tick(event => {
  if (++a4WakeTicks < 200) return
  a4WakeTicks = 0
  let server = event.server
  let woken = wokenIslands(server)
  server.players.forEach(p => {
    if (!p.stages.has(BLAZE_STAGE) && woken.contains(wakeKey(server, p))) grantBlaze(p)
  })
})
