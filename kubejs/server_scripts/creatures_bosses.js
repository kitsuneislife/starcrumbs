// Every boss gets a home (P14, D-340 to D-346). Research and inventory:
// docs/knowledge/research/notes/2026-12-13-creature-audit.md; design:
// docs/knowledge/hub-bestiary.md. Structures that held these bosses do not
// generate on sky islands, so each comes through a Gateways trial
// (kubejs/data/starcrumbs/gateways) or, for the Sculptor, a call. Gate bosses
// carry the tag starcrumbs_gate_boss: party scaling (act6_postgame.js, D-100)
// and the island guard (startup act6_island_guard.js, D-103) read it.

let CREATURES_BOSS_TAG = 'starcrumbs_gate_boss'
let CREATURES_SCULPTOR_CALL = 'starcrumbs:sculptor_call'

// Gate pearl recipes, one per trial, from the act's own materials. Read by
// the self-test (creatures_selftest.js).
let CREATURES_BOSS_GATES = {
  // Act II: the sun-masked band and Umvuthi, for gold and sunflowers.
  sun_grove: {
    id: 'starcrumbs:act2/gate_sun_grove',
    pattern: ['GRG', 'RSR', 'GRG'],
    key: { G: { item: 'minecraft:gold_block' }, R: { item: 'tconstruct:rose_gold_ingot' }, S: { item: 'minecraft:sunflower' } }
  },
  // Act IV: the catacombs and the mage court, then the Dead King.
  bone_court: {
    id: 'starcrumbs:act4/gate_bone_court',
    pattern: ['BAB', 'SKS', 'BAB'],
    key: { B: { item: 'minecraft:bone_block' }, A: { item: 'irons_spellbooks:arcane_essence' }, S: { item: 'minecraft:soul_sand' }, K: { item: 'minecraft:wither_skeleton_skull' } }
  },
  // Act V: the pyramid's koboldi and the Ancient Remnant.
  cursed_sands: {
    id: 'starcrumbs:act5/gate_cursed_sands',
    pattern: ['SGS', 'HDH', 'SGS'],
    key: { S: { item: 'minecraft:chiseled_sandstone' }, G: { item: 'minecraft:gold_block' }, H: { item: 'tconstruct:hepatizon_ingot' }, D: { item: 'botania:mana_diamond' } }
  },
  // Act V: the Acropolis' crabs and eels, then Scylla.
  storm_spire: {
    id: 'starcrumbs:act5/gate_storm_spire',
    pattern: ['LML', 'MDM', 'LML'],
    key: { L: { item: 'minecraft:lightning_rod' }, M: { item: 'tconstruct:manyullyn_ingot' }, D: { item: 'draconicevolution:draconium_ingot' } }
  },
  // Act VI: the draugr of the Frosted Prison, then Maledictus.
  frosted_prison: {
    id: 'starcrumbs:act6/gate_frosted_prison',
    pattern: ['ISI', 'EBE', 'ISI'],
    key: { I: { item: 'minecraft:blue_ice' }, S: { item: 'minecraft:shulker_shell' }, E: { item: 'tconstruct:ender_slime_crystal' }, B: { item: 'minecraft:dragon_breath' } }
  },
  // Act VI: the deeplings of the Sunken City, then the Leviathan.
  abyssal_rift: {
    id: 'starcrumbs:act6/gate_abyssal_rift',
    pattern: ['ESE', 'PWP', 'ESE'],
    key: { E: { item: 'tconstruct:ender_slime_crystal' }, S: { item: 'minecraft:shulker_shell' }, P: { item: 'minecraft:ender_eye' }, W: { item: 'minecraft:water_bucket' } }
  }
}

// The new bosses' weapons and non-mage armor (D-340, the rule of D-027 and
// D-078): Tinkers stays the forge. Spell gear (cursium and pharaoh mage armor,
// the codex of malice, staffs, spell books) stays. The Harbinger's witherite
// gear and the void core weapons close the same gap in Act VI.
let CREATURES_BOSS_GEAR = [
  'cataclysm:cursium_helmet', 'cataclysm:cursium_chestplate', 'cataclysm:cursium_leggings', 'cataclysm:cursium_boots',
  'cataclysm:soul_render', 'cataclysm:the_annihilator', 'cataclysm:cursed_bow',
  'cataclysm:black_steel_sword', 'cataclysm:black_steel_axe', 'cataclysm:black_steel_pickaxe',
  'cataclysm:black_steel_shovel', 'cataclysm:black_steel_hoe', 'cataclysm:black_steel_targe',
  'cataclysm:ancient_spear', 'cataclysm:wrath_of_the_desert', 'cataclysm:bone_reptile_helmet', 'cataclysm:bone_reptile_chestplate',
  'cataclysm:astrape', 'cataclysm:ceraunus', 'cataclysm:azure_sea_shield', 'cataclysm:gauntlet_of_maelstrom',
  'cataclysm:laser_gatling', 'cataclysm:meat_shredder', 'cataclysm:wither_assault_shoulder_weapon',
  'cataclysm:void_forge', 'cataclysm:void_assault_shoulder_weapon',
  'cataclysm_spellbooks:the_berserker', 'mowziesmobs:naga_fang_dagger'
]

ServerEvents.recipes(event => {
  Object.keys(CREATURES_BOSS_GATES).forEach(gate => {
    let g = CREATURES_BOSS_GATES[gate]
    event.custom({
      type: 'gateways:gate_recipe',
      pattern: g.pattern,
      key: g.key,
      result: { item: 'gateways:gate_pearl' },
      gateway: `starcrumbs:${gate}`
    }).id(g.id)
  })

  CREATURES_BOSS_GEAR.forEach(item => event.remove({ output: item }))

  // Act III: the Sculptor's call, from the stone he carves and the alloy of
  // the act.
  event.shaped(CREATURES_SCULPTOR_CALL, ['CAC', 'BEB', 'CAC'], {
    C: 'minecraft:calcite',
    A: 'create:andesite_alloy',
    B: '#forge:ingots/brass',
    E: 'tconstruct:earth_slime_crystal'
  }).id('starcrumbs:act3/sculptor_call')
})

// ---------------------------------------------------------- Sculptor's call
// Used on a home island (the overworld), it brings the Sculptor and one bluff
// four blocks ahead. Talk to him to take his climbing test (it pays zinc, pig
// iron and manasteel: kubejs/data/mowziesmobs/loot_tables/entities/
// sculptor_test.json) or fight him for the geomancer set. One at a time.
let CREATURES_SCULPTOR_RADIUS = 48

function creaturesSculptorNear(player) {
  let found = player.server.runCommandSilent(
    `execute as ${player.username} at @s if entity @e[type=mowziesmobs:sculptor,distance=..${CREATURES_SCULPTOR_RADIUS}]`)
  return found > 0
}

// Solid ground under x, y, z and three free blocks above it.
function creaturesSculptorRoom(level, x, y, z) {
  let BlockPos = Java.loadClass('net.minecraft.core.BlockPos')
  let bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z)
  let ground = level.getBlockState(new BlockPos(bx, by - 1, bz))
  if (ground.isAir() || !ground.blocksMotion()) return false
  for (let dy = 0; dy < 3; dy++) {
    if (level.getBlockState(new BlockPos(bx, by + dy, bz)).blocksMotion()) return false
  }
  return true
}

ItemEvents.rightClicked(CREATURES_SCULPTOR_CALL, event => {
  let player = event.player
  let level = event.level
  if (level.isClientSide()) return
  event.cancel()
  if (String(level.dimension) != 'minecraft:overworld') {
    player.setStatusMessage(Text.translate('starcrumbs.creatures.sculptor.overworld').gray())
    return
  }
  try {
    if (creaturesSculptorNear(player)) {
      player.setStatusMessage(Text.translate('starcrumbs.creatures.sculptor.busy').gray())
      return
    }
    let look = player.getLookAngle()
    let x = player.x + look.x() * 4
    let z = player.z + look.z() * 4
    // He needs ground and room where he lands: off a rim he would fall into
    // the void, against a wall he would stand inside it, and the call is spent.
    if (!creaturesSculptorRoom(level, x, player.y, z)) {
      player.setStatusMessage(Text.translate('starcrumbs.creatures.sculptor.room').gray())
      return
    }
    let sculptor = level.createEntity('mowziesmobs:sculptor')
    sculptor.setPos(x, player.y, z)
    sculptor.addTag(CREATURES_BOSS_TAG)
    sculptor.setPersistenceRequired()
    sculptor.spawn()
    let bluff = level.createEntity('mowziesmobs:bluff')
    bluff.setPos(x + 2, player.y + 1, z)
    bluff.addTag(CREATURES_BOSS_TAG)
    bluff.spawn()
    event.item.shrink(1)
    player.setStatusMessage(Text.translate('starcrumbs.creatures.sculptor.arrives').gold())
    player.server.runCommandSilent(`execute as ${player.username} at @s run playsound minecraft:item.goat_horn.sound.1 player @a ~ ~ ~ 1 0.8`)
    // His album sticker (D-441): meeting him is the deed, test or fight.
    if (global.littleStar && global.littleStar.album) global.littleStar.album.award(player, 'boss_sculptor')
  } catch (err) {
    console.error(`creatures_bosses: the Sculptor's call failed: ${err}`)
  }
})
