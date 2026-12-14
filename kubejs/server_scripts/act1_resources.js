// Act 1 "Spark" resource loop (P2-T6): no sieves and no grind.
// Every early block comes from the island's own loops:
//   cobble generator (pond + starter lava) -> stonecutter -> gravel -> sand
//   dirt + water bottle -> mud -> clay (crafting now, dripstone drying for free)
//   lava source over dripstone -> cauldron (renewable smeltery fuel)
// Act 2 automates these hand steps (Create saws run stonecutting recipes).
// The first copper for the smeltery controller is a quest reward that teaches
// the Melter; see docs/knowledge/progression.md.

ServerEvents.recipes(event => {
  // D-525: vanilla tools are never crafted or smithed; Tinkers makes every
  // pickaxe, axe, shovel, hoe and sword. Looted ones still work and melt.
  ;['wooden', 'stone', 'iron', 'golden', 'diamond', 'netherite'].forEach(tier =>
    ['pickaxe', 'axe', 'shovel', 'hoe', 'sword'].forEach(kind =>
      event.remove({ output: `minecraft:${tier}_${kind}` })))

  // D-528: more lava drips in parallel. A dripstone block from stone and
  // clay, and the stonecutter splits one into four pointed dripstones (the
  // vanilla 4 -> 1 recipe back, so nothing duplicates).
  event.shaped('minecraft:dripstone_block', ['SC', 'CS'], {
    S: 'minecraft:stone',
    C: 'minecraft:clay_ball'
  }).id('starcrumbs:dripstone_block_from_clay')
  event.stonecutting('4x minecraft:pointed_dripstone', 'minecraft:dripstone_block')
    .id('starcrumbs:pointed_dripstone_from_block')

  // Stonecutter from flint (island gravel) instead of iron, which comes in Act 2.
  event.remove({ output: 'minecraft:stonecutter' })
  event.shaped('minecraft:stonecutter', [' F ', 'SSS'], {
    F: 'minecraft:flint',
    S: 'minecraft:stone'
  }).id('starcrumbs:stonecutter_from_flint')

  // Tinkers melts a stonecutter into an iron ingot; ours has no iron in it.
  event.remove({ id: 'tconstruct:smeltery/melting/metal/iron/ingot_1' })
  event.custom({
    type: 'tconstruct:melting',
    ingredient: ['minecraft:activator_rail', 'minecraft:detector_rail', 'minecraft:piston', 'minecraft:sticky_piston']
      .map(item => ({ item: item })),
    result: { tag: 'forge:molten_iron', amount: 90 },
    temperature: 800,
    time: 60
  }).id('starcrumbs:melting/iron_from_rails_and_pistons')

  event.stonecutting('minecraft:gravel', 'minecraft:cobblestone').id('starcrumbs:stonecutting/gravel_from_cobblestone')
  event.stonecutting('minecraft:sand', 'minecraft:gravel').id('starcrumbs:stonecutting/sand_from_gravel')

  event.shapeless('2x minecraft:clay_ball', ['minecraft:mud', '#minecraft:sand']).id('starcrumbs:clay_ball_from_mud')

  // A stone cauldron so the dripstone lava farm works before iron.
  event.shaped('minecraft:cauldron', ['S S', 'S S', 'SSS'], {
    S: 'minecraft:smooth_stone'
  }).id('starcrumbs:cauldron_from_smooth_stone')
  // Tinkers melts a cauldron into 7 iron ingots: with a stone cauldron that
  // would be free iron from the Melter.
  event.remove({ id: 'tconstruct:smeltery/melting/metal/iron/cauldron' })
})
