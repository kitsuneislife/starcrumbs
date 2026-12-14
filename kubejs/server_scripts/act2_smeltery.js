// Act 2 "Smeltery" (P3): metal comes from monsters, Create automates Act 1.
// The metals are Tinkers' own entity melting, fed by island mob farms:
//   zombie -> molten iron
//   zombie kept under water -> drowned -> molten copper
//   pig struck by lightning (copper rod, summer storms) -> zombified piglin -> molten gold
//   witch -> molten emerald (the act 2 trade good)
// So this script only closes sieve routes and fills the gaps a void island
// leaves in Create's early tree. Design: docs/knowledge/act2-smeltery.md.

ServerEvents.recipes(event => {
  // No sieves: washing gravel keeps its flint but no longer pans for iron.
  event.remove({ id: 'create:splashing/gravel' })
  event.custom({
    type: 'create:splashing',
    ingredients: [{ item: 'minecraft:gravel' }],
    results: [{ item: 'minecraft:flint', chance: 0.25 }]
  }).id('starcrumbs:splashing/gravel_to_flint')

  // Slime is the Act 3 theme (slime islands). Create's dough + lime dye would
  // make it endless in Act 2.
  event.remove({ id: 'create:crafting/appliances/slime_ball' })

  // Andesite is Create's base stone, and the island has only a few blocks.
  // Cobblestone and gravel make more by hand; the mixer doubles it.
  event.shapeless('minecraft:andesite', ['minecraft:cobblestone', 'minecraft:gravel'])
    .id('starcrumbs:andesite_from_cobblestone')
  event.custom({
    type: 'create:mixing',
    ingredients: [{ item: 'minecraft:cobblestone' }, { item: 'minecraft:gravel' }],
    results: [{ item: 'minecraft:andesite', count: 2 }]
  }).id('starcrumbs:mixing/andesite_from_cobblestone')

  // There is no kelp in the sky: belts are made of leather from the cows.
  event.shaped('create:belt_connector', ['LLL', 'SSS'], {
    L: 'minecraft:leather',
    S: 'minecraft:string'
  }).id('starcrumbs:belt_connector_from_leather')

  // Create takes over the Act 1 hand steps.
  // Water bottle on dirt -> mud becomes a washing fan.
  event.custom({
    type: 'create:splashing',
    ingredients: [{ item: 'minecraft:dirt' }],
    results: [{ item: 'minecraft:mud' }]
  }).id('starcrumbs:splashing/dirt_to_mud')
  // Mud + sand -> clay, and the grout mix, in the basin.
  event.custom({
    type: 'create:mixing',
    ingredients: [{ item: 'minecraft:mud' }, { tag: 'minecraft:sand' }],
    results: [{ item: 'minecraft:clay_ball', count: 2 }]
  }).id('starcrumbs:mixing/clay_ball_from_mud')
  event.custom({
    type: 'create:mixing',
    ingredients: [{ item: 'minecraft:clay_ball' }, { tag: 'minecraft:sand' }, { item: 'minecraft:gravel' }],
    results: [{ item: 'tconstruct:grout', count: 2 }]
  }).id('starcrumbs:mixing/grout')
})
