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
// P11 L20 adds three station links (section 4, D-196) and a netherite fix.
// `/act4 selftest` checks all of it from the console (tools/tests/act4.txt).

let L14_MA_GEAR = /^mysticalagriculture:(gear|augment)\//
let L14_IRONS_MELEE = [
  'irons_spellbooks:amethyst_rapier', 'irons_spellbooks:boreal_blade', 'irons_spellbooks:spellbreaker',
  'irons_spellbooks:twilight_gale', 'irons_spellbooks:frosted_helve', 'irons_spellbooks:autoloader_crossbow',
  'irons_spellbooks:legionnaire_flamberge', 'irons_spellbooks:hellrazor',
  // P11 L20: two more that Create: Wizardry assembles (D-194).
  'irons_spellbooks:magehunter', 'irons_spellbooks:keeper_flamberge'
]
// P11 L20 (D-194): the diamond sickle and scythe outlived the gear removal,
// and the unattuned augment only made augments, which are gone.
let L20_MA_LEFTOVERS = ['mysticalagriculture:diamond_sickle', 'mysticalagriculture:diamond_scythe',
  'mysticalagriculture:unattuned_augment']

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
  }).id('starcrumbs:act4/mana_from_powder')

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
  }).id('starcrumbs:act4/mithril_alloy')
  // Mithril parts cast at the alloy's temperature (stock 1175, which the
  // progression audit reads as blazing blood, Act 5).
  event.remove({ id: 'constructs_casting:tools/materials/casting/mithril' })
  event.custom({
    type: 'tconstruct:material_fluid',
    fluid: { tag: 'constructs_casting:molten_mithril', amount: 90 },
    output: 'constructs_casting:mithril',
    temperature: 950
  }).id('starcrumbs:act4/mithril_material')
  // Create: Wizardry assembles rings from its own mithril nugget, which only
  // came from crushed mithril ore. A mechanical saw cuts an ingot into nine.
  event.custom({
    type: 'create:cutting',
    ingredients: [{ item: 'irons_spellbooks:mithril_ingot' }],
    results: [{ item: 'create_wizardry:mithril_nugget', count: 9 }],
    processingTime: 100
  }).id('starcrumbs:act4/wizardry_mithril_nuggets')

  // ---------------------------------------------------------- 3. Salvage keys
  // Imperium (tier 4: gold seeds) and supremium (tier 5) essence each need a
  // salvaged Apotheosis material on top of the four lower essence.
  event.remove({ id: 'mysticalagriculture:imperium_essence' })
  event.shaped('mysticalagriculture:imperium_essence', ['#R#', '#X#'], {
    '#': 'mysticalagriculture:tertium_essence',
    R: 'apotheosis:rare_material',
    X: '#mysticalagriculture:infusion_crystals'
  }).id('starcrumbs:act4/imperium_essence')
  event.remove({ id: 'mysticalagriculture:supremium_essence' })
  event.shaped('mysticalagriculture:supremium_essence', ['#R#', '#X#'], {
    '#': 'mysticalagriculture:imperium_essence',
    R: 'apotheosis:epic_material',
    X: '#mysticalagriculture:infusion_crystals'
  }).id('starcrumbs:act4/supremium_essence')

  // ---------------------------------------------------------- Trims
  // Supremium armor with augments outclassed Tinkers; Iron's melee weapons
  // did the same for blades (the rule of D-078, now for all of Iron's).
  // Mage armor, staffs, rings and spell books stay.
  event.remove({ id: L14_MA_GEAR })
  event.remove({ output: L14_IRONS_MELEE })
  event.remove({ output: L20_MA_LEFTOVERS })
  // P11 L20 (D-195): Create: Wizardry deployed a netherite ingot onto wizard
  // armor, skipping the act 5 netherite template, so the Ignis wizard armor
  // and the monstrous hat came an act early. The smithing table path stays.
  event.remove({ id: /^irons_spellbooks:deploying\/netherite_mage_/ })

  // ---------------------------------------------------------- 4. Links (P11 L20, D-196)
  // Each act 4 station takes one thing from a neighbour mod in place of a
  // vanilla filler, so the magic mods and Tinkers lean on each other.
  // Botania livingrock (act 3) and a prosperity shard build the infusion
  // pedestal (stock: stone and red wool).
  event.remove({ id: 'mysticalagriculture:infusion_pedestal' })
  event.shaped('mysticalagriculture:infusion_pedestal', ['GCG', ' S ', ' S '], {
    G: '#forge:ingots/gold',
    C: 'mysticalagriculture:prosperity_shard',
    S: 'botania:livingrock'
  }).id('starcrumbs:act4/infusion_pedestal')
  // Tinkers cobalt tops the simple reforging table (stock: an iron ingot).
  event.remove({ id: 'apotheosis:simple_reforging_table' })
  event.shaped('apotheosis:simple_reforging_table', [' N ', 'GEG', 'BBB'], {
    N: '#forge:ingots/cobalt',
    G: 'apotheosis:gem_dust',
    E: 'minecraft:enchanting_table',
    B: 'minecraft:smooth_stone'
  }).id('starcrumbs:act4/simple_reforging_table')
  // A Botania mana diamond sets the arcane anvil, by hand and by Create:
  // Wizardry's assembly (stock: a plain diamond in both).
  event.remove({ id: 'irons_spellbooks:arcane_anvil' })
  event.shaped('irons_spellbooks:arcane_anvil', ['AAA', ' D ', 'SVS'], {
    A: 'minecraft:amethyst_block',
    D: 'botania:mana_diamond',
    V: 'minecraft:anvil',
    S: 'minecraft:polished_deepslate'
  }).id('starcrumbs:act4/arcane_anvil')
  event.remove({ id: 'irons_spellbooks:sequenced_assembly/arcane_anvil' })
  event.custom({
    type: 'create:sequenced_assembly',
    ingredient: { item: 'minecraft:polished_deepslate' },
    transitionalItem: { item: 'minecraft:anvil' },
    loops: 1,
    results: [{ item: 'irons_spellbooks:arcane_anvil' }],
    sequence: [
      { type: 'create:deploying', ingredients: [{ item: 'minecraft:anvil' }, { item: 'minecraft:anvil' }], results: [{ item: 'minecraft:anvil' }] },
      { type: 'create:deploying', ingredients: [{ item: 'minecraft:anvil' }, { item: 'minecraft:amethyst_block' }], results: [{ item: 'minecraft:anvil' }] },
      { type: 'create:deploying', ingredients: [{ item: 'minecraft:anvil' }, { item: 'botania:mana_diamond' }], results: [{ item: 'minecraft:anvil' }] },
      { type: 'create:pressing', ingredients: [{ item: 'minecraft:anvil' }], results: [{ item: 'minecraft:anvil' }] }
    ]
  }).id('starcrumbs:act4/arcane_anvil_assembly')
})

// The selftest reads the live recipe manager, so it proves what the server
// loaded, not what this file says.
function l14Selftest(server) {
  let results = []
  let check = (name, fn) => {
    let ok = false
    try { ok = !!fn() } catch (err) { console.error(`act4_magic_tech: selftest ${name} threw ${err}`) }
    results.push(`TEST ${ok ? 'PASS' : 'FAIL'} act4 ${name}`)
  }
  let recipes = server.getRecipeManager()
  let has = id => recipes.byKey(new ResourceLocation(id)).isPresent()
  let uses = (id, item) => {
    let found = false
    recipes.byKey(new ResourceLocation(id)).get().getIngredients().forEach(ing => { if (ing.test(Item.of(item))) found = true })
    return found
  }
  check('liquid mana takes mana powder', () => !has('create_wizardry:mixing/mana') && has('starcrumbs:act4/mana_from_powder'))
  check('mithril alloys in the smeltery', () => has('starcrumbs:act4/mithril_alloy') && has('starcrumbs:act4/mithril_material'))
  check('mithril parts cast below blazing blood', () => !has('constructs_casting:tools/materials/casting/mithril'))
  check('a saw cuts mithril into ring nuggets', () => has('starcrumbs:act4/wizardry_mithril_nuggets'))
  check('imperium essence takes rare material', () => !has('mysticalagriculture:imperium_essence') && uses('starcrumbs:act4/imperium_essence', 'apotheosis:rare_material'))
  check('supremium essence takes epic material', () => !has('mysticalagriculture:supremium_essence') && uses('starcrumbs:act4/supremium_essence', 'apotheosis:epic_material'))
  // One sample per gear family: tools, armor, awakened gear, augments.
  check('no mystical agriculture gear or augments', () => ['gear/inferium_sword', 'gear/supremium_chestplate',
    'gear/awakened_supremium_pickaxe', 'augment/strength_iii', 'augment/absorption_i']
    .every(id => !has(`mysticalagriculture:${id}`)))
  check('no crafted irons melee weapons', () => !has('irons_spellbooks:boreal_blade') && !has('irons_spellbooks:autoloader_crossbow') &&
    !has('irons_spellbooks:decrepit_scythe_repair') && has('irons_spellbooks:upgrade_orb') &&
    !has('irons_spellbooks:sequenced_assembly/magehunter') && !has('irons_spellbooks:sequenced_assembly/keeper_flamberge'))
  check('no diamond sickle, scythe or unattuned augment', () => !has('mysticalagriculture:diamond_sickle') &&
    !has('mysticalagriculture:diamond_scythe') && !has('mysticalagriculture:unattuned_augment'))
  check('netherite mage armor needs the smithing template', () =>
    ['helmet', 'chestplate', 'leggings', 'boots'].every(p => !has('irons_spellbooks:deploying/netherite_mage_' + p)))
  check('livingrock builds the infusion pedestal', () => !has('mysticalagriculture:infusion_pedestal') &&
    uses('starcrumbs:act4/infusion_pedestal', 'botania:livingrock'))
  check('cobalt tops the simple reforging table', () => !has('apotheosis:simple_reforging_table') &&
    uses('starcrumbs:act4/simple_reforging_table', 'tconstruct:cobalt_ingot'))
  check('a mana diamond sets the arcane anvil', () => !has('irons_spellbooks:arcane_anvil') &&
    !has('irons_spellbooks:sequenced_assembly/arcane_anvil') && uses('starcrumbs:act4/arcane_anvil', 'botania:mana_diamond') &&
    has('starcrumbs:act4/arcane_anvil_assembly'))
  return results
}

ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  event.register(Commands.literal('act4')
    .then(Commands.literal('selftest').requires(source => source.hasPermission(2)).executes(ctx => {
      let server = ctx.source.getServer()
      let lines
      try { lines = l14Selftest(server) } catch (err) { lines = [`TEST FAIL act4 selftest threw ${err}`] }
      lines.forEach(line => server.runCommandSilent(`say ${line}`))
      return 1
    })))
})
