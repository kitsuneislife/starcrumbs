// Act 1 "Spark" resource loop (P2-T6): no sieves and no grind.
// Every early block comes from the island's own loops:
//   cobble generator (pond + starter lava) -> stonecutter -> gravel -> sand
//   dirt + water bottle -> mud -> clay (crafting now, dripstone drying for free)
//   lava source over dripstone -> cauldron (renewable smeltery fuel)
// Act 2 automates these hand steps (Create saws run stonecutting recipes).
// The first copper for the smeltery controller is a quest reward that teaches
// the Melter; see docs/knowledge/progression.md.

ServerEvents.recipes(event => {
  // Stonecutter from flint (island gravel) instead of iron, which comes in Act 2.
  event.remove({ output: 'minecraft:stonecutter' })
  event.shaped('minecraft:stonecutter', [' F ', 'SSS'], {
    F: 'minecraft:flint',
    S: 'minecraft:stone'
  }).id('modpack:stonecutter_from_flint')

  event.stonecutting('minecraft:gravel', 'minecraft:cobblestone').id('modpack:stonecutting/gravel_from_cobblestone')
  event.stonecutting('minecraft:sand', 'minecraft:gravel').id('modpack:stonecutting/sand_from_gravel')

  event.shapeless('2x minecraft:clay_ball', ['minecraft:mud', '#minecraft:sand']).id('modpack:clay_ball_from_mud')

  // A stone cauldron so the dripstone lava farm works before iron.
  event.shaped('minecraft:cauldron', ['S S', 'S S', 'SSS'], {
    S: 'minecraft:smooth_stone'
  }).id('modpack:cauldron_from_smooth_stone')
})
