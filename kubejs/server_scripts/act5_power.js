// Act V power and liquid experience (P9-L9). Design and reasons:
// docs/knowledge/act5-blaze.md (Expansion, L9), decisions D-085, D-086, D-088, D-090, D-094.
//
// Create Crafts & Additions turns rotation into Forge Energy (alternator) and
// back (electric motor); it prints no metal. Its three machines enter at
// Act V: each takes a manyullyn ingot where it took andesite alloy.
// Create: Enchantment Industry makes experience a fluid. The Blaze Enchanter
// and Forger enter with the blaze upgrade template (bastion chests, or the
// Act V quest); the printer takes manyullyn; enchanting past the vanilla cap
// is off (no super enchanting template, defaultconfigs caps at max level).

ServerEvents.recipes(event => {
  // ------------------------------------------------- Crafts & Additions gates
  // replaceInput does not reach create:mechanical_crafting here, so the three
  // recipes are rewritten whole (patterns as in Crafts & Additions 1.3.3).
  let machines = {
    alternator: {
      pattern: ['  A  ', ' ISI ', 'ISRSI', ' ICI '],
      key: { C: { item: 'createaddition:capacitor' }, I: { tag: 'forge:plates/iron' }, R: { tag: 'forge:rods/iron' }, S: { item: 'createaddition:copper_spool' } }
    },
    electric_motor: {
      pattern: ['  A  ', ' BSB ', 'BSRSB', ' BCB '],
      key: { C: { item: 'createaddition:capacitor' }, B: { tag: 'forge:plates/brass' }, R: { tag: 'forge:rods/iron' }, S: { item: 'createaddition:copper_spool' } }
    },
    tesla_coil: {
      pattern: ['SSS', ' A ', 'CBC', 'PEP'],
      key: { C: { item: 'createaddition:capacitor' }, P: { tag: 'forge:plates/brass' }, B: { item: 'create:brass_casing' }, S: { item: 'createaddition:copper_spool' }, E: { item: 'create:electron_tube' } }
    }
  }
  Object.keys(machines).forEach(machine => {
    let recipe = machines[machine]
    recipe.key.A = { item: 'tconstruct:manyullyn_ingot' }
    event.remove({ id: `createaddition:mechanical_crafting/${machine}` })
    event.custom({
      type: 'create:mechanical_crafting',
      pattern: recipe.pattern,
      key: recipe.key,
      result: { item: `createaddition:${machine}` },
      acceptMirrored: true
    }).id(`starcrumbs:act5/${machine}`)
  })

  // Its Tinkers compat mixes every Tinkers alloy in a Create basin (manyullyn
  // with one blaze cake, no blazing blood). Alloys stay in the smeltery, at
  // its heat; its own heated-only blazing blood fuel gives way to ours below.
  event.remove({ id: /^createaddition:compat\/tconstruct\// })

  // A void world has no bamboo, so the straw (liquid blaze burner) is also
  // rolled from sugar cane, the Act III Botania seed.
  event.custom({
    type: 'createaddition:rolling',
    input: { item: 'minecraft:sugar_cane' },
    result: { item: 'createaddition:straw', count: 1 }
  }).id('starcrumbs:act5/straw_from_sugar_cane')

  // Blood-fed blaze burners: a straw burner drinking blazing blood runs
  // superheated, so Blood Calls Blood can feed its own burner. 1000 mb burns
  // 12000 ticks (10 minutes); a mixer cycle returns 200 mb of blood.
  event.custom({
    type: 'createaddition:liquid_burning',
    input: { fluidTag: 'tconstruct:blazing_blood', amount: 1000 },
    burnTime: 12000,
    superheated: true
  }).id('starcrumbs:act5/blazing_blood_burning')

  // ---------------------------------------------- Enchantment Industry gates
  event.remove({ id: 'create_enchantment_industry:pressing/super_enchanting_template' })
  event.replaceInput({ id: 'create_enchantment_industry:crafting/printer' },
    '#forge:storage_blocks/iron', 'tconstruct:manyullyn_ingot')
  // No kelp in the sky (the act 2 belts use leather too): the spout, which the
  // printer and every liquid experience line need, takes leather instead.
  event.replaceInput({ id: 'create:crafting/kinetics/spout' }, 'minecraft:dried_kelp', 'minecraft:leather')
})
