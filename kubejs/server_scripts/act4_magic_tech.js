// Act 4 "magic as a tech input" (P10 lote L14). Design and numbers:
// docs/knowledge/act4-nether.md#expansion-p10-l14, decisions D-135 to D-142.
//
// Three chains wire the magic mods into each other and into Tinkers:
//   1. Botania mana powder -> liquid mana (Create: Wizardry, heated mixer).
//   2. Cobalt + arcanium + liquid mana -> molten mithril (smeltery alloy)
//      -> Iron's upgrade orbs and the mithril Tinkers material.
//   3. Apotheosis salvage (rare, epic material) -> Mystical Agriculture
//      imperium and supremium essence.
// And two trims keep Tinkers the only forge of weapons, tools and armor:
// Mystical Agriculture gear and augments, and Iron's crafted melee weapons,
// lose their recipes (kubejs/client_scripts/act4_purpose.js hides them).
// `/act4 selftest` checks all of it from the console (tools/tests/act4.txt).

const L14_MA_GEAR = /^mysticalagriculture:(gear|augment)\//
const L14_IRONS_MELEE = [
  'irons_spellbooks:amethyst_rapier', 'irons_spellbooks:boreal_blade', 'irons_spellbooks:spellbreaker',
  'irons_spellbooks:twilight_gale', 'irons_spellbooks:frosted_helve', 'irons_spellbooks:autoloader_crossbow',
  'irons_spellbooks:legionnaire_flamberge', 'irons_spellbooks:hellrazor'
]

ServerEvents.recipes(event => {
  // ---------------------------------------------------------- 1. Liquid mana
  // Stock: four arcane essence and a bucket of water. Now Botania pays half:
  // two mana powder (mana pool infusion, Act 3) replace two essence.
  event.remove({ id: 'create_wizardry:mixing/mana' })
  event.custom({
    type: 'create:mixing',
    heatRequirement: 'heated',
    ingredients: [
      { item: 'irons_spellbooks:arcane_essence' },
      { item: 'irons_spellbooks:arcane_essence' },
      { item: 'botania:mana_powder' },
      { item: 'botania:mana_powder' },
      { fluidTag: 'minecraft:water', amount: 1000 }
    ],
    results: [{ fluid: 'create_wizardry:mana', amount: 1000 }]
  }).id('modpack:act4/mana_from_powder')

  // ---------------------------------------------------------- 2. Mithril
  // A void world has no mithril ore and no arcane debris, so upgrade orbs,
  // rings and Construct's Casting's mithril were out of reach. The smeltery
  // alloys it: an ingot of cobalt, an ingot of arcanium (a melted arcane
  // ingot) and half a bucket of liquid mana, piped in through a drain.
  // 950 degrees, so lava runs it in Act 4.
  event.custom({
    type: 'tconstruct:alloy',
    inputs: [
      { tag: 'forge:molten_cobalt', amount: 90 },
      { fluid: 'constructs_casting:molten_arcanium', amount: 90 },
      { fluid: 'create_wizardry:mana', amount: 500 }
    ],
    result: { fluid: 'constructs_casting:molten_mithril', amount: 90 },
    temperature: 950
  }).id('modpack:act4/mithril_alloy')
  // Mithril parts cast at the alloy's temperature (stock 1175, which the
  // progression audit reads as blazing blood, Act 5).
  event.remove({ id: 'constructs_casting:tools/materials/casting/mithril' })
  event.custom({
    type: 'tconstruct:material_fluid',
    fluid: { tag: 'constructs_casting:molten_mithril', amount: 90 },
    output: 'constructs_casting:mithril',
    temperature: 950
  }).id('modpack:act4/mithril_material')
  // Create: Wizardry assembles rings from its own mithril nugget, which only
  // came from crushed mithril ore. A mechanical saw cuts an ingot into nine.
  event.custom({
    type: 'create:cutting',
    ingredients: [{ item: 'irons_spellbooks:mithril_ingot' }],
    results: [{ item: 'create_wizardry:mithril_nugget', count: 9 }],
    processingTime: 100
  }).id('modpack:act4/wizardry_mithril_nuggets')

  // ---------------------------------------------------------- 3. Salvage keys
  // Imperium (tier 4: gold seeds) and supremium (tier 5) essence each need a
  // salvaged Apotheosis material on top of the four lower essence.
  event.remove({ id: 'mysticalagriculture:imperium_essence' })
  event.shaped('mysticalagriculture:imperium_essence', ['#R#', '#X#'], {
    '#': 'mysticalagriculture:tertium_essence',
    R: 'apotheosis:rare_material',
    X: '#mysticalagriculture:infusion_crystals'
  }).id('modpack:act4/imperium_essence')
  event.remove({ id: 'mysticalagriculture:supremium_essence' })
  event.shaped('mysticalagriculture:supremium_essence', ['#R#', '#X#'], {
    '#': 'mysticalagriculture:imperium_essence',
    R: 'apotheosis:epic_material',
    X: '#mysticalagriculture:infusion_crystals'
  }).id('modpack:act4/supremium_essence')

  // ---------------------------------------------------------- Trims
  // Supremium armor with augments outclassed Tinkers; Iron's melee weapons
  // did the same for blades (the rule of D-078, now for all of Iron's).
  // Mage armor, staffs, rings and spell books stay.
  event.remove({ id: L14_MA_GEAR })
  event.remove({ output: L14_IRONS_MELEE })
})

// The selftest reads the live recipe manager, so it proves what the server
// loaded, not what this file says.
function l14Selftest(server) {
  const results = []
  const check = (name, fn) => {
    let ok = false
    try { ok = !!fn() } catch (err) { console.error(`act4_magic_tech: selftest ${name} threw ${err}`) }
    results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act4 ${name}`)
  }
  const recipes = server.getRecipeManager()
  const has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
  const uses = (id, item) => {
    let found = false
    recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
    return found
  }
  check('liquid mana takes mana powder', () => !has('create_wizardry:mixing/mana') && has('modpack:act4/mana_from_powder'))
  check('mithril alloys in the smeltery', () => has('modpack:act4/mithril_alloy') && has('modpack:act4/mithril_material'))
  check('mithril parts cast below blazing blood', () => !has('constructs_casting:tools/materials/casting/mithril'))
  check('a saw cuts mithril into ring nuggets', () => has('modpack:act4/wizardry_mithril_nuggets'))
  check('imperium essence takes rare material', () => !has('mysticalagriculture:imperium_essence') && uses('modpack:act4/imperium_essence', 'apotheosis:rare_material'))
  check('supremium essence takes epic material', () => !has('mysticalagriculture:supremium_essence') && uses('modpack:act4/supremium_essence', 'apotheosis:epic_material'))
  // One sample per gear family: tools, armor, awakened gear, augments.
  check('no mystical agriculture gear or augments', () => ['gear/inferium_sword', 'gear/supremium_chestplate',
    'gear/awakened_supremium_pickaxe', 'augment/strength_iii', 'augment/absorption_i']
    .every(id => !has(`mysticalagriculture:${id}`)))
  check('no crafted irons melee weapons', () => !has('irons_spellbooks:boreal_blade') && !has('irons_spellbooks:autoloader_crossbow') &&
    !has('irons_spellbooks:decrepit_scythe_repair') && has('irons_spellbooks:upgrade_orb'))
  return results
}

ServerEvents.commandRegistry(event => {
  const Commands = event.commands
  event.register(Commands.literal('act4')
    .requires(source => source.hasPermission(2))
    .then(Commands.literal('selftest').executes(ctx => {
      const server = ctx.source.getServer()
      let lines
      try { lines = l14Selftest(server) } catch (err) { lines = [`TEST FAIL act4 selftest threw ${err}`] }
      lines.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })))
})
