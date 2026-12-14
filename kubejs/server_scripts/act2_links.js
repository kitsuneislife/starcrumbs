// Act 2 cross-mod links (P11-L18, docs/knowledge/act2-smeltery.md#review-p11-l18).
// The review closed three loops between the mob farm, Tinkers and Create:
//   1. The press ram is a Tinkers part: an iron hammer head cast in the
//      smeltery replaces the iron block, like the drill and saw bits (D-175).
//   2. A press over a basin squeezes four rotten flesh into one leather, so
//      the zombie farm feeds the belts, spouts and backpacks (D-176).
//   3. Sophisticated Backpacks' magnet upgrades take the electromagnet's
//      copper spool instead of lapis, the same magnet as Tinkers Magnetic (D-177).
// /act2 selftest checks every recipe here and the Tinkers recipes the act 2
// quests teach (tools/tests/act2.txt).

ServerEvents.recipes(event => {
  // 1. The press: shaft, andesite casing, iron hammer head.
  let ironPart = part => Item.of(part, '{Material:"tconstruct:iron"}').weakNBT()
  event.remove({ id: 'create:crafting/kinetics/mechanical_press' })
  event.shaped('create:mechanical_press', ['S', 'C', 'H'], {
    S: 'create:shaft',
    C: 'create:andesite_casing',
    H: ironPart('tconstruct:hammer_head')
  }).id('starcrumbs:act2/mechanical_press')

  // 2. Leather from the farm's rotten flesh: a press over a basin.
  event.custom({
    type: 'create:compacting',
    ingredients: [
      { item: 'minecraft:rotten_flesh' }, { item: 'minecraft:rotten_flesh' },
      { item: 'minecraft:rotten_flesh' }, { item: 'minecraft:rotten_flesh' }
    ],
    results: [{ item: 'minecraft:leather' }]
  }).id('starcrumbs:act2/compacting/leather_from_rotten_flesh')

  // 3. Magnet upgrades: the copper spool takes the lapis slot. Same type, so
  // the pickup upgrade's filters carry over.
  let magnet = (id, base) => {
    event.remove({ id: `sophisticatedbackpacks:${id}` })
    event.custom({
      type: 'sophisticatedcore:upgrade_next_tier',
      pattern: ['EIE', 'IPI', 'R C'],
      key: {
        E: { tag: 'forge:ender_pearls' },
        I: { tag: 'forge:ingots/iron' },
        P: { item: `sophisticatedbackpacks:${base}` },
        R: { tag: 'forge:dusts/redstone' },
        C: { item: 'createaddition:copper_spool' }
      },
      result: { item: `sophisticatedbackpacks:${id}` }
    }).id(`starcrumbs:act2/${id}`)
  }
  magnet('magnet_upgrade', 'pickup_upgrade')
  magnet('advanced_magnet_upgrade', 'advanced_pickup_upgrade')
})

// The selftest reads the live recipe manager, so it proves what the server
// loaded, not what this file says.
function a2kSelftest(server) {
  let results = []
  let check = (name, fn) => {
    let ok = false
    try { ok = !!fn() } catch (err) { name = `${name} (threw ${err})` }
    results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act2 ${name}`)
  }
  let recipes = server.getRecipeManager()
  let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
  let uses = (id, item) => {
    let found = false
    recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(item)) found = true })
    return found
  }
  let ironHammer = Item.of('tconstruct:hammer_head', '{Material:"tconstruct:iron"}')
  check('the press ram is an iron hammer head', () => !has('create:crafting/kinetics/mechanical_press') &&
    uses('starcrumbs:act2/mechanical_press', ironHammer) && !uses('starcrumbs:act2/mechanical_press', Item.of('minecraft:iron_block')))
  check('a press squeezes rotten flesh into leather', () => uses('starcrumbs:act2/compacting/leather_from_rotten_flesh', Item.of('minecraft:rotten_flesh')))
  check('magnet upgrades take a copper spool, not lapis', () => ['magnet_upgrade', 'advanced_magnet_upgrade'].every(id =>
    !has(`sophisticatedbackpacks:${id}`) && uses(`starcrumbs:act2/${id}`, Item.of('createaddition:copper_spool')) &&
    !uses(`starcrumbs:act2/${id}`, Item.of('minecraft:lapis_lazuli'))))
  // Tinkers recipes the review's quests teach; their inputs sit outside
  // getIngredients(), so presence is checked.
  check('bronze alloys from copper and obsidian', () => has('tcintegrations:smeltery/alloys/molten_bronze'))
  check('channeling takes lightning rods and a creeper head', () => has('tconstruct:tools/modifiers/ability/channeling'))
  check('goggles go on a tinkers helmet', () => has('tcintegrations:tools/modifiers/compat/engineers_goggles'))
  return results
}

ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  event.register(Commands.literal('act2')
    .then(Commands.literal('selftest').requires(source => source.hasPermission(2)).executes(ctx => {
      let server = ctx.source.getServer()
      let lines
      try { lines = a2kSelftest(server) } catch (err) { lines = [`TEST FAIL act2 selftest threw ${err}`] }
      lines.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })))
})
